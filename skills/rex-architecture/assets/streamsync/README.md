# streamsync

A small, dependency-free Go reference for the stream and event techniques in the rex-architecture skill. Copy the files you need into your project, rename the package, and keep the tests.

| File | What it does |
| --- | --- |
| [vtstate.go](vtstate.go) | Tracks VT/ANSI parser state and UTF-8 code points, so you know when splicing bytes is safe |
| [backlog.go](backlog.go) | Keeps recent output by absolute byte offset, so a client can resume exactly where it stopped |
| [mux.go](mux.go) | Writes program output and splices nonce-tagged, base64url-encoded control frames in only at safe points, coalescing frames of the same kind |
| [events.go](events.go) | Numbers events without gaps, takes snapshots with a watermark, reports gaps, and rebases after a restart |

```sh
go vet ./...
go test -race ./...
```

Go 1.22 or newer. The tracker follows Ghostty's parser transitions: CSI, OSC, DCS, APC, PM and SOS strings, escapes with intermediates, C0 controls inside sequences, CAN and SUB, C1 controls where Ghostty honors them, and UTF-8 in ground state. If your program already runs a full terminal emulator, ask its parser whether it is in ground state instead.
