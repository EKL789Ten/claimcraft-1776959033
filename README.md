# Claimcraft — Subject-Tuned Thesis Generator

A single-page, static, client-side thesis statement generator. The page never talks
to a Claimcraft server (there isn't one). It calls the user's chosen LLM provider
(OpenAI or Anthropic) directly from the browser using the user's own API key.

## Features

- **Discipline-native templates** for 13 subjects (history, literature, biology, chemistry, psychology, sociology, political science, economics, philosophy, CS, nursing, environmental science, education).
- **Arguability filter** — descriptive (non-arguable) candidates are dropped client-side before display.
- **Voice calibration** — optional "paste a sentence from your draft" to match register.
- **Counter-argument / concession mode** — toggle to enforce an `Although X, Y because Z` structure.
- **ESL mode** — prompts the model for plain, natural phrasing to reduce AI-detector false positives.
- **WCAG 2.2 Level AA** — semantic HTML, keyboard navigation, visible focus rings, 4.5:1+ contrast, reduced-motion support, forced-colors support, ARIA live regions for async updates.
- **No tracking, no analytics, no cookies, no backend.**

## Local preview

Open `index.html` in any modern browser, or serve with any static server:

```bash
python3 -m http.server 4321
# then visit http://localhost:4321
```

## Project layout

```
/
├── index.html   # markup
├── styles.css   # design tokens + components
├── app.js       # LLM calls, archetypes, rendering
├── robots.txt
├── scripts/
│   ├── push-to-github.sh   # first-time push + subsequent pushes
│   └── deploy-cloudflare.sh
└── README.md
```

## Deploy

See `scripts/` for push and deploy commands.
