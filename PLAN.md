# Plan: "Will your Secret Santa need a redraw?"

Final project for Probability for AI (Stanford, Code in Place). Due Monday,
21 December 2026. Deliverables: a React website, a 16:9 thumbnail and a
60-second video.

---

## 1. The question and who cares

> When a group draws names for Secret Santa, how often does someone draw
> their own name? How many times will the group have to redraw? And how much
> worse is it when couples aren't allowed to draw each other?

**Who cares:** every family, office and class that does Secret Santa in
December, and anyone who has stood around waiting for a third redraw.

**Three sub-questions**, with the student's guesses locked in on 20 Dec:

| # | Question (10 people) | Student's guess |
|---|---|---|
| Q1 | Chance that at least one person draws themselves | ~63% (seen before guessing, so marked as not blind) |
| Q2 | Average number of draws until it works | **about 2** |
| Q3 | Chance one draw works with 5 couples (no self, no partner) | **about 30%** |
| - | How sure | **about 50%** |

---

## 2. The model's story (in the course's words)

1. Every name goes into a hat. Each person draws one paper at random, so
   **every arrangement of the papers is equally likely**.
2. A paper is **"bad"** for you if it's your own name, or your partner's
   name when couples are banned.
3. **X = the number of people who draw a bad paper.** Our model is
   **X ~ Poisson(λ)**. The parameter **λ** is the average number of bad
   draws per party.
   - Why Poisson? There are many people, each with a small chance of a bad
     paper (1/n or 2/n), and they're nearly independent. That is the
     "many rare events" situation the course used Poisson for.
   - Reasoned value: with no couples each person has 1 bad paper out of n,
     so λ = n × 1/n = **1**. With everyone in a couple, λ = n × 2/n = **2**.
4. A draw **works** when X = 0, so **P(works) = e^(−λ)**. That's 37% with
   no couples and 13.5% with all couples.
5. Each draw is a **Bernoulli trial** with success chance p = P(works). The
   group keeps redrawing until one works, so the **average number of draws is
   1/p**, about 2.7 with no couples. (The course didn't cover this
   "draws until first success" distribution, the geometric distribution, so
   the site explains it in plain words: if 1 in 3 draws works, you need about
   3 draws.)

**Finding the parameter from data.** The real hat is simulated (labelled
*simulated*). From a **training set** of 10,000 simulated parties we fit λ
by **score** (log₁₀ likelihood). The best λ is the average number of bad
draws. A chart shows the score for each λ, with the highest point marked.

**Exact answer, as a check.** We can also count the arrangements exactly
(inclusion–exclusion over bad papers). Results computed beforehand:

| Group | Exact P(works) | Poisson e^(−λ) |
|---|---|---|
| 10 people, no couples | 36.8% | 36.8% |
| 10 people, 5 couples | 12.1% | 13.5% |
| 4 people, 2 couples | 16.7% | 13.5% |
| 3 people, no couples | 33.3% | 36.8% |

So Poisson is close for big groups and less accurate for tiny ones. That goes
under "what didn't work".

---

## 3. The locked test set

- **Training set:** 10,000 simulated parties (seed `2026`), used to fit λ.
- **Locked test set:** 10,000 **different** simulated parties (seed `1225`,
  Christmas Day), for the two main cases: 10 people with no couples, and 10
  people with 5 couples.
- The site has an **"Open the locked test set"** button. It stays shut until
  clicked, and once opened it can't be closed again (it's state in the page,
  with no reroll).
- When it opens, it compares predicted with observed for P(works), the
  average draws until success, and the histogram of X. Calibration is
  reported as the **average gap** between predicted and observed
  frequencies.
- A fixed seed means anyone who opens the page sees the same numbers that
  are in the video.

---

## 4. Website structure (one scrolling page)

The sticky top bar has links to each section: **Play · Guesses · Model ·
Simulate · Test set · Results**.

### 4.0 Hero
- A Cardinal red banner with gently falling snow. It's CSS only, and stops
  for people who set "reduce motion".
- Title: **Will your Secret Santa need a redraw?**
- Subtitle: *A probability model for the hat, with 10,000 simulated parties*
- Three "question cards" (Q1, Q2, Q3), plus a "Draw names for your group"
  button that jumps to Play.

