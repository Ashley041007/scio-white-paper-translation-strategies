# SCIO White-Paper Translation Strategies

Final static website for the 2026R1 Translation Technology in the Age of AI
individual project.

## Project scope

- Official Chinese-English SCIO white papers, 2022-2026
- 500 sentence pairs from ten source documents
- Four-category codebook: literal translation, free translation, cultural
  substitution and omission
- Fifty manually verified entries, ten per year
- The 2025 sources contain only the downloaded preface portions; this limitation
  is disclosed in the Learning Report

## Website features

- Keyword search
- Filters for category, year, source document and human-checked status
- Linked Sankey, treemap and heatmap visualizations
- Bilingual KWIC viewer with adjustable context
- Sortable data grid and filtered CSV export
- Search and filter state stored in the URL
- English and Traditional Chinese interface
- Learning Report, Codebook and AI Use Declaration

## GitHub Pages

Upload the complete contents of this folder to the root of a public GitHub
repository. Keep `index.html` at the repository root. In repository settings,
publish from the `main` branch and `/ (root)` folder.

## Data files

- `data/corpus.json` and `data/corpus-data.js`: website corpus
- `data/corpus_500.csv`: spreadsheet-compatible corpus
- `data/audit_50_completed.csv`: completed 50-entry human audit
- `data/documents_manifest.csv`: source-document manifest
- `data/sampling_report.md`: sampling and quality-control report
- `data/low_confidence_review.csv`: remaining non-audited alignments below the
  confidence threshold

Prepared by 车晓宇.
