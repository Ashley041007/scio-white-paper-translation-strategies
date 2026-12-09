# SCIO White-Paper Translation Strategies

Static website for a bilingual corpus explorer and learning report covering official Chinese-English SCIO white papers from 2022 to 2026.

## Local preview

You can open `index.html` directly in a browser. The corpus is embedded in
`data/corpus-data.js`, so the page does not depend on a local web server.

Open `review.html` directly to complete the 50-entry human-review checklist.
Progress is saved in the browser, and the completed review can be exported as
CSV or JSON.

For a server-based preview, run this from the `site` directory:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000/`.

## GitHub Pages

1. Create a public GitHub repository.
2. Upload all files from this `site` directory.
3. Ensure `index.html` is at the repository root.
4. Open **Settings > Pages**.
5. Select the `main` branch and the root folder.
6. Submit the public repository URL and the GitHub Pages URL.

## Data status

`data/corpus.json` contains 500 categorised entries. Fifty entries were manually
checked against official sources and the remaining 450 have AI-assisted labels.
Users should still review flagged low-confidence alignments when revising the site.
