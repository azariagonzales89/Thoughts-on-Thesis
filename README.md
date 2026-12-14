# The Oracle Lexicon

A responsive, static three-card oracle reading website. It uses plain HTML, CSS, and JavaScript and requires no build tools.

## Run locally

Open `index.html` in a browser. If your browser blocks local scripts, run a small static server from this folder:

```sh
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Included

- All 26 user-provided word entries, letters, and description paragraphs in `cards.js`.
- A tarot reader inspired first screen with curtain framing and a table surface.
- Three unique cards dealt face down on page load; clicking any card flips the full spread together.
- A single generated advice paragraph appears after reveal, connecting the three cards' card-specific design prompts into one direction.
- A share control uses the browser share sheet when available, with a copy fallback. Hosted share links restore the same three cards.
- The clicked card's meaning overlay waits until the pointer leaves and returns; the other cards show their meanings on the first hover.
- A secondary shuffle control appears after the reading is revealed, with a sub-second overhand-inspired gather, packet shuffle, and deal animation.
- Card fronts that flip to show the word, alphabet letter, and ornamental artwork.
- A browsable A–Z gallery below the reading scene. Hover or keyboard-focus a card to read its complete description.
- The ornamental black-and-gold pattern sampled from the supplied PDF is used on the card backs and subtly in the page background.
- IT Cathdra Demo is used for the letters and display headings; the linked Adobe Fonts kit supplies Amman Serif Pro for the remaining type.

The reading presents three reflective prompts (root, current, opening). It does not assign fixed upright/reversed meanings, so the provided card text remains the focus.

## Fonts

The page loads the supplied Adobe Fonts kit for Amman Serif Pro, including its available weights and styles. The kit does not include IT Cathdra Demo, so that display font currently uses the installed local font and falls back to Georgia on devices without it. A separate licensed web font source or Adobe Fonts kit is needed to serve IT Cathdra Demo to all visitors.
