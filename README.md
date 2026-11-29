# Placeholder

An immersion-learning player for Japanese: watch with subtitles, click words, build a word bank, review flashcards and kanji, and practise speaking. It is a plain static site (HTML, CSS and JavaScript). There is no build step and no server code.

The name is a placeholder. Change it in one place: `js/config.js`.

## Run it locally

```bash
npm run dev        # serves the folder at http://localhost:3000
```

Any static server works (`python3 -m http.server`, VS Code Live Server, etc.). Opening `index.html` directly also works, but use a server when you can: the file picker used by the Library behaves best over `http://localhost` or `https`.

## Deploy to Vercel

1. Create a GitHub repository and push this folder (see below).
2. In Vercel choose **Add New > Project** and import the repository.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Deploy.

Every push to the main branch redeploys automatically. Other branches get their own preview URLs.

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Before you commit changes, run `npm run check`. It confirms every script parses.

## Project layout

| Path | What it holds |
| --- | --- |
| `index.html` | Page shell. Loads the scripts below in order. |
| `css/styles.css` | All styling (dark and light themes). |
| `js/config.js` | **App name** and storage names. |
| `js/core.js` | Shared state, subtitle parsing, song and intro detection, line alignment. |
| `js/grammar.js` | Verb form detection and conjugation helper. |
| `js/popup.js` | Word and kanji popup, dictionary lookup. |
| `js/watch.js` | Player, blind mode, loop, intro skip, episode playback. |
| `js/library.js` | Shows, season folders and episodes. |
| `js/align.js` | Align tab: review how Japanese and English lines are paired. |
| `js/words.js`, `kanji.js`, `cards.js`, `bank.js`, `speak.js` | The other tabs, one file each. |
| `js/shell.js` | Tabs, module on/off switches, start-up. |
| `vercel.json` | Security headers and caching. |

Scripts are plain `<script>` tags sharing one global scope, so **load order in `index.html` matters**. To add a feature, create `js/yourmodule.js` with an object that has `id`, `name`, `mount(el)` and optionally `refresh()` and `show()`, register it with `Core.reg(...)` in `js/shell.js`, and add its `<script>` tag before `shell.js`.

## Good to know

- **Where data lives.** Progress, words and settings are stored in the visitor's own browser (localStorage and IndexedDB). Nothing is uploaded. Use Export and Import to move progress between browsers. Clearing site data erases it.
- **Videos stay on the visitor's computer.** The Library saves links to files, not copies, through the File System Access API (Chrome and Edge only). If a file moves, remove the episode and add it again.
- **Video formats.** Browsers play MP4 and WebM reliably. MKV only works when its audio and video codecs are supported (Chrome and Edge sometimes). Firefox cannot play MKV.
- **Network use.** Only the optional word lookup (Jotoba) and the Jisho links go online. Speech recognition uses the browser's own service, so it needs Chrome or Edge and an internet connection.
- **Do not commit media.** `.gitignore` already excludes videos and subtitle files.
