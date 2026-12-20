package streamsync

import (
	"bytes"
	"errors"
	"fmt"
	"strings"
	"testing"
)

func TestTrackerFindsSafePoints(t *testing.T) {
	cases := []struct {
		name   string
		input  string
		ground bool
	}{
		{"plain text", "hello", true},
		{"inside CSI", "\x1b[31", false},
		{"after CSI", "\x1b[31m", true},
		{"inside OSC", "\x1b]0;title", false},
		{"OSC ended by BEL", "\x1b]0;title\x07", true},
		{"DCS waiting for ST", "\x1bPq#0\x1b", false},
		{"DCS ended by ST", "\x1bPq#0\x1b\\", true},
		{"ESC inside a string that is not ST", "\x1b_abc\x1bx", false},
		{"APC ended by ST", "\x1b_abc\x1bx\x1b\\", true},
		{"two-byte escape", "\x1b7", true},
		{"escape with intermediate", "\x1b(", false},
		{"charset designation", "\x1b(B", true},
		{"half a UTF-8 code point", "caf\xc3", false},
		{"whole UTF-8 code point", "caf\xc3\xa9", true},
		{"half an emoji", "\xf0\x9f\x98", false},
		{"CAN aborts a sequence", "\x1b[31\x18", true},
		{"ESC restarts a CSI", "\x1b[31\x1b[", false},
	}
	for _, c := range cases {
		var tr Tracker
		tr.Feed([]byte(c.input))
		if got := tr.InGround(); got != c.ground {
			t.Errorf("%s: InGround() = %v, want %v (state %d)", c.name, got, c.ground, tr.State())
		}
	}
}

func TestBacklogResumesFromExactOffset(t *testing.T) {
	b := NewBacklog(8)
	b.Write([]byte("abcdef"))
	got, err := b.Since(2)
	if err != nil || string(got) != "cdef" {
		t.Fatalf("Since(2) = %q, %v", got, err)
	}
	b.Write([]byte("ghij")) // keeps "cdefghij", start = 2
	if b.End() != 10 {
		t.Fatalf("End() = %d, want 10", b.End())
	}
	if _, err := b.Since(1); !errors.Is(err, ErrTooOld) {
		t.Fatalf("Since(1) error = %v, want ErrTooOld", err)
	}
	if _, err := b.Since(11); !errors.Is(err, ErrFuture) {
		t.Fatalf("Since(11) error = %v, want ErrFuture", err)
	}
	if got, _ := b.Since(10); len(got) != 0 {
		t.Fatalf("Since(End()) = %q, want empty", got)
	}
}

func frame(m *Mux, kind, payload string) string {
	return fmt.Sprintf("\x1b_test1;%s;%s;%s\x1b\\", m.Nonce(), kind, payload)
}

func TestMuxWritesFramesImmediatelyAtGround(t *testing.T) {
	var out bytes.Buffer
	m := NewMux(&out, "test1")
	m.Output([]byte("$ "))
	m.Queue("resize", []byte(`{"cols":80}`))
	if want := "$ " + frame(m, "resize", `{"cols":80}`); out.String() != want {
		t.Fatalf("got %q, want %q", out.String(), want)
	}
}

func TestMuxWaitsForTheEndOfASequence(t *testing.T) {
	var out bytes.Buffer
	m := NewMux(&out, "test1")
	m.Output([]byte("\x1b[38;2;255"))
	m.Queue("resize", []byte("a"))
	if !m.Pending() {
		t.Fatal("frame was written inside a CSI sequence")
	}
	m.Output([]byte(";0;0mred"))
	want := "\x1b[38;2;255;0;0m" + frame(m, "resize", "a") + "red"
	if out.String() != want {
		t.Fatalf("got %q, want %q", out.String(), want)
	}
}

func TestMuxNeverSplitsACodePoint(t *testing.T) {
	var out bytes.Buffer
	m := NewMux(&out, "test1")
	m.Output([]byte("\xe2\x82")) // first two bytes of the euro sign
	m.Queue("theme", []byte("dark"))
	m.Output([]byte("\xac!"))
	if want := "\xe2\x82\xac" + frame(m, "theme", "dark") + "!"; out.String() != want {
		t.Fatalf("got %q, want %q", out.String(), want)
	}
}

func TestMuxCoalescesFramesOfTheSameKind(t *testing.T) {
	var out bytes.Buffer
	m := NewMux(&out, "test1")
	m.Output([]byte("\x1b]0;long title"))
	m.Queue("resize", []byte("80x24"))
	m.Queue("theme", []byte("dark"))
	m.Queue("resize", []byte("120x40"))
	m.Output([]byte("\x07"))
	want := "\x1b]0;long title\x07" + frame(m, "resize", "120x40") + frame(m, "theme", "dark")
	if out.String() != want {
		t.Fatalf("got %q, want %q", out.String(), want)
	}
	if strings.Contains(out.String(), "80x24") {
		t.Fatal("stale resize was written")
	}
}

func TestMuxResyncDropsFramesForAStuckProgram(t *testing.T) {
	var out bytes.Buffer
	m := NewMux(&out, "test1")
	m.Output([]byte("\x1bPq")) // a DCS that never ends
	m.Queue("resize", []byte("x"))
	m.Resync()
	if m.Pending() {
		t.Fatal("Resync kept pending frames")
	}
	m.Output([]byte("after"))
	if strings.Contains(out.String(), "test1;") {
		t.Fatal("a dropped frame was written after Resync")
	}
}

type counter struct{ n int }

func TestLogSnapshotAndEventsMergeExactly(t *testing.T) {
	log := NewLog(counter{}, 4, func(s *counter, e Event) { s.n++ })
	log.Publish("a", nil)
	log.Publish("b", nil)
	snap, mark := log.Snapshot(func(c counter) counter { return c })
	log.Publish("c", nil)
	log.Publish("d", nil)

	evs, err := log.Since(mark)
	if err != nil {
		t.Fatal(err)
	}
	for _, e := range evs {
		snap.n++
		_ = e
	}
	if snap.n != 4 || evs[0].Seq != mark+1 {
		t.Fatalf("merged count %d, first seq %d, mark %d", snap.n, evs[0].Seq, mark)
	}
}

func TestLogReportsGapsAndRebases(t *testing.T) {
	log := NewLog(counter{}, 2, func(*counter, Event) {})
	for i := 0; i < 5; i++ {
		log.Publish("x", nil)
	}
	if _, err := log.Since(1); !errors.Is(err, ErrGap) {
		t.Fatalf("Since(1) error = %v, want ErrGap", err)
	}
	if evs, err := log.Since(3); err != nil || len(evs) != 2 {
		t.Fatalf("Since(3) = %d events, %v", len(evs), err)
	}
	log.Rebase(1_000_000)
	if seq := log.Publish("x", nil); seq != 1_000_001 {
		t.Fatalf("seq after Rebase = %d", seq)
	}
	if _, err := log.Since(5); !errors.Is(err, ErrGap) {
		t.Fatalf("a pre-restart view must see a gap, got %v", err)
	}
}
