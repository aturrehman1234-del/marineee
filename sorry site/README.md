# MARINE — Long Distance Love (Localhost + GitHub)

A single-page love site (HTML, CSS, JavaScript). No build step.

## Folder contents (everything you need)

```
sorry site/
├── index.html
├── README.md
├── start-localhost.bat      # Windows: double-click to start a local server
├── serve.ps1                # PowerShell: .\serve.ps1
├── assets/
│   ├── memory.jpeg
│   └── dc-the-rose-bgm.mp3  # Background music (loops)
├── css/
│   └── styles.css
└── js/
    ├── characters.js        # Optional/legacy (not required by current page)
    └── script.js
```

## Run on localhost (recommended)

### Windows (easy)
1. Double-click `start-localhost.bat`
2. Open **http://localhost:8000** in your browser

### PowerShell
```powershell
cd "C:\Users\REHMIN\OneDrive\Desktop\sorry site"
.\serve.ps1
```
Open **http://localhost:8000**.

### Manual (Python)
```bash
python -m http.server 8000
```
Open **http://localhost:8000**.  
If `python` is not found, install Python 3, or use Node: `npx serve -l 8000`.

> Opening `index.html` directly via `file://` can break some features in some browsers; use localhost.

## Push to GitHub

From this folder:

```bash
git init
git add .
git commit -m "MARINE long-distance site"
git branch -M main
git remote add origin https://github.com/<YOU>/<REPO>.git
git push -u origin main
```

If the repo already has history: `git pull --rebase origin main` then push again.

## Notes
- Music file: `assets/dc-the-rose-bgm.mp3`. Replace it (keep the same name) or change the `<source>` in `index.html`.
- Browsers may block autoplay until you interact; the page tries to start music and also has a Music toggle.