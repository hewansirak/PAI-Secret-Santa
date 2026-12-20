# AI notes

AI tool used: Claude Code (Claude Opus 5.5), in the Claude desktop app.

## What the student decided
- Chose the topic, Secret Santa, from a short list of ideas the AI suggested,
  because it fits the Christmas season.
- Chose a React website instead of a PDF writeup.
- Asked for the app to be a real, usable Secret Santa draw as well as a
  simulation demo.
- Wrote down these guesses on 20 Dec 2026, before seeing any results:
  - Q1, chance that someone draws their own name with 10 people: the AI had
    already said "about 63%" while suggesting ideas, so this one was not a
    blind guess.
  - Q2, average number of draws until nobody has their own name (10 people):
    **about 2 draws**.
  - Q3, chance that one draw works with 5 couples who may not draw themselves
    or their partner: **about 30%**.
  - How sure: **about 50%**.

## What the AI did
- Suggested project ideas and explained what Secret Santa is.
- Helped the student think about each guess, by giving hints and three options
  to pick from, without giving the answers.
- Wrote the code in `app/` (App.tsx, App.css): the Secret Santa draw, the
  simulation, the Poisson model, the fit of its parameter λ by score, the
  locked test set, and the charts.
- Computed the exact answers, by counting arrangements, to check the
  simulation.
- Drafted the thumbnail and the video script, for the student to edit.
