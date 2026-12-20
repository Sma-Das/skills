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
	OSC               // ESC ] ... until BEL or ST
	DCSEntry          // ESC P, before any parameter or intermediate byte
	DCSParam          // DCS parameters (digits and ';')
	DCSInter          // DCS intermediate bytes (0x20-0x2F)
	DCS               // DCS body (passthrough or ignored), until ST
	APC               // ESC _, ESC ^ or ESC X (APC, PM, SOS) ... until ST
)

// Tracker follows the parser state of a byte stream. It does not interpret anything,
// it only knows where sequences start and end and where UTF-8 code points end.
//
// The transitions follow Ghostty's parser table (src/terminal/parse_table.zig). Its
// dcs_passthrough and dcs_ignore states are merged into DCS, because both end only on
// ST, CAN or SUB and treat high bytes as payload:
//
//   - CAN and SUB abort any sequence. ESC starts a new one from any state, which is
//     also how ST (ESC \) ends a string.
//   - C0 controls inside ESC and CSI sequences run without ending them.
//   - BEL ends OSC only. DCS, APC, PM and SOS end only with ST, CAN or SUB.
//   - Ground decodes UTF-8, so raw 0x80-0x9F bytes there are not C1 controls. Inside
//     ESC, CSI, the DCS header and APC strings they are. Inside OSC and the DCS body
//     they are payload.
//
// If your program already runs a terminal emulator, ask its parser whether it is in
// ground state instead, so the two can never disagree.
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
	switch b {
	case 0x18, 0x1A: // CAN, SUB
		t.state, t.utf8 = Ground, 0
		return
	case 0x1B: // ESC
		t.state, t.utf8 = Escape, 0
		return
	}
	if b >= 0x80 && b <= 0x9F && t.honorsC1() {
		t.state = c1State(b)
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
		case b < 0x20 || b == 0x7F:
			// C0 controls run and DEL is ignored. The sequence continues.
		case b <= 0x2F:
			t.state = EscapeInter
		case b == '[':
			t.state = CSI
		case b == ']':
			t.state = OSC
		case b == 'P':
			t.state = DCSEntry
		case b == '_' || b == '^' || b == 'X':
			t.state = APC
		case b <= 0x7E:
			t.state = Ground // a complete escape such as ESC 7, ESC c or ST (ESC \)
		}
	case EscapeInter:
		if b >= 0x30 && b <= 0x7E {
			t.state = Ground
		}
	case CSI:
		if b >= 0x40 && b <= 0x7E {
			t.state = Ground
		}
	case OSC:
		if b == 0x07 {
			t.state = Ground
		}
	case DCSEntry:
		switch {
		case b >= 0x20 && b <= 0x2F:
			t.state = DCSInter
		case b == ':' || b >= 0x40 && b <= 0x7E:
			t.state = DCS
		case b >= 0x30 && b <= 0x3F:
			t.state = DCSParam
		}
	case DCSParam:
		switch {
		case b >= 0x20 && b <= 0x2F:
			t.state = DCSInter
		case b == ':' || b >= 0x3C && b <= 0x3F || b >= 0x40 && b <= 0x7E:
			t.state = DCS
		}
	case DCSInter:
		if b >= 0x30 && b <= 0x7E {
			t.state = DCS
		}
	case DCS, APC:
		// Only ST, CAN, SUB or (for APC) a C1 control end these, handled above.
	}
}

// honorsC1 reports whether raw 0x80-0x9F bytes act as C1 controls in this state.
func (t *Tracker) honorsC1() bool {
	switch t.state {
	case Escape, EscapeInter, CSI, DCSEntry, DCSParam, DCSInter, APC:
		return true
	}
	return false
}

func c1State(b byte) State {
	switch b {
	case 0x90:
		return DCSEntry
	case 0x9B:
		return CSI
	case 0x9D:
		return OSC
	case 0x98, 0x9E, 0x9F:
		return APC
	}
	return Ground
}