### 4.1 Play: a real Secret Santa draw
- A **text box**, one person per line. A couple goes on one line as
  `Selam & Dawit`.
- A **"Couples can't draw each other"** checkbox, and a **Draw names**
  button.
- The draw: shuffle the hat, check for bad papers, and redraw if any. A
  **log of tries** shows each one, like "Try 1: 2 people drew a bad
  paper" and "Try 3: it works". It never shows who drew whom, so the draw stays
  secret.
- **Pass-the-phone reveal:** "Hand the phone to **Hewan**" → *Show my person*
  → "You're buying for **Nati**" → *Hide and pass on*. It steps through
  everyone.
- Line under it: "This group needed **3** draws. Our model says the average
  for 8 people is **2.7**."
- Error messages: fewer than 3 names, duplicate names, or a group where no
  valid draw exists (for example, 2 people who are a couple).

### 4.2 My guesses (written down 20 Dec, before looking)
- Three gift-tag cards with the student's guesses and "50% sure". There's
  an honest note that Q1 wasn't a blind guess.

### 4.3 The model's story
- The five numbered steps from §2, in plain words, with formulas as clean
  text (P(works) = e^−λ).
- **A ring diagram** (SVG) of one simulated party: 10 people around a
  circle, with an arrow from each giver to the person they buy for. A bad
  paper shows as a red loop. A "Draw again" button makes a new one, so
  readers *see* self-draws happen.

### 4.4 Simulate
- Controls: a **group size** slider (3–30) and a **number of couples**
  slider (0 to half the group). A **Run 10,000 parties** button.
- **Chart A:** a histogram of X (bad draws per party), with simulated bars
  next to the Poisson(λ̂) prediction.
- **Chart B:** the **score curve**, log₁₀ likelihood of the training
  parties for each λ from 0.2 to 3, with the best λ marked.
- **Chart C:** **P(works) vs group size** (3 to 30), with three lines:
  exact, Poisson, and simulated dots. It shows the result barely depends on
  group size.
- Stat cards: λ̂, P(works) (sim / exact / Poisson), and average draws (1/p).

### 4.5 Locked test set
- A big locked padlock card, with the button **"Open the locked test
  set"**.
- After opening: a table of predicted vs observed for both cases, the
  average gap, and a check or warning icon for "within the simulation's margin of
  error".

### 4.6 Results: guesses vs answers
- Three cards, each "Your guess → answer", with a verdict.
  - Q2: guessed 2 → **2.7 draws** (guessed too low: *overconfident* that it
    would work quickly).
  - Q3: guessed 30% → **12%** (more than twice too high).
- **How sure we are:** with 10,000 parties, the simulated P(works) has a
  margin of about ±1 percentage point (2 standard errors of a binomial
  proportion: √(p(1−p)/n)).

### 4.7 What didn't work, and limits
- Poisson is off for tiny groups (3 people: 33% exact vs 37% Poisson).
- In real life people **peek and swap**, or put a paper back straight away
  instead of redrawing everything. Those draws aren't "every arrangement
  equally likely".
- No real data: we didn't survey real Secret Santa groups. A next step would
  be asking friends how many redraws they needed.
- The model ignores other rules (e.g. "not the same person as last year").

### 4.8 Footer
- **Data:** all parties are *simulated* in the browser (seeds 2026 and
  1225). No real data.
- **AI use:** built with Claude Code. The question, guesses and decisions are
  the student's own.
- Credits: Probability for AI, Stanford.

---

## 5. Christmas theme in Stanford colours

Stanford's own palette is Christmassy already: Cardinal red, Palo Alto
green and sandstone gold.

| Role | Colour | Hex | Use |
|---|---|---|---|
| Primary | **Stanford Cardinal Red** | `#8C1515` | Hero banner, headings, main buttons, the "self-draw" loop |
| Primary hover | Cardinal Dark | `#820000` | Button hover |
| Accent | **Palo Alto Green** | `#175E54` | "it works" states, Poisson line, ribbons |
| Gold | Stanford Sun / Sandstone | `#EAAB00` / `#D2C295` | Stars, ribbons, gift-tag borders |
| Background | Snow cream | `#FBF8F3` | Page background |
| Card | White | `#FFFFFF` | Cards |
| Text | Stanford Black | `#2E2D29` | Body text |

