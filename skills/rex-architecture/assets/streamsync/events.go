package streamsync

import (
	"errors"
	"sync"
)

// ErrGap means the events after a sequence number are no longer kept. The client
// must take a new snapshot.
var ErrGap = errors.New("streamsync: events after this sequence were dropped")

// Event is one change to server state.
type Event struct {
	Seq  uint64
	Kind string
	Data []byte
}

// Log numbers events without gaps and keeps the most recent ones. A client takes a
// snapshot together with its watermark, applies it, then applies every event with
// Seq greater than the watermark. Events that raced the snapshot are skipped by the
// comparison, and missing ones show up as a gap.
type Log[S any] struct {
	mu     sync.Mutex
	seq    uint64
	keep   int
	events []Event
	state  S
	apply  func(*S, Event)
}

// NewLog keeps up to keep events and folds each one into the state with apply.
func NewLog[S any](initial S, keep int, apply func(*S, Event)) *Log[S] {
	return &Log[S]{keep: keep, state: initial, apply: apply}
}

// Publish records a change and returns its sequence number. The state update and the
// sequence number happen under one lock, so a snapshot never sees one without the
// other.
func (l *Log[S]) Publish(kind string, data []byte) uint64 {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.seq++
	ev := Event{Seq: l.seq, Kind: kind, Data: append([]byte(nil), data...)}
	l.apply(&l.state, ev)
	l.events = append(l.events, ev)
	if over := len(l.events) - l.keep; over > 0 {
		l.events = append(l.events[:0], l.events[over:]...)
	}
	return ev.Seq
}

// Snapshot returns a copy of the state made by clone and the last sequence number
// folded into it.
func (l *Log[S]) Snapshot(clone func(S) S) (S, uint64) {
	l.mu.Lock()
	defer l.mu.Unlock()
	return clone(l.state), l.seq
}

// Since returns every event with Seq > after, or ErrGap if some were dropped.
func (l *Log[S]) Since(after uint64) ([]Event, error) {
	l.mu.Lock()
	defer l.mu.Unlock()
	switch {
	case after == l.seq:
		return nil, nil
	case after > l.seq:
		return nil, ErrGap // a view from a previous run, or from another server
	}
	if len(l.events) == 0 || l.events[0].Seq > after+1 {
		return nil, ErrGap
	}
	i := int(after + 1 - l.events[0].Seq)
	out := make([]Event, len(l.events)-i)
	for j, ev := range l.events[i:] {
		ev.Data = append([]byte(nil), ev.Data...) // callers may keep or change it
		out[j] = ev
	}
	return out, nil
}

// Rebase marks a restart. Pass the highest sequence number issued before it, which you
// must persist. Rebase skips one number past it and clears history, so a client
// holding any view from before the restart, including the very last one, gets ErrGap
// and takes a new snapshot. Call it before serving clients.
func (l *Log[S]) Rebase(floor uint64) {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.seq = max(l.seq, floor) + 1
	l.events = nil
}
