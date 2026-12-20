# A CLI agents can drive

Rex was built expecting coding agents (Claude Code, Codex, opencode, pi) to run inside it and control it. Its CLI shows what that takes. Apply these rules to any CLI or API that agents or scripts will use. Each rule says what Rex does and what to check in your own tool.

## Ship the instructions with the binary

Rex's installed agent skill is a ten-line stub that says to run `rex __internal skill` and follow what it prints. The guide comes from the binary, so it always matches the installed version. The server also serves its whole API reference at `/llms.txt`.

Check: can an agent get correct, version-matched instructions from the tool itself? If the docs live only on a website, they will describe a different version than the one installed.

## Map the user's words to yours

The guide tells agents that what users call a "tab" is a `window`, and a "pane" is a `block`.

Check: list the words users actually say and the nouns your CLI uses. Put the mapping at the top of the guide.

## Make "here" the default

Every Rex terminal sets `REX_SESSION` and `REX_BLOCK`. Commands default to them, so an agent running inside a pane acts on its own pane without looking anything up.

Check: does an agent running inside your tool's context know where it is? Set environment variables for the current context and default every command to them.

## Return what the next call needs

Creation commands return the new IDs. `--json` output has stable field names. When a target is ambiguous, `--json` refuses to guess and returns an error code listing the candidates.

Check: after each command, can the agent make the next call without parsing human-readable text? Is every `--json` field documented and stable across versions?

## Let callers wait instead of poll

`rex run --wait` returns the command's exit code. `rex wait --for <condition> --timeout` blocks until something happens. `rex events --json` streams one JSON object per line with sequence numbers.

Check: is there a blocking wait with a timeout for every long operation, and an event stream for everything else? Polling agents burn tokens and miss short-lived states.

## Expose state, not pixels

`rex capture` returns screen text in several formats. `block call process|modes|ports` reports the foreground process, terminal modes and listening ports as data.

Check: can an agent learn what is happening without scraping a screen or a log?

## Let programs report their own status

Programs in Rex report idle, working, done, blocked (on a permission, a question or auth) and error states, with progress, through an escape sequence (OSC 7501). Rex shows them as tab badges and notifications, and agents can wait on them.

Check: give programs running under your tool a cheap way to say what state they are in, and make that state readable and waitable.

## Make retries safe

`server start` is idempotent. `server stop --if_idle` either stops or returns a conflict with the reason. The guide tells agents to check state before retrying a command that timed out.

Check: can every command be run twice without harm? Does each refusal come with a machine-readable reason?

## Keep read-only commands read-only

`skill status`, `terminfo status` and `config check` report state as JSON and change nothing.

Check: does every "status" or "check" command avoid side effects, so agents can call it freely?

## Version the contract

Clients and server negotiate an API revision. Clients ignore unknown fields and branch on error codes rather than message text. Events carry gapless sequence numbers so a snapshot and the event stream merge exactly. Reconnects get a grace period.

Check: add a field and rename an error message. Does any existing agent script break? It shouldn't.

## Install hooks, not just docs

`rex skill setup` installs the skill stub plus session-start hooks for the agents it supports. Outside Rex, the hook exits 0 and does nothing.

Check: if your tool has agent integrations, are they installed by a command, removable by a command, and harmless outside your tool?
