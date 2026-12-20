# Method

How the [analysis](analysis.md) was done, so it can be repeated on a newer build or on another app. It uses [REA](https://github.com/morluto/rea) (`rea-agents` on npm) for evidence-tagged analysis, and Ghidra for decompilation. Install Ghidra for the job and remove it afterwards.

## 1. Inventory without a decompiler

Most of the architecture came out before any decompiler ran.

- Read both `Info.plist` files, the code signature and entitlements (`inspect_plist`, `inspect_signature`).
- Run `inspect_go_binary` on the server. Go build info lists every dependency with its version and the VCS revision. For Rex that list alone showed libghostty, tsnet, gopher-lua, SQLite and jsonschema-go.
- Stripped Go binaries still carry the function table (pclntab). Parse it for every function name, size and source file. Package names give a full map of the program.
- Strings in a Go binary include embedded docs, SQL schemas, help text and JSON tags. Rex embedded its whole API reference and its agent guide.
- For the Swift client, walk `__swift5_types`, `__swift5_fieldmd` and `__swift5_reflstr` for type and field names, and demangle with `swift-demangle`. Field layouts answer many questions that decompilation would struggle with.
- Read the CLI's own `--help` tree. Only run non-mutating commands against a live install, and pass the flag that stops the CLI from starting a server.
- Inspect live state read-only: process tree, `lsof` on the server, the SQLite schema (copy the database first), and logs. Never print keys or tokens.

## 2. Decompile with Ghidra through REA

1. Download a Ghidra 12.1.x release from GitHub and check its SHA-256 against the release notes. It needs a JDK 21. On macOS with Homebrew, `brew install openjdk@21` is keg-only and easy to remove.
2. The release zip has no native decompiler for macOS arm64. Build one with the bundled wrapper: `cd support/gradle && JAVA_HOME=... ./gradlew buildNatives`. It takes about two minutes. Copy the results from each `build/os/mac_arm_64/` into the matching `os/mac_arm_64/`.
3. Point REA at it with `GHIDRA_INSTALL_DIR` and `JAVA_HOME`. Raise `REA_GHIDRA_STARTUP_TIMEOUT_MS` for large binaries. A 44 MB Go binary took about ten minutes to analyze, past the default deadline. `rea doctor --json` should report Ghidra and its native decompiler as healthy.
4. Keep one analysis open. The CLI's `--snapshot` stores metadata, not the Ghidra database, so every CLI call re-analyzes. Instead, start `rea mcp` once with the environment above, keep it running, and send it JSON-RPC tool calls (`open_binary` with `provider_id: "ghidra"`, then `procedure_pseudo_code`, `procedure_callees`, `read_bytes`, `set_addresses_names`). A small Python process that owns the MCP server and listens on a short Unix socket path works. macOS limits socket paths to about 104 bytes.

## 3. Restore Go names when Ghidra can't

Ghidra 12.1.4 doesn't support Go 1.27's runtime type layout, so it recovered no Go names. Use the pclntab names instead, with one correction.

pclntab offsets are relative to `runtime.text`, not to the start of `__text`. In a cgo binary, C objects come first, so the two differ. Find `runtime.text` by searching the file for the build ID marker `\xff Go build ID: "`, convert that file offset to a virtual address with the `__text` section's address and offset, and subtract the address the table gives for `go:buildid`. For Rex build 2061 the difference was `0x121c10`.

Check the delta before trusting it. The stack-growth check at the top of every Go function calls `runtime.morestack_noctxt`, and the corrected address must match that call target. Then apply all names in batches with `set_addresses_names`. Decompiled code then shows real callee names.

Go pseudocode is long and noisy. Start with each function's callee list, mapped to names, and only read pseudocode where the callee list leaves a question open. `read_bytes` on referenced constants often settles the rest.

## 4. Swift clients

Swift async code splits functions into continuations, so static caller links break. Find code through the things it imports (ObjC class references such as `_OBJC_CLASS_$_SCScreenshotManager`, via `find_xrefs_to_name`) and through type and field metadata, rather than by walking callers.

## 5. Clean up

Close the REA sessions and stop the broker. Delete the Ghidra directory, the Gradle cache it created (`~/.gradle` if it didn't exist before), and copies of the target binaries. Uninstall the JDK you added.
