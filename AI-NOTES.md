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

- Asked for a Christmas theme in Stanford Cardinal red, more snow, a visible
  hat and a Christmas tree, a clean and fun look, and no emoji or long dashes.
- Reviewed the page in the preview and approved the design.
- Asked for Ethiopian names (Hewan, Nahom, Nati, Betty, Abigail). The AI
  added Selam, Dawit, Liya, Yonas and Meron so the ring has 10 people.
- Asked for the code in the GitHub repo hewansirak/PAI-Secret-Santa, with
  small commits.

## What the AI did
- Suggested project ideas and explained what Secret Santa is.
- Helped the student think about each guess, by giving hints and three options
  to pick from, without giving the answers.
- Wrote the code in `app/` (App.tsx, App.css): the Secret Santa draw, the
  simulation, the Poisson model, the fit of its parameter λ by score, the
  locked test set, and the charts.
- Computed the exact answers, by counting arrangements, to check the
  simulation.
- Drew the hero art (snow, hat of names, tree, presents) and the thumbnail
  (`thumbnail/thumbnail.png`), and drafted the video script
  (`video/SECRET-SANTA-SCRIPT.md`) for the student to edit.
- Installed Node.js and Git, ran the course checker (`node tools/check.mjs`)
  and checked the site in a browser preview.
- To be honest about the test set: while testing that the button works, the
  AI opened the locked test set once in the preview. The test set uses a fixed
  seed, and nothing in the model was changed after that. The results were:
  no couples, 36.1% of draws worked (Poisson said 36.8%); 5 couples, 11.6%
  worked (Poisson said 13.8%, exact count 12.1%).
