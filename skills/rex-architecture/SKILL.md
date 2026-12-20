---
name: rex-architecture
description: "Apply the architecture behind Rex, Superlogical's terminal multiplexer, to your own long-running tools: a server that owns all state with disposable clients, snapshot-then-raw-stream sync with byte-offset resume, control frames spliced in only at parser-safe points, gapless event sequence numbers, a self-describing versioned API, identity taken from the transport, safe upgrades of a running daemon, and a CLI that agents can drive. Ships a tested Go reference package. Use when the user wants a daemon, session server, dev-environment manager, agent runner, sync engine, or multi-client app that survives disconnects and restarts, wants to make a CLI or API easy for agents and scripts, or asks how Rex works or how to build something like it. Not for UI polish or styling."
---

# Rex architecture

Rex keeps terminal sessions alive on a server and lets any number of clients (Mac app, phone, browser, CLI, coding agent) attach, detach and come back without losing a byte. A teardown of build 2061 (Mac app 0.1.0, Go server `go.superlogical.com/rex`) showed that very little of this depends on terminals. It is a handful of decisions that apply to any program holding state that people and agents reach from more than one place.

This skill applies those decisions to the user's project. It uses public libraries and the reference package in [assets/streamsync](assets/streamsync/README.md), not Rex code. Rex is closed source.

## Start from the state, not the transport

Read the project and write down every piece of state that outlives a single request: running processes, open files, buffers, sessions, layouts, jobs, caches. For each one, note which process owns it today and what happens to it when a client disconnects, the machine sleeps, or the program is upgraded.

Most "flaky" multi-client tools fail here. State lives in the client (the window, the CLI process, the browser tab), so closing the client loses it, and two clients disagree because each holds its own copy.

Rex moves all of it into one long-lived server and treats every client as a replaceable view. Do the same first. Everything else in this skill assumes it.

## Pick the patterns that fit

Choose from this table. The [pattern catalog](references/patterns.md) has what Rex does, why it works, how to build it, the test to write, and the trap to avoid for each.

| The project has | Apply |
| --- | --- |
| State that must survive a client closing | Server owns state, clients are replicas |
| A stream of output (logs, PTY, LLM tokens, build output) | Snapshot, then the raw stream, resumable from a byte offset |
| Control messages that must stay ordered with that stream | Frames spliced in at parser-safe points, tagged with a nonce |
| Structured state that several clients watch | Gapless event sequence numbers merged against a snapshot watermark |
| Clients and a server that ship on different schedules | API revisions translated by the server, errors as codes |
| Local or tailnet-only access | Identity from the transport: socket peer credentials, tailnet identity, origin allow-list |
| A background daemon behind a CLI | One binary for both, autostart with a readiness handshake, idempotent `start` |
| A daemon that upgrades itself | Versioned installs, a lock handoff with a deadline, a newer-schema guard |
| State that must survive a crash or reboot | Generational checkpoints and a clean-shutdown flag. Restore layout, not processes |
| Many idle sessions | Suspend idle ones to sealed files, only when no client is attached |
| Several ways to trigger the same action | One action registry behind the palette, keys, scripts, CLI and OS automation |
| Agents or scripts as users | The agent-facing CLI rules in [agent-cli.md](references/agent-cli.md) |
| Timeouts, reconnects and races to test | Injectable clocks and assertion markers for deterministic tests |

Pick the smallest set that fixes the user's actual problem. A CLI that agents keep misusing needs the agent-cli rules, not a sync engine.

## Build in this order

1. **Move state to the server.** Clients send intents and render what the server says. Nothing important exists only in a client.
2. **Make attach cheap and exact.** A client attaches by getting a snapshot plus a position (byte offset or sequence number), then follows the live stream from that position. Reconnect is the same operation with a remembered position. Use [backlog.go](assets/streamsync/backlog.go) and [events.go](assets/streamsync/events.go).
3. **Keep control in band and safe.** If control messages travel inside a byte stream, splice them in only at safe points. Use [vtstate.go](assets/streamsync/vtstate.go) and [mux.go](assets/streamsync/mux.go), or the parser you already have.
4. **Describe the API from code.** Generate the schema, help text and an `llms.txt` from the same typed method definitions the server dispatches on. Version the API with a revision number and a changelog.
5. **Make the CLI agent-ready.** Apply [agent-cli.md](references/agent-cli.md).
6. **Make restarts and upgrades boring.** Checkpoint, restore, hand off the lock, bump sequence numbers past every pre-restart value.

Copy the reference package into the project, rename it, and keep its tests. Run them with `go test -race ./...` from [assets/streamsync](assets/streamsync/README.md). The same logic ports directly to TypeScript, Rust or Swift. Port the tests with it.

## Verify with failure, not with the happy path

The patterns only earn their keep when something breaks, so test those cases:

- Kill the client mid-stream, reconnect with the last offset, and compare bytes with a client that never disconnected. They must be identical.
- Queue a control frame while the producer is in the middle of an escape sequence or a multi-byte character. The frame must land after the sequence ends.
- Take a snapshot while events are being published from another goroutine, merge, and compare with the server's final state.
- Restart the server and check that an old client sees a gap or a newer revision, never a silently stale view.
- Start the daemon twice at once. One instance wins and the other reports it, with the same exit code every time.
- Run the agent-cli checklist against `--help` and `--json` output.

## Know what Rex gives up

Rex makes trade-offs. Say so when you recommend copying it.

- Programs do not survive a server restart. Rex restores the layout, working directory and size, and opens a new PTY with a new process for each pane. Whether it re-runs a pane's original command, rather than a shell, was not determined. If processes must survive upgrades, you need fd passing or re-exec, which Rex does not do.
- Every client must run a full terminal parser. That is the price of sending raw bytes instead of diffs. It suits rich clients. It does not suit a thin web widget with no emulator.
- Pane options are stored as plaintext JSON in SQLite. Only idle screen contents are encrypted. Decide for yourself what needs encryption at rest.
- Forced resync, which drops clients when a program never leaves an escape sequence, is rare but visible. Log it.

The evidence behind each claim, and how the teardown was done, is in `research/rex/` in the source repository.
