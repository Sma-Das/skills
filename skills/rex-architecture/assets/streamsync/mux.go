package streamsync

import (
	"bytes"
	"crypto/rand"
	"encoding/hex"
	"io"
	"sync"
)

// Mux writes program output to a sink and splices control frames (resize, theme,
// exit) into the same stream, so clients see them in exact order with the output.
// A frame is only written when the parser is in Ground. Frames queued mid-sequence
// wait for the next safe point. Frames of the same kind coalesce: only the latest
// resize matters.
//
// Each frame is an APC string tagged with a per-process nonce:
//
//	ESC _ <tag>;<nonce>;<payload> ESC \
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

// NewMux writes to sink. tag names your protocol, for example "myapp1".
func NewMux(sink io.Writer, tag string) *Mux {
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

// Resync gives up on the safe point. It drops queued frames and resets the tracker.
// The caller must then disconnect clients or send each a fresh snapshot that already
// reflects the dropped changes, because they never saw those frames.
func (m *Mux) Resync() {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.order, m.pending = nil, map[string][]byte{}
	m.tracker = Tracker{}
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
		buf.Write(m.pending[kind])
		buf.WriteString("\x1b\\")
	}
	m.order, m.pending = nil, map[string][]byte{}
	// The client parses the frame and returns to Ground, so the tracker is unchanged.
	_, err := m.sink.Write(buf.Bytes())
	return err
}
