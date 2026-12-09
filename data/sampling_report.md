# Corpus Sampling Report

- Corpus: official Chinese-English SCIO white papers, 2022-2026
- Retrieval date: 2026-12-03
- Selected entries: 500
- Random seed: 20261203
- Selection unit: sentence pair
- Alignment: section matching, positional shortlist, and translation-similarity verification

## Selection by document

| Document | Eligible sentence pairs | Selected |
|---|---:|---:|
| 2022.4 | 220 | 59 |
| 2022.8 | 228 | 59 |
| 2023.9 | 373 | 59 |
| 2023.10 | 327 | 59 |
| 2024.1 | 173 | 59 |
| 2024.11 | 267 | 58 |
| 2025.4 | 18 | 18 |
| 2025.9 | 13 | 13 |
| 2026.2 | 301 | 58 |
| 2026.6 | 352 | 58 |

## Selection by year

| Year | Selected entries |
|---|---:|
| 2022 | 118 |
| 2023 | 118 |
| 2024 | 117 |
| 2025 | 31 |
| 2026 | 116 |

## Alignment quality

The median translation-similarity score is 0.3579.
The minimum score is 0.1368. Lower-scoring pairs require manual
verification before publication.

## Limitations

The supplied 2025 files contain only the preface portions. All eligible pairs from
those excerpts were retained, producing 31
entries for 2025. The remaining places were distributed across the eight complete
documents to keep the total at 500. The 2025 results therefore describe the
available excerpts, not the complete white papers.

Automated sentence alignment is provisional. The separate 50-entry audit file
contains 10 random entries per year. All 50 entries were checked by the student
against the official sources on 2026-12-09 and marked `human_checked = yes`.

## Category annotation

All 500 entries have a codebook category. The 50 manually reviewed entries used
the reviewed category where available. The remaining 450 entries were assigned
through an AI-assisted rule pass and are marked `category_method =
ai_assisted_rule`.

| Category | Entries | Share |
|---|---:|---:|
| Literal translation | 382 | 76.4% |
| Omission | 108 | 21.6% |
| Free translation | 10 | 2.0% |
| Cultural substitution | 0 | 0.0% |

Fifteen entries have an alignment score below 0.25. Ten of these are among the
human-reviewed audit entries; five non-audited entries remain listed in
`low_confidence_review.csv`. The omission count is especially sensitive to the
length-compression rule and should be interpreted as provisional for the 450
AI-assisted entries.
