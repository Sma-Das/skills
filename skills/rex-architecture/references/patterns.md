# Pattern catalog

Each entry says what Rex does, why it helps, how to build it, the test to write, and the trap to avoid. "Rex does" describes the shipped build 2061, read from its binaries, embedded docs and running state. Function and package names come from the server's Go symbol table.

## 1. Server owns state, clients are replicas

**Rex does.** One Go daemon (`rex server run`) owns every PTY, runs the terminal emulator headless (libghostty-vt through `go.mitchellh.com/libghostty`), and holds sessions, windows, panes and scrollback. The Mac app, iOS app, web client and CLI hold nothing that matters. Each client keeps its own emulator replica for rendering, fed by the server.

**Why it helps.** Closing a client, sleeping a laptop or switching devices cannot lose state, because no client ever had the only copy. Several clients agree because they all follow the same source.

**Build it.** A daemon with a socket API. Clients send intents ("split this pane", "type these keys") and render the server's answers. Keep optimistic local changes small and always reconcile them against the server's view.

**Test.** Kill every client and start a new one. It must show exactly what the old ones showed.

**Trap.** Letting a client cache become authoritative "temporarily". It never stays temporary.

## 2. Same parser on both ends, snapshot then raw stream

**Rex does.** On attach, the server sends a snapshot of the emulator state in Ghostty's format, then the raw PTY bytes from that point on. Clients parse the bytes with the same engine. There is no screen diffing.

**Why it helps.** Raw bytes are the cheapest and most exact thing to send. Diffing needs a reconcile layer that tmux, mosh and screen all carry, and it is where divergence bugs live. With the same parser on both ends, the replica cannot drift unless bytes go missing, and the byte offsets in pattern 3 make missing bytes detectable.

**Build it.** Pick one parser and use it everywhere: libghostty-vt, xterm.js headless, vte, or your own log/event decoder. Define a snapshot format the parser can load. For non-terminal streams (logs, token streams) the "snapshot" can be the tail plus a cursor.

**Test.** Feed the same bytes into two parsers, one from the start and one from a mid-stream snapshot. Their states must be equal.

**Trap.** Two different parsers (say, a Go one on the server and a JS one on the client) disagree on edge cases. Either share the implementation or fuzz them against each other.

## 3. Resume from an exact byte offset

**Rex does.** Terminal data travels on a separate WebSocket (`/api/data`) opened with a single-use ticket. The client says how many bytes it has applied, and the server replays the rest from a backlog. A disconnected data connection gets a grace period (`DataConnection.startGraceLocked` arms a timer), during which output is kept for it. Control traffic is a separate JSON channel.

**Why it helps.** Flaky networks and sleeping machines become invisible. Reattach costs a few bytes, not a full redraw.

**Build it.** [backlog.go](../assets/streamsync/backlog.go) keeps bytes by absolute offset. `Since(offset)` returns the rest, or `ErrTooOld` (send a snapshot) or `ErrFuture` (protocol error, resync). Issue short-lived tickets for data connections over the authenticated control channel, so the data socket needs no auth logic of its own.

**Test.** Disconnect at random offsets and compare the reassembled stream with an uninterrupted one.

**Trap.** Counting messages instead of bytes. Message boundaries move when you batch or compress. Offsets do not.

## 4. Control frames only at parser-safe points

**Rex does.** Resize, theme and exit notices travel inside the terminal stream as APC strings carrying a per-process nonce. Before writing one, the server asks libghostty whether the parser is in ground state (`libghostty.(*Terminal).VTGround`). If the program is mid-sequence, the server holds the frame and pauses output until a safe point, coalescing frames of the same kind. If no safe point arrives, it disconnects the clients (`forceGroundMutationsLocked` calls `closeClientsLocked`), and they resync from a snapshot.

**Why it helps.** Control and output stay in one ordered stream, so a client never applies a resize before the output that was produced at the old size. Splicing only at ground state means the extra bytes cannot corrupt a half-written escape sequence or a split UTF-8 character. The nonce stops a program from forging control frames by printing them.

**Build it.** [mux.go](../assets/streamsync/mux.go) with [vtstate.go](../assets/streamsync/vtstate.go). `Queue` writes at once at a safe point, otherwise at the next one. `Pending` plus a deadline tells you when to call `Resync`, which drops the queued frames but keeps tracking the producer, because the program is still mid-sequence. Payloads are base64url-encoded and frame kinds are restricted to `[a-z0-9._-]`, so no payload can end a frame early. Hand the nonce to clients during attach, never in the stream.

