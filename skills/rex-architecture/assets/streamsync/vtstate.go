// Package streamsync is a small reference for four techniques from the rex-architecture
// skill: a parser-state tracker that finds safe points in a terminal byte stream, a
// backlog that lets a client resume from an exact byte offset, a mux that only splices
// control frames into the stream at safe points, and an event log with gapless
// sequence numbers and snapshot watermarks.
//
// It has no dependencies. Copy the files you need.
package streamsync

// State is the coarse state of a VT/ANSI parser. Only Ground is a safe place to splice
// in bytes the program did not write.
type State uint8

const (
	Ground      State = iota
	Escape            // after ESC
	EscapeInter       // ESC followed by intermediate bytes (0x20-0x2F)
	CSI               // ESC [ ... until a final byte 0x40-0x7E
	String            // OSC, DCS, APC, PM or SOS body, until ST (ESC \) or BEL
	StringEsc         // ESC seen inside a string, waiting for '\'
)

// Tracker follows the parser state of a byte stream. It understands 7-bit escape
// sequences and UTF-8. It does not interpret anything, it only knows where sequences
// start and end. A real emulator (libghostty-vt, xterm.js, vte) can answer the same
// question with its own parser; use that when you have one.
type Tracker struct {
	state State
	utf8  int // continuation bytes still expected for the current code point
}

// State reports the current parser state.
func (t *Tracker) State() State { return t.state }

// InGround reports whether the stream is between sequences and between code points.
// Splicing bytes here cannot change how the surrounding bytes are parsed.
func (t *Tracker) InGround() bool { return t.state == Ground && t.utf8 == 0 }

// Feed advances the tracker over p.
func (t *Tracker) Feed(p []byte) {
	for _, b := range p {
		t.step(b)
	}
}

func (t *Tracker) step(b byte) {
	// CAN and SUB abort any sequence. ESC always starts a new one, except inside a
	// string, where it may be the first half of ST.
	switch {
	case b == 0x18 || b == 0x1A:
		t.state, t.utf8 = Ground, 0
		return
	case b == 0x1B && t.state != String:
		t.state, t.utf8 = Escape, 0
		return
	}

	switch t.state {
	case Ground:
		switch {
		case t.utf8 > 0 && b&0xC0 == 0x80:
			t.utf8--
		case b >= 0xF0 && b <= 0xF4:
			t.utf8 = 3
		case b >= 0xE0 && b <= 0xEF:
			t.utf8 = 2
		case b >= 0xC2 && b <= 0xDF:
			t.utf8 = 1
		default:
			t.utf8 = 0 // ASCII, a control byte, or malformed UTF-8: resynchronise
		}
	case Escape:
		switch {
		case b == '[':
			t.state = CSI
		case b == ']' || b == 'P' || b == '_' || b == '^' || b == 'X':
			t.state = String // OSC, DCS, APC, PM, SOS
		case b >= 0x20 && b <= 0x2F:
			t.state = EscapeInter
		default:
			t.state = Ground // two-byte sequence such as ESC 7 or ESC c
		}
	case EscapeInter:
		if b >= 0x30 && b <= 0x7E {
			t.state = Ground
		}
	case CSI:
		if b >= 0x40 && b <= 0x7E {
			t.state = Ground
		}
	case String:
		switch b {
		case 0x07: // BEL ends OSC, and most terminals accept it for the others
			t.state = Ground
		case 0x1B:
			t.state = StringEsc
		}
	case StringEsc:
		if b == '\\' {
			t.state = Ground
		} else {
			t.state = String
		}
	}
}
