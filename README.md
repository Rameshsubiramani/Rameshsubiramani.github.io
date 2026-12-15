# Ramesh Subramaniam — Academic Profile (GitHub Pages)

Static academic profile site (HTML, CSS and JavaScript; no build step). **Live:** https://rameshsubiramani.github.io/

The content is stored in **`data/profile.json`** and edited through the in-browser admin page at **`/admin/`** (phone or computer). You never need to touch code.

Your editor page: https://rameshsubiramani.github.io/admin/  (not linked from the site; only you need it)

Everything on the site (text, photo, certificate images, colours, section order) is stored in one file, `data/profile.json`. The editor page changes that file for you and saves it to GitHub. The site updates about 1 minute after you press **Save**.

## One-time: create your GitHub token (about 2 minutes)
A token is a long password that lets the editor page save changes to *this one repository only*.

1. Sign in to GitHub, then open **https://github.com/settings/personal-access-tokens/new**
   (Path: your profile picture → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**).
2. **Token name:** `Profile admin`.
3. **Expiration:** choose a date (for example **90 days**). When it expires, just create a new one.
4. **Repository access:** choose **Only select repositories**, then pick **Rameshsubiramani/Rameshsubiramani.github.io**. Nothing else.
5. **Permissions → Repository permissions → Contents:** set to **Read and write**. Leave every other permission as "No access".
6. Click **Generate token**. Copy the token (it starts with `github_pat_`). GitHub shows it only once.

Never share this token, never paste it in chat, and never put it in any file.

## Every time you want to edit
1. Open **https://rameshsubiramani.github.io/admin/** (works on phone and computer).
2. In the **Connect to GitHub** box paste your token and press **Connect**.
   Tick **Remember on this device** only on your own phone/computer; this keeps the token in that browser. Press **Log out** at the top to remove it.
3. Choose a tab: **Profile, About, Education, Experience, FDPs, NPTEL, Certifications, Achievements, Mentoring, Publications, Contact, Settings**.
   * Tap an item to open it and change the text.
   * **＋ Add** creates a new item. **↑ ↓** move an item. **✕** deletes it (it asks first).
   * **Settings** has the site title, the three theme colours (and dark-mode background), light/dark default, the typing words in the hero, and a list to **re-order or hide whole sections**.
4. Watch the **Live preview** (on a phone tap **👁 Preview**, then **← Back to editing**). It shows your unsaved changes.
5. Press **💾 Save**. You will see "**Saved — live in ~1 minute**". Refresh the site after a minute.

## Photos and certificate images
In **Profile** (your photo) and **Achievements** (certificate image) press **⬆ Upload / change image**, choose a picture (on a phone you can take a new photo). The page shrinks it to at most 1000 px, saves it in `assets/uploads/` on GitHub and fills in the path for you. You must be connected (token) to upload. Then press **Save**.

## Certificates (view and download)

The **Certificates** section lists every certificate file by academic year and category, each with a preview, a **View** button and a **Download** button. The files live in `certificates/<academic year>/<category>/` (previews in `certificates/thumbs/`). To add one, open **/admin/ → Certificates → Add certificate**, fill in the title, year and category, then use **Upload PDF or image** and press **Save**. Uploaded files go to `certificates/uploads/`.

## Backup
Open the **Backup** tab:
* **⬇ Export JSON** downloads a backup file of everything.
* **⬆ Import JSON** loads a backup back into the editor (press Save to publish it).
* **↺ Discard changes & reload** throws away unsaved edits.
The **Advanced: raw JSON** tab lets an expert edit the whole file directly.

## If something goes wrong
* **"GitHub did not accept this token"** – the token is wrong or expired. Log out and make a new one.
* **"not allowed" / "no access"** – the token must have Repository access to `Rameshsubiramani.github.io` and **Contents: Read and write**.
* **"Conflict"** – the file was changed somewhere else after you opened the page. Choose **Load latest** (loses your edits) or **Overwrite with my version**.
* **"Network problem"** – check the internet and press Save again; nothing was lost.
* The site still looks old? Wait 1–2 minutes and refresh (GitHub Pages needs a moment).
* Unsaved changes are lost if you close the page. The status at the top shows "Unsaved changes" until you Save.


---

## For developers
* `index.html`, `style.css`, `script.js` – public site. `script.js` loads `data/profile.json` (falls back to `data/profile.js`) and renders it; the theme colours, section order/visibility, typing words and site title come from the `settings` block.
* `admin/` – admin page (`index.html`, `admin.css`, `admin.js`). It uses the GitHub REST Contents API (`PUT /repos/Rameshsubiramani/Rameshsubiramani.github.io/contents/data/profile.json`) with the token pasted by the user. The token is kept only in memory, or in `localStorage` if "Remember on this device" is ticked. It is never stored in the repository. The page has `<meta name="robots" content="noindex">` and is not linked from the public navigation (only a small "Edit" link in the footer).
* Live preview: the admin page posts the unsaved data to the site in an iframe (`/index.html?preview=1`) with `postMessage`.
* Uploaded images go to `assets/uploads/`. Existing images are in `assets/` and `assets/certs/`.
* Editing on github.com also works: open `data/profile.json` and use the pencil icon, then **Commit changes**.
* Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000/ and http://localhost:8000/admin/.
