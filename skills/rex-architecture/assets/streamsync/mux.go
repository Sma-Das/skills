package streamsync

import (
	"bytes"
	"crypto/rand"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"io"
	"sync"
)

// ErrBadKind means a frame kind is empty, too long, or uses characters other than
// lower-case letters, digits, '.', '_' and '-'.
var ErrBadKind = errors.New("streamsync: frame kind must match [a-z0-9._-]{1,32}")

// Mux writes program output to a sink and splices control frames (resize, theme,
// exit) into the same stream, so clients see them in exact order with the output.
// A frame is only written when the parser is in Ground. Frames queued mid-sequence
// wait for the next safe point. Frames of the same kind coalesce: only the latest
// resize matters.
//
// Each frame is an APC string tagged with a per-process nonce:
//
//	ESC _ <tag>;<nonce>;<kind>;<base64url payload> ESC \
//
// The payload is base64url-encoded, so it can never contain ESC or a control byte
// that would end or corrupt the frame. Tag and kind are restricted to
// [a-z0-9._-]{1,32}, so the ';' delimiters stay unambiguous.
//
// Clients trust a frame only if the nonce matches the one they received out of band
// (in the attach handshake), so a program cannot forge one by printing it.
type Mux struct {
	mu      sync.Mutex
	sink    io.Writer
	tracker Tracker
	tag     string
	nonce   string
	order   []string          // kinds in the order they were first queued
	pending map[string][]byte // kind -> latest payload
}

// NewMux writes to sink. tag names your protocol, for example "myapp1". It panics if
// tag does not match [a-z0-9._-]{1,32}.
func NewMux(sink io.Writer, tag string) *Mux {
	if !validName(tag) {
		panic("streamsync: invalid mux tag " + tag)
	}
	var n [16]byte
	if _, err := rand.Read(n[:]); err != nil {
		panic(err)
	}
	return &Mux{sink: sink, tag: tag, nonce: hex.EncodeToString(n[:]), pending: map[string][]byte{}}
}

// Nonce is the value to hand clients during attach.
func (m *Mux) Nonce() string { return m.nonce }

// Output forwards program output, flushing queued frames at the first safe point.
func (m *Mux) Output(p []byte) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	for len(p) > 0 {
		if len(m.order) > 0 && m.tracker.InGround() {
			if err := m.flushLocked(); err != nil {
				return err
			}
		}
		// Write up to and including the byte that returns the parser to Ground,
		// or everything if that never happens in p.
		n := len(p)
		if len(m.order) > 0 {
			for i, b := range p {
				m.tracker.step(b)
				if m.tracker.InGround() {
					n = i + 1
					break
				}
			}
		} else {
			m.tracker.Feed(p)
		}
		if _, err := m.sink.Write(p[:n]); err != nil {
			return err
		}
		p = p[n:]
	}
	if len(m.order) > 0 && m.tracker.InGround() {
		return m.flushLocked()
	}
	return nil
}

// Queue schedules a control frame. It is written now if the stream is at a safe
// point, otherwise at the next one. A newer frame of the same kind replaces an older
// one that has not been written yet.
func (m *Mux) Queue(kind string, payload []byte) error {
	if !validName(kind) {
		return ErrBadKind
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	if _, ok := m.pending[kind]; !ok {
		m.order = append(m.order, kind)
	}
	m.pending[kind] = append([]byte(nil), payload...)
	if m.tracker.InGround() {
		return m.flushLocked()
	}
	return nil
}

// Pending reports whether frames are waiting for a safe point. If they wait too long
// (a program that never finishes a sequence), call Resync.
func (m *Mux) Pending() bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return len(m.order) > 0
}

// Resync gives up waiting for a safe point and drops the queued frames. The caller
// must then disconnect clients or send each a fresh snapshot that already reflects
// the dropped changes, because they never saw those frames.
//
// The tracker is not reset. The program is still in the middle of whatever it was
// writing, so frames queued after Resync still wait for a real safe point.
func (m *Mux) Resync() {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.order, m.pending = nil, map[string][]byte{}
}

func (m *Mux) flushLocked() error {
	var buf bytes.Buffer
	for _, kind := range m.order {
		buf.WriteString("\x1b_")
		buf.WriteString(m.tag)
		buf.WriteByte(';')
		buf.WriteString(m.nonce)
		buf.WriteByte(';')
		buf.WriteString(kind)
		buf.WriteByte(';')
		buf.WriteString(base64.RawURLEncoding.EncodeToString(m.pending[kind]))
		buf.WriteString("\x1b\\")
	}
	m.order, m.pending = nil, map[string][]byte{}
	// The client parses the frame and returns to Ground, so the tracker is unchanged.
	_, err := m.sink.Write(buf.Bytes())
	return err
}

func validName(s string) bool {
	if len(s) == 0 || len(s) > 32 {
		return false
	}
	for i := 0; i < len(s); i++ {
		c := s[i]
		if !(c >= 'a' && c <= 'z' || c >= '0' && c <= '9' || c == '.' || c == '_' || c == '-') {
			return false
		}
	}
	return true
}
