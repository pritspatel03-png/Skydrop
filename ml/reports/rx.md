# Prescription OCR on 150 synthetic images

RapidOCR with PP-OCR and strength-constrained RapidFuzz matching.
Score by line number, salt and strength. Missing lines count as errors.
The baseline requires a literal medicine name and strength in OCR text.

| Style | Lines | Match | Exact baseline |
| --- | ---: | ---: | ---: |
| Handwritten | 129 | 72.9% | 12.4% |
| Printed | 331 | 97.6% | 7.6% |

Slowest OCR was 4.63 s. Every result requires pharmacist review.
