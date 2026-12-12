# Yasashii Reader — やさしいリーダー

**Hard Japanese, made readable — for everyone who lives here.**

Paste a Japanese city-hall, school, or hospital notice. Yasashii Reader instantly:

- adds **furigana readings** over hard kanji words,
- explains each difficult term in **simple Japanese and plain English** (tap any highlighted word),
- scores **how hard the original text was** (kanji ratio, sentence length, hard-term density),
- **reads the text aloud** (Japanese text-to-speech), with big-text and high-contrast modes,
- turns the words it found into **flashcards**, so the next letter is easier than this one.

Everything runs **on your device**. No account, no server, no uploads — private letters stay private.

## Why

In Japan, the letters that matter most — city hall, school, hospital — are written in the hardest Japanese: dense kanji compounds and official jargon （申請書， 必着， 減免， 服用…). If you can't read them, you miss deadlines, support money, and medicine instructions. This hits newcomers, elderly residents, and kids alike. Translation apps hand you English, but they don't teach you to read the next letter yourself. Yasashii Reader keeps the original text and scaffolds it, so reading itself gets easier.

## How it works (the CS)

- **Longest-match tokenizer** (`engine.js`): scans the text once, matching against a hand-built dictionary of 200+ terms across five categories (city hall, school, health, everyday hard kanji, tech). Longest match wins, so 申請書 (application form) beats 申請 (to apply).
- **Readability model**: combines kanji ratio, average sentence length, and hard-term density into a 0–100 score with a plain-language label.
- **Accessibility first**: furigana toggle, text-size controls, high-contrast theme, keyboard-focusable terms with ARIA labels, and `speechSynthesis` read-aloud.
- Pure static HTML/CSS/JS. No build step, no dependencies, works offline after load.

## Run it

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

Tests: `node tests/engine.test.js`

## Built for BUILD 4 ALL

Solo entry by tsuyu for BUILD 4 ALL (CS4ALL), December 2026, targeting **Best Education & Social Impact**. Built during the hackathon period (2026-12-12).

**AI / third-party disclosure:** AI tools (Muse) were used to help write the code, dictionary entries, and this README during the event. The dictionary explanations were hand-checked for plainness. No third-party libraries, APIs, or datasets are used at runtime; sample notices are original fictional text written for this project.