Note: gold is used for decoration only (stars, ribbons). It never holds
text, so contrast stays above 3:1 everywhere. White on Cardinal is 8.6:1,
and white on Palo Alto green is 7.6:1.

**Christmas touches:** CSS snowfall in the hero, gift-tag shaped cards, a
ribbon line between sections, drawn SVG icons (hidden from screen readers), a striped "candy-cane" progress bar while 10,000 parties
run, and the padlock wrapped like a present on the test-set card.

**Fonts:** system serif for headings (a classic holiday-card feel), system
sans for body text. Body text is 18 px, and nothing is under 16 px.

---

## 6. Files (all in `app/`, every name different)

| File | What's in it |
|---|---|
| `App.tsx` | Page layout and sections |
| `santaMath.ts` | Seeded random generator, hat shuffle, bad-paper count, simulation, exact count, Poisson, score |
| `PlayDraw.tsx` | The real draw and the pass-the-phone reveal |
| `RingDiagram.tsx` | SVG ring of givers → receivers |
| `SantaCharts.tsx` | The three Recharts charts |
| `TestSet.tsx` | The locked test set card |
| `santa.css` | Theme, snow, gift tags, layout |
| `guesses.json` | The student's guesses (so they're data, not code) |

The only imports are `react`, `recharts` and our own files. There's no
network, and no storage (the test set's "opened" state lives in React state
only).

---

## 7. Accessibility (rule 7)
- All text ≥ 16 px. Contrast ≥ 4.5:1 for text, ≥ 3:1 for chart marks.
- Each chart and the ring diagram sit in `role="img"` with an `aria-label`,
  plus a short text summary under each chart.
- All controls are real `<button>` / `<input>` / `<textarea>` elements with
  `<label>`s, and work by keyboard with a visible focus ring.
- Snow and animations turn off under `prefers-reduced-motion`.

---

## 8. Checking it works
- **Node.js isn't installed on this PC**, so `node tools/check.mjs` and
  `npm run dev` can't run yet. Options:
  1. **Install Node.js LTS** (one command, `winget install OpenJS.NodeJS.LTS`,
     about 30 MB). Then run the real checker and preview. ← recommended
  2. Skip Node. I check the rules by hand and with a PowerShell copy of the
     checker, and **you** upload `app/` to the submit form, which runs the
     official checks and shows the site.
- Test cases: 3 to 30 people; couples on and off; an impossible group (one
  couple only); duplicate names; keyboard-only use; reduced motion; phone
  width.
- Check that the simulated numbers match the exact numbers within ±1
  percentage point.

---

## 9. Other deliverables
- **Thumbnail (1280×720):** Cardinal red background with snow. Big serif
  title "Will your Secret Santa need a redraw?" and a hat full of paper
  names, one of them with a red "that's me!" loop. The bottom right is kept
  clear for the 1:00 badge. Built as an SVG and exported to PNG.
- **Video script (≤140 words):** 0–15 s the hook ("63% of the time, someone
  in your group draws themselves"); 15–40 s the Poisson story and the
  ring diagram; 40–60 s results, guess vs truth, the locked test set. You
  record it with a screen recording of the site. The camera can stay off.
- **AI-NOTES.md** updated all the way through, for the honest AI statement
  on the submit form.

---

## 10. Order of work (tonight)

| Step | Work | Time |
|---|---|---|
| 1 | Plan approved by you | now |
| 2 | (Optional) install Node.js | 5 min |
| 3 | `santaMath.ts` + check numbers against the exact table | 30 min |
| 4 | Theme CSS + hero + Play section | 45 min |
| 5 | Model, ring diagram, Simulate charts | 45 min |
| 6 | Locked test set + Results + limits | 30 min |
| 7 | Checker, browser preview, fixes | 30 min |
| 8 | Thumbnail + video script | 30 min |
| 9 | **You:** read through, record the video, submit | 30–45 min |
