# S. Ramesh — Academic Profile (GitHub Pages)

A static, no-build academic profile site. **All content lives in one file: `data/profile.js`.** The HTML never needs editing.

## Edit on github.com (easiest)
1. Open `data/profile.js` in this repo and click the **pencil icon** (Edit this file).
2. Change text between quotes. To add an FDP, copy one block inside `"fdps": [ ... ]`, paste it after a comma, and change the values. `"year"` must look like `"2026–2027"` (July–June academic year); `"type"` is e.g. `FDP`, `ATAL FDP`, `NPTEL`, `Workshop`, `Conference`, `Certification`, `Internship`.
3. Click **Commit changes**. The site updates in about a minute.

## Edit locally
```
git clone <this repo>
# open index.html in a browser (no server needed), edit data/profile.js, refresh
git commit -am "Update profile" && git push
```

## What to fill in
- **Photo:** upload a square/portrait photo as `assets/photo.jpg` (initials show until then).
- **Email / phone:** set `contact.email` / `contact.phone` (hidden when empty).
- **Publications:** add `{ "title":"", "authors":"", "venue":"", "year":"", "link":"" }` objects to `publications.items`; the section appears automatically.
- **Education / experience / certifications / achievements:** add or edit entries in `education`, `experience`, `certifications`, `achievements`.
- **Hero typing text:** edit `person.typing`.
- NPTEL scores: add `"score": "75"` to an NPTEL entry in `fdps`.
- Any section with no entries is hidden automatically.

Files: `index.html` (layout), `style.css` (look; colours at the top), `script.js` (renders from the data), `data/profile.js` (your content).

The site is interactive (typing hero, scroll reveals, animated counters, timelines, search + filters, dark mode) and needs no build step.
