package streamsync

import (
	"errors"
	"sync"
)

var (
	// ErrTooOld means the requested offset fell out of the backlog. Send a snapshot
	// and resume the raw stream from Snapshot's offset instead.
	ErrTooOld = errors.New("streamsync: offset is older than the backlog")
	// ErrFuture means the client claims bytes the server never sent. Treat it as a
	// protocol error and resync from a snapshot.
	ErrFuture = errors.New("streamsync: offset is past the end of the stream")
)

// Backlog keeps the most recent bytes of a stream, addressed by absolute offset from
// the start of the stream. A client that disconnects remembers how many bytes it has
// applied and asks for everything after that. Nothing needs diffing.
type Backlog struct {
	mu    sync.Mutex
	buf   []byte
	limit int
	start int64 // absolute offset of buf[0]
}

// NewBacklog keeps up to limit bytes.
func NewBacklog(limit int) *Backlog {
	if limit <= 0 {
		panic("streamsync: backlog limit must be positive")
	}
	return &Backlog{limit: limit}
}

// Write appends p and drops the oldest bytes past the limit.
func (b *Backlog) Write(p []byte) (int, error) {
	b.mu.Lock()
	defer b.mu.Unlock()
	b.buf = append(b.buf, p...)
	if over := len(b.buf) - b.limit; over > 0 {
		b.buf = append(b.buf[:0], b.buf[over:]...)
		b.start += int64(over)
	}
	return len(p), nil
}

// End is the absolute offset one past the last byte written.
func (b *Backlog) End() int64 {
	b.mu.Lock()
	defer b.mu.Unlock()
	return b.start + int64(len(b.buf))
}

// Since returns a copy of every byte at or after offset.
func (b *Backlog) Since(offset int64) ([]byte, error) {
	b.mu.Lock()
	defer b.mu.Unlock()
	end := b.start + int64(len(b.buf))
	switch {
	case offset < b.start:
		return nil, ErrTooOld
	case offset > end:
		return nil, ErrFuture
	}
	return append([]byte(nil), b.buf[offset-b.start:]...), nil
}
