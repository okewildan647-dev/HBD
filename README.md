# Happy Birthday, Konccet

A single-page, interactive birthday surprise made with plain HTML, CSS, and JavaScript. No build step, no framework, and no backend — just open it and celebrate.

## What's inside

- Dreamy pastel opening screen with a typed name and animated night sky
- Soft 3D CSS gift and a rotating three-tier birthday cake with candles you can blow out
- A sealed love letter that opens into an animated note
- A polaroid memory wall with graceful placeholders when photos are missing
- Music toggle with a generated music-box version of "Happy Birthday" and a Web Audio fallback
- Confetti, floating hearts, fireworks, and a "Celebrate Again" button
- Responsive layout, keyboard support, and reduced-motion support

## Files

```text
hbd/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── images/
    │   ├── memory1.jpg
    │   ├── memory2.jpg
    │   ├── memory3.jpg
    │   └── memory4.jpg
    └── music/
        └── birthday.mp3
```

## Run locally

Open `index.html` directly, or serve the folder locally:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Personalize

### Photos

Replace the files in `assets/images/` using the same names:

- `memory1.jpg`
- `memory2.jpg`
- `memory3.jpg`
- `memory4.jpg`

Portrait photos work best (around 3:4). If a photo is missing, the site shows a styled placeholder instead of a broken image. You can also edit the captions in `index.html`.

### Music

The included `assets/music/birthday.mp3` is a gentle music-box arrangement generated for this project. To use your own song, replace that file or update the `src` on the `<audio id="birthdayAudio">` element in `index.html`.

If the MP3 is unavailable, pressing the music button falls back to a Web Audio version of "Happy Birthday". Music never autoplays; it starts only after a click.

### Text

- All letter text lives in the `<article class="love-letter">` block in `index.html`.
- Hero, cake, gallery, and finale copy are also in `index.html`.
- Colors, fonts, spacing, and animations are defined with CSS custom properties at the top of `style.css`.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. Open the repository settings and go to **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and the `/ (root)` folder, then save.
5. GitHub will publish the site at `https://<username>.github.io/<repository>/`.

All paths are relative, so the site works from a repository subpath.

## Notes

- The melody is the traditional public-domain "Happy Birthday" tune, synthesized in the browser or pre-rendered as the included MP3.
- Google Fonts (Quicksand and Great Vibes) load from the network. The site still works with fallback fonts if they are unavailable.
- Respects `prefers-reduced-motion` by reducing or removing continuous animation.