**Test.** Queue during a CSI, an OSC, a DCS and half a code point. Each frame must land after the sequence ends. Two resizes queued together must produce one frame with the newer size. A payload containing `ESC \` must not end its frame.

**Trap.** Writing your own parser rules from memory. Real emulators keep a sequence open across embedded C0 controls, end OSC on BEL but DCS and APC only on ST, and let ESC inside a string start a new sequence. Follow your emulator's transition table, or better, ask the emulator itself. Also watch for chunk boundaries inside a UTF-8 code point. The tracker counts continuation bytes for this reason.

## 5. Gapless event numbers and snapshot watermarks

**Rex does.** Every control-channel event carries a sequence number with no gaps, and responses carry the sequence number they reflect. A client merges a snapshot with live events by comparing numbers. After a restart that restores state, the server jumps its revision numbers above every value used before (a restored session in the teardown had revision 3000000001 after three runs), so a view kept from before the restart always compares as older.

**Why it helps.** Clients never double-apply or miss an event, and they can tell the difference between "nothing happened" and "I missed something".

**Build it.** [events.go](../assets/streamsync/events.go): `Publish` updates state and assigns the number under one lock, `Snapshot` returns state plus its watermark, `Since` returns later events or `ErrGap`, and `Rebase` marks a restart by skipping one number past the previous run's highest and clearing history, so even a client holding the very last pre-restart number gets `ErrGap`. Returned events own their payloads.

**Test.** Snapshot while another goroutine publishes, merge, and compare with the final state.

**Trap.** Assigning the sequence number outside the lock that changes the state. A snapshot can then include a change without its number, and the client applies it twice. A second trap is restarting the counter exactly where it stopped: a client holding the last number then sees the new run's first event as the next one and applies it to stale state.

## 6. A self-describing API with revisions

**Rex does.** Each control method is a typed Go function with input and output types. The server generates JSON Schema from those types (`google/jsonschema-go`), serves it at `/api/help`, and renders a 342 KB `/llms.txt` from the same definitions. Clients and server negotiate an API revision, and the server rewrites messages for older clients from a changelog of per-revision transforms. Clients ignore unknown fields and branch on error codes, never on message text.

**Why it helps.** The CLI, Lua scripting, the web client and LLM agents all read one contract that cannot drift from the code. Old clients keep working after a server upgrade.

**Build it.** Define methods as typed handlers. Generate the schema, the CLI `--help` text and `llms.txt` from them at build time or on request. Keep an `api_revision`, `api_min_revision` and a changelog entry per revision with the transform it needs. Return `{code, message}` errors with a fixed set of codes.

**Test.** A client pinned to the oldest supported revision runs the full test suite against the newest server.

**Trap.** Hand-written docs next to generated schemas. They drift within a release.

## 7. Identity from the transport

**Rex does.** The default listener is a Unix socket with mode 0600, and the server checks peer credentials. On the embedded Tailscale node (`tailscale.com/tsnet`), it asks the tailnet who the caller is and admits only the node's owner by default. Browser WebSocket connections must match an origin allow-list. Anonymous TCP needs an explicit flag. QR pairing codes carry an address, never a credential.

**Why it helps.** No passwords, no login screen, no token storage. "Who can reach this" equals "who the OS or the tailnet says you are".

**Build it.** `golang.org/x/sys/unix` for `LOCAL_PEERCRED` / `SO_PEERCRED` (or `tailscale/peercred`), `tsnet` plus the local client's `WhoIs` for tailnet peers, and an `Origin` check on every WebSocket upgrade.

**Test.** Connect as another local user, from a non-owner tailnet node and from a disallowed origin. All three must fail with distinct error codes.

**Trap.** Adding a "temporary" shared token for remote access. Put the server on a tailnet instead.

## 8. One binary for CLI and server, with autostart

**Rex does.** The same `rex` binary is the 113-command CLI and the server. CLI commands find the server through a runtime record, start it if needed (`--autostart`), and wait on a readiness FIFO. `server start` is idempotent, and `server stop --if_idle` either stops or returns a conflict saying why not.

**Why it helps.** Users and agents run `rex <anything>` and it works. No separate install step, and no "is the daemon running?" support questions.

**Build it.** `spf13/cobra` (or your CLI library), a lock file plus a runtime JSON record with the socket path and PID, and a readiness handshake. launchd or systemd socket activation also works.

**Test.** Start two CLI commands at once on a cold machine. Exactly one server starts and both commands succeed.

**Trap.** Checking for the server with "is the PID alive". PIDs get reused. Check the socket and the runtime record together.

## 9. Upgrading a running daemon

**Rex does.** The app ships the server inside its bundle and copies it to `Versions/<build>/` with a `Current` copy that launchd runs. A new server waits, with a deadline, for the old one to release the lock on the saved state (`persist.openWhenUnlocked`). It refuses to read a schema newer than it understands (`snapshot.checkNewerSchema`). The app restarts an outdated server only when nothing is using it.

**Why it helps.** Upgrades never corrupt state and never kill a session someone is using.

**Build it.** Versioned install directories, a store lock with a deadline, `reader_version` in a metadata table, and "restart when idle".

**Test.** Run old and new servers against the same state directory at once. One waits, and neither writes.

**Trap.** A symlink swap without a lock. Two versions can both think they own the store.

## 10. Checkpoints that survive crashes

**Rex does.** SQLite tables for sessions and blocks (with the layout as JSON), a `meta` table with a `clean_shutdown` flag and a run counter, and per-block generation directories that are written, synced, then committed (`snapshot.(*Generation)`). On restart it restores layout, working directory and size, and opens a new PTY with a new process for each pane (`terminal.Creator.Restore` calls `Creator.Create`). Whether a pane's original command is re-run, rather than a shell, was not determined. It reuses the working directory only on the same host.

**Why it helps.** After a crash or reboot, users get their workspace back in seconds, and the app knows whether the last shutdown was clean.

**Build it.** `mattn/go-sqlite3` or `modernc.org/sqlite` in WAL mode, a generation directory per object written with fsync on files and directories, and a commit row that points at the finished generation.

**Test.** Kill the server with SIGKILL at random points during a checkpoint. Every restart must load either the old or the new generation, never a mix.

**Trap.** Restoring processes you cannot actually restore. Restore what you can, say clearly what was restarted, and keep the old scrollback visible if you have it.

## 11. Suspend idle sessions to sealed files

**Rex does.** A terminal with no attached client that has been idle past a threshold gets suspended (`idleCheckLocked`). The server saves its working directory, title and modes, frees the emulator, and writes the screen to disk sealed with AES-GCM (`sealfile.Key.aead`) under a key held only in memory. Terminals with Kitty image placements stay in memory. Files are tied to the server process with flock and swept when it dies.

**Why it helps.** Hundreds of idle sessions cost almost no RAM, and the spilled data is useless after a crash or to another user.

**Build it.** Go's `crypto/aes` and `crypto/cipher.NewGCM` with a random per-process key, an atomic write (temp file then rename), and a sweep on start that removes files whose owner process is gone.

**Test.** Suspend, resume, and compare the screen. Kill the server and confirm that a new one deletes the old files and cannot read them.

**Trap.** Suspending a session a client is watching. Check attachments first.

## 12. One action registry

**Rex does.** Actions are defined once and exposed through the command palette, key bindings (tmux-style sequences configured in Lua), `rex do` on the CLI, Lua scripts, AppleScript, App Intents, `rex://` URLs and Finder services.

