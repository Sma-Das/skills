---
name: taste-from-references
description: "Teach an agent a craft's taste from the tutorials and breakdowns you would give a human apprentice, then save it as a reusable skill. Use when output is technically fine but lacks judgment, when asked to learn a style from videos, articles or examples, or to turn a list of references into rules. Produces rule cards that say what breaks without each choice, when to skip it, how to spot the problem elsewhere, and how to check it automatically. Distilled from @beegnyc's video-editing thread; launch-film-edit is a worked example."
---

# Taste from references

An agent can make every part well and still make a whole that doesn't work. In [@beegnyc's thread](https://x.com/beegnyc/status/2134363157141582132), the shots of a launch film looked good and everything moved, but the film had no flow. Asking for "more cinematic" didn't fix it. What fixed it was giving the agent the same YouTube tutorials you'd send a new editor, having it study each choice, and saving what it learned as a skill for the next project.

The method isn't specific to video. It works for type, interfaces, writing, sound, or anything else where judgment matters more than following steps. [launch-film-edit](../launch-film-edit/SKILL.md) is the result for launch films: 22 references became rules, a film engine, and a lint that checks a cut against them.

## 1. Collect references as questions

Pick 15–25 references that show a choice being made, not a finished product being admired. Link each one at the moment the choice happens: a timestamp on a video, an anchor on an article. Group them under the question each group answers. The thread used four:

- Pacing and story: when do you cut, pause, or let a beat land?
- Motion and visual focus: what keeps the eye locked in from one shot to the next?
- Sound design: what should the audio do when the picture cuts?
- Launch scripts and breakdowns: which shot shows the product working, and when do you hold the final frame?

Write one line of your own under each link: the lesson you took from it. That line is your intent. The study checks it against what the source actually does.

## 2. Study each choice

Give the agent the links and this prompt, from the thread, with only the medium changed:

> go through these links. watch with sound on. flag any link you can't open and keep going.
>
> for each link, study the editor's choice. what breaks if you remove it? note why it works, when to skip it, and how you would spot the same problem in a different edit.
>
> compare both sides of each cut. ask what pulls you into the next shot, like matching motion or letting sound lead.
>
> save those choices as one reusable editing skill for my next project.

The agent needs to take in the source as a person would. For video, that means watching with sound, not reading a transcript. If it can only read titles or captions, it must say so for each link. A rule learned from a title is a guess, and should be marked as one.

## 3. Save each choice as a rule card

Each card holds:

- **Rule.** One imperative line, short enough to show on screen during the work.
- **Source.** Who showed it, where, and at what timestamp.
- **Breaks without it.** What a viewer or user feels when the choice is missing. This is why the rule exists.
- **Skip when.** The case where following the rule makes things worse. A rule with no exception becomes a habit, and habits are what make work feel generic.
- **Spot it.** The symptom in a different piece of work: what you would see or hear in someone else's draft.
- **Check.** A way to test for it without taste: a measurement, a threshold, a frame to pause on. Write "none" when there isn't one.

Turn every measurable check into code. In launch-film-edit, "slow down when words need reading" became 0.4 s plus 0.28 s a word. "Match the shape across the cut" became a 24 px limit on how far the circle can move. Code can't judge taste, but it can catch slips while you work, and it frees review for the choices that need a person.

## 4. Package it as a skill

Write a SKILL.md that opens with the failure the skill fixes, in the user's own words. Group the cards under the original questions. Link each card to its source. Add a demo that uses the rules on fictional content, and tests for every check. Credit the person whose references you studied.

## 5. Apply it pass by pass

Use the skill on the next real project, one pass at a time. Leave notes on the parts that need changes, each naming the rule it applies. Expect many rounds. The author put their film at about 50 prompts, not one. When a note keeps recurring that no card covers, find a reference that shows that choice and add a card for it.

## Report what was studied

List every link and say how the agent took it in: watched with sound, watched muted, read a transcript, or got only the title. Mark any card based on less than full study. Don't present a rule learned from a summary as if it came from watching.
