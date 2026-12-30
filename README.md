# The Little Things

A small point-and-click adventure. No build step, no backend, no image files.

## Publish on GitHub Pages
1. Copy `index.html`, `css/`, `js/` and `assets/` into your repository (root, or a subfolder such as `game/`).
2. Settings → Pages → Deploy from a branch → pick your branch and `/ (root)`.
3. Open `https://<user>.github.io/<repo>/` (add `game/` if you used a subfolder).

All paths are relative, so it works under a repository subpath.

## Change things: `js/config.js`
Login, names (including the cat), puzzle answers, object positions, items, combinations, objectives and all story dialogue.
Short hint and narration lines are in `js/game.js`. Artwork is in `js/art.js` (room, characters, items) and `js/views.js` (close-ups).

## Change the login
Open the live site, open the browser console (F12), paste this with your new values, and put the result in `login.key`
in `js/config.js`:

```js
crypto.subtle.digest('SHA-256', new TextEncoder().encode('NEW-USERNAME' + '\n' + 'NEW-PASSWORD'))
  .then(b => console.log(Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('')))
```

## Notes
- The login is a playful gate only, NOT security. `js/config.js` holds a fingerprint instead of the words, but anyone
  can skip the gate with browser tools, or guess a short password, and all story text is readable in the files.
- Progress is saved in the browser (localStorage). The ↺ button restarts.

## Answers (spoilers)
1. Album: drawer (piece A) · read the four keepsakes (cup sleeve on the desk, polaroid at Itsy's spot, card on the window sill,
   heart note in the album), then pull the books: cup, cat, moon, heart (B) · wardrobe tin, code 2106 (C) · crooked frame (D).
   Drag one piece onto another, rebuild the picture, drag it onto the empty album page.
2. Coffee: handle behind the window curtain · beans in the 3-button coat · mug and water from the bedside table.
   Brew, then oat milk, 1 sugar, cinnamon. Drag the cup onto her.
3. Itsy: torch from the drawer → dark space in the wardrobe · feather (window) + ribbon (bookshelf) →
   drag it onto her to play, drag the cat treats (desk) onto her to feed her, then tap her and drag her to your girlfriend.

The fonts in `assets/fonts/` are Patrick Hand and Cormorant Garamond (SIL Open Font License, included). Copy `assets/` too when publishing.