**Why it helps.** Every surface stays in sync, and a new action shows up everywhere at once.

**Build it.** A registry of named actions with typed arguments and a schema. Generate each surface from it: the palette list, the key-binding table, CLI subcommands, scripting bindings, deep-link routes.

**Test.** A check that fails the build when an action is missing from any surface.

**Trap.** Hand-wiring a keyboard shortcut straight to a function. It never reaches the CLI or the palette.

## 13. Local-first rendering

**Rex does.** The Mac client reflows text locally on the frame a pane changes size, without waiting for the server, and draws with its own Metal renderer. It caches each pane's last screen to disk so it can paint at launch before the server answers.

**Why it helps.** The UI feels instant even though the server is authoritative.

**Build it.** Render from the local replica. Apply local-only effects (reflow, scroll, selection) immediately, and treat server answers as corrections. Cache the last rendered state for a warm start.

**Test.** Add 300 ms of latency and resize. The client must reflow on the next frame.

**Trap.** Showing a cached screen as live. Mark it as stale until the server confirms it.

## 14. Deterministic tests for distributed bugs

**Rex does.** The server ships with Antithesis assertion markers in its resume and persistence paths (`antithesis.(*Marker).Hit`) and many `REX_TEST_*` timer overrides.

**Why it helps.** Reconnects, grace periods and races can be replayed deterministically instead of chased in production.

**Build it.** Inject clocks and timers everywhere, so tests can control them. Add named assertion points ("resume served from backlog", "forced resync") that a test harness or a simulation tool can count.

**Test.** A test per assertion point that forces it to fire.

**Trap.** `time.Sleep` in tests. Use the injected clock.
