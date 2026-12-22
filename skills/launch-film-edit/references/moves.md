# Launch film moves

These are the 22 references from [@beegnyc's thread](https://x.com/beegnyc/status/2134363157141582132), plus the J-cut that the GetHookd breakdown uses without a number. Each entry follows the thread's study prompt. It says what breaks without the move, when to skip it, and how to spot the problem in a different edit. **Engine** names the shot field in [film.js](../assets/film.js) that does it, and **Lint** says whether `Film.lint` checks it.

The one-line rules are the author's. The sources are the tutorials and breakdowns the thread links to, at the timestamp it gives. The [research notes](../../../research/beegnyc-launch-film-edit/thread.md) have the full thread and a second-by-second log of the attached film.

## Pacing and story

### 01 · Compress an action

Skip repeated steps and keep the same object in view as you switch angles. Source: Andrew, [The Power of Simple Editing](https://www.youtube.com/watch?v=pdLEHfkwgV8&t=43s).

- **Breaks without it.** A real-time task in a launch film reads as a wait. The viewer starts to watch the progress bar, not the product.
- **Skip when** the waiting is the point, such as a slow competitor shown before your fast product.
- **Spot it** when a shot holds one action for longer than it takes to say what changed.
- **Engine.** Cut to the press and the result. The Tern `key` shot shows one keypress and cuts straight to the answer.

### 02 · Cut on the beat

Cut in early so the action hits the beat. Source: Tim Runia, [Five Editing Secrets for Storytelling](https://www.youtube.com/watch?v=dhpazqW_OaU&t=529s).

- **Breaks without it.** A cut that lands on the beat with the movement starting after it feels late. The eye arrives before the motion does.
- **Skip when** a line of dialogue sets the timing. Speech beats music.
- **Spot it** when movement starts a few frames after a downbeat on every cut.
- **Engine.** Set `music.bpm` and make each `dur` a whole number of beats. Use `hit` for the offset of the action inside a shot, or `offbeat: true` to opt out. **Lint:** the action must land within one frame of a beat.

### 03 · Land the punchline

Set a steady pace, then let someone break it for the punchline. Source: Sleepy Charlie, [How to Edit Like a God](https://www.youtube.com/watch?v=D6N_0QChktI&t=137s).

- **Breaks without it.** An even rhythm turns into wallpaper. Nothing tells the viewer which line matters.
- **Skip when** the film is a mood piece with no single turn.
- **Spot it** when every shot runs the same length.
- **Engine.** One short shot after a run of even ones, like Tern's 0.6 s "Stop." Mark it `fast: true` so the reading check lets it pass. **Lint:** flags a film of six or more shots whose lengths vary by less than a quarter of the mean.

### 04 · Leave a pause on purpose

Cut the pause, then put it back if the line changes meaning. Source: Tommy DeWitt, [How I Know When to Cut](https://www.youtube.com/watch?v=o1kDjW1xXSQ&t=520s).

- **Breaks without it.** Kept pauses slow the film. Pauses cut by reflex flatten a line that needed a beat to land.
- **Skip when** the voice is synthetic and has no natural breath to keep.
- **Spot it** by cutting every pause, then reading the script aloud. Restore only the ones whose line changes without them.
- **Engine.** Pauses are shot length. Lengthen the shot by one beat rather than adding an empty shot.

### 05 · Set up the next feature

Let the first feature create a need for the next. Play a song too loud, then turn it down by voice. Source: Y Combinator, [How to Make Launch Videos](https://www.youtube.com/watch?v=v12aSIZIXUs&t=2001s).

- **Breaks without it.** Features arrive as a list. Each one resets the viewer's attention to zero.
- **Skip when** the product does one thing.
- **Spot it** when you could reorder the feature shots without losing anything.
- **Engine.** Use the `ui` scene with `steps`: `move`, then `click`, then `result`. Show the click, then the result, and let the result raise the next question.

## Motion and focus

### 06 · Move the camera on a cue

Play a sound cue to trigger a look before the camera pans. Source: Herman Huang, [Why Your Video Transitions Fail](https://www.youtube.com/watch?v=FZS0olGLPIw&t=65s).

- **Breaks without it.** A camera move with no reason reads as decoration.
- **Skip when** the subject's own motion is enough to lead the eye.
- **Spot it** when a move starts with no sound and no action in frame.
- **Engine.** `camera: { from, to, at }` with a `whoosh` at the start of the shot. Pull back for scale (`from` > `to`), or push in on the key words (`from` < `to`).

### 07 · Match the shape across the cut

Line up the main shape in the same spot across fast cuts. Source: Karl Shakur, [The Perfect Match Cut Transition](https://www.youtube.com/watch?v=CWb6ldBOhNE&t=184s).

- **Breaks without it.** A fast cut with no shared shape makes the eye search the new frame.
- **Skip when** the two shots share no shape. A forced match reads as a trick.
- **Spot it** by stepping frame by frame across the cut. The main shape should not jump.
- **Engine.** `join: 'match'`, with both shots given a `circle`. The circle's end position in one shot is its start position in the next. The GetHookd film reuses a circle from the paper globe to the spinning globe to the offer. **Lint:** flags a move over 24 px, or a radius change over 24 px or 15 % of the radius, whichever is larger.
- **Variants from the film:** pin the question and swap the app around it, and lock the line and swap one word (`swap`). Each keeps the eye on one spot while everything else changes.

### 08 · Match the speed, then slow down

Match movement speed across the cut, then slow down for the title. Source: HOBO Ae, [Flow Editing in After Effects](https://www.youtube.com/watch?v=rLU8DswsFwc&t=172s).

- **Breaks without it.** Motion that stops at the cut and starts again feels like two films. Type that never settles can't be read.
- **Skip when** a hard stop is the point, as in 03.
- **Spot it** when the outgoing and incoming shots move at different speeds at the frame of the cut.
- **Engine.** `join: 'carry'` with `speed` in px/s. The outgoing shot leaves at that speed. The incoming one enters at the same speed and eases to rest over 0.5 s (`carryOffset`). **Lint:** each line must stay readable for 0.4 s plus 0.28 s a word. A word-by-word build counts as reading time. A swapped line counts only the words that changed.

### 09 · Let the subject show through a flash

Let the face show faintly through the flash so the light feels real. Source: aaronWORLDD, [My Favourite Transition Is Stupidly Simple](https://www.youtube.com/watch?v=XWalJh17XPQ&t=248s).

- **Breaks without it.** A full white frame reads as a dropped frame, not as light.
- **Skip when** the film has no light source that could flash.
- **Spot it** by pausing on the brightest frame. You should still see the subject.
- **Engine.** `join: 'flash'` with `flash` opacity (0.85 by default). **Lint:** flags 0.95 or higher.

### 10 · Change the shape, keep the material

Match the outline before and after a change so it reads as the same thing. Source: Creative Mind, [Motion Graphics With Claude](https://www.youtube.com/watch?v=tsGB-DIwZbo&t=316s).

- **Breaks without it.** A new shape in a new material reads as a new subject.
- **Skip when** the change itself is the story and should feel abrupt.
- **Spot it** when a transformation swaps texture, color and outline in the same frame.
- **Engine.** Keep the same `circle` and grow it with `r1`. In the GetHookd film, a wall of ad stills becomes a globe and then a flat map of the same stills, and the logo builds from the type on screen.

### 11 · One color for focus

Mute nearby colors so one stands out. Source: Andrew, [How to Color Grade Like a Pro](https://www.youtube.com/watch?v=RNwucCAbc-Q&t=186s).

- **Breaks without it.** Two accents split the eye. The viewer doesn't know which word to read first.
- **Skip when** the frame is a product UI whose colors you can't change.
- **Spot it** when a frame has more than one saturated area.
- **Engine.** The palette has one `accent`. The `wall` scene grays every card but the `focus` card. **Lint:** flags more than one `*accent*` word in a line.

## Sound

### 12 · Solo the effects

Mute voice and music, then cut any effects that fight the action. Source: Tim Runia, [Three Sound Effects for Storytelling](https://www.youtube.com/watch?v=JOm_EqBoW0M&t=584s).

- **Breaks without it.** Every cut gets a whoosh, and the whooshes cancel each other out.
- **Skip when** never. It is a check, not a style.
- **Spot it** by playing the effects alone. Any sound that doesn't match motion on screen goes.
- **Engine.** Each shot's `sfx` list, with types `whoosh`, `riser`, `impact`, `thud`, `click` and `tick`. **Lint:** flags more than three effects starting within one second.

### 13 · Drop the sound before the reveal

Drop the music where real sounds can carry the beat. Source: Christopher Balladarez, [How I Sound Design My Cinematic Films](https://www.youtube.com/watch?v=MrDjaN-Fos0&t=286s).

- **Breaks without it.** A reveal under full music has nothing to contrast with.
- **Skip when** the reveal is small. Save silence for the one that matters.
- **Spot it** when the loudest moment comes with no quieter moment before it.
- **Engine.** `quiet: 0.8` on the reveal shot mutes everything for 0.8 s before it. The GetHookd film holds 0.81 s of quiet on an Enter key, then cuts to the billboard. `music: 'drop'` mutes only the music for a shot. **Lint:** quiet must be between 0.3 and 1.5 s.

### 14 · One pulse under uneven cuts

Run a steady pulse under uneven cuts. Source: Skymography, [How to Sound Design Anything](https://www.youtube.com/watch?v=c0YINYT4Ozw&t=777s).

- **Breaks without it.** Shots of different lengths feel random.
- **Skip when** there is a voice-over and no music.
- **Spot it** when the music restarts or changes tempo at a cut.
- **Engine.** `music.bpm` runs one kick and hat pulse under the whole film. It stops only for `quiet` and `music: 'drop'`.

### 15 · Reverb on the tail

Put reverb only on the end of a sound so the first hit stays sharp. Source: Gaku Lange, [How I Improved My Sound Design](https://www.youtube.com/watch?v=x7DITSVQChM&t=416s).

- **Breaks without it.** Reverb on the attack smears the hit and the cut loses its edge.
- **Skip when** the space itself is the subject, such as a cathedral.
- **Spot it** when an impact sounds soft at the frame it lands.
- **Engine.** Every `impact` opens its reverb send 80 ms after the hit.

### 16 · Sound bridges

Run one unbroken sound over three angles of the same move. Source: Elliott Sauvage, [My Sound Design Process (Škoda)](https://www.youtube.com/watch?v=1SzotB2c7m8&t=646s).

- **Breaks without it.** Each angle gets its own sound, so the move sounds like three moves.
- **Skip when** the angles show different actions.
- **Spot it** when the sound restarts on every cut of one action.
- **Engine.** Give one shot an `sfx` whose length runs past its end, such as a `riser` started near the cut.

### J · J-cut

Start the voice before the face. This move isn't numbered in the thread. The GetHookd film labels it on the Steve Jobs line, where the voice starts over a search field before the face appears.

- **Breaks without it.** Sound and picture change on the same frame, so every cut is a hard cut.
- **Skip when** the new sound would talk over a line still playing.
- **Spot it** when every sound starts exactly on a picture cut.
- **Engine.** A negative `at` on an `sfx` cue starts it inside the previous shot. Tern starts the next shot's sound 0.6 s before "You just talk." appears.

## Launch scripts and breakdowns

### 17 · Open on the chore

Open on a chore your buyer wants gone and show the exact control that ends it. Source: Skale, [Writing a Launch Script](https://x.com/dchernyshuk/status/2132843830336700657).

- **Breaks without it.** A film that opens on the product asks the viewer to care before giving a reason.
- **Skip when** the product is already famous and the film is a teaser.
- **Spot it** when the first line names the product.
- **Engine.** This one is script work. Write the first `text` about the buyer's week, not your feature.

### 18 · Texture only where it stays legible

Compare clean text with a printed and rescanned version, then keep whichever stays legible. Source: VETTED, [Fixe Studio on Mixed Media](https://x.com/actuallyvetted/status/2068044580822368455).

- **Breaks without it.** A clean digital film can feel weightless, and an over-textured one can't be read.
- **Skip when** the copy is small or dense.
- **Spot it** by watching muted at phone size.
- **Engine.** Not built in. Add grain or print texture in a pass after export, and compare against the clean render.

### 19 · Bring an earlier shot back wider

Bring back an earlier shot wider to show new context. Source: VETTED, [Red5 on Editing](https://x.com/actuallyvetted/status/2052724566179610766).

- **Breaks without it.** The ending has no link to the opening, so the film feels like it stops rather than finishes.
- **Skip when** the opening image is weak. Fix that first.
- **Spot it** when the last frames share no element with the first ones.
- **Engine.** Reuse the opening `circle`, larger. In Tern, the 140 px circle from the first shot comes back at 520 px behind the offer.

### 20 · Cut through a gesture

Cut from one location to another right through the same gesture. Source: Beech, [GTE × Polymarket breakdown](https://quickest-seed-e77.notion.site/GTE-video-breakdown-2a801074825d80aba27dda3393469379) at 06:04.

- **Breaks without it.** A change of location without a link needs a title card to explain it.
- **Skip when** you have no live action with a shared gesture.
- **Spot it** when a location change sits on a static frame.
- **Engine.** In a product film, the cursor is the gesture: follow it across tabs and apps. Combine `carry` with a `ui` shot whose cursor starts where the last one ended.

### 21 · Keep graphics on their own layer

Keep screen graphics on their own layer so you can swap prices or text without reshooting. Source: Beech, [Whop GTA-inspired spot breakdown](https://quickest-seed-e77.notion.site/GTA-video-breakdown-23801074825d80b6b155f1571f27f653) at 05:27.

- **Breaks without it.** A price change means a new render of the whole shot.
- **Skip when** never, for a film with numbers in it.
- **Spot it** when the copy only exists baked into footage.
- **Engine.** Every word lives in `board.js`. `overlay` puts type on its own layer above the camera move.

### 22 · Hold the shot

Start a counter right before the milestone, then hold the final figure steady. Source: Beech, [Whop $2B milestone breakdown](https://quickest-seed-e77.notion.site/Whop-2b-video-breakdown-2af01074825d80469a8ee66daa1113f6) at 10:17.

- **Breaks without it.** A number that is still moving when the cut comes is never read.
- **Skip when** the number isn't the point.
- **Spot it** when the final figure is on screen for less than a second.
- **Engine.** The `counter` scene, with `count: [from, to]`, `countAt` and `countFor`. It holds once the count ends. The same rule covers the end card. **Lint:** flags a last shot shorter than 2 s.
