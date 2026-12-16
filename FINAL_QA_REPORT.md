# FINAL_QA_REPORT — SENG423 Group 6 (2026-12-10)

## Acceptance criteria
| Criterion | Status | Evidence |
|---|---|---|
| Both .pkt files open in PT 9.0.1 with the intended 21 devices | **Met** | `06_Testing/show_outputs/REOPEN_verification.txt`, `07_Screenshots/REOPEN_*.png` |
| Configurations preserved in the saved files | **Met** | SCN-REACH 7/7 replayed after re-open; `FINAL_*_show_*` captures |
| Tests executed in Packet Tracer and recorded | **Met**: 34/34 PASS (C 14/14, S 14/14, I 6/6); baseline 0/13 isolated | `06_Testing/Test_Plan_and_Results.xlsx` |
| Delay paths measured (5) | **Met** in both files | workbook *Delay & RTT*, `Q-P*.png`, `*_ping100.txt` |
| Saved demo scenarios | **Met**: SCN-REACH 7/7 Successful, SCN-ISOLATE 10/10 Failed | `SCN-*.png` |
| Report, deck and scripts match the measured results | **Met** | consistency check below |
| Turkish scripts, study guide, demo guide | **Delivered** | `12_Turkish/` |
| Embedded build script removed from both .pkt | **Met** (final 2026-12-09 21:03, baseline 2026-12-10 05:10). Both re-open with no prompt. Final: SCN-REACH 7/7 (2 PDUs re-fired after ARP warm-up). Baseline: first saved PDU Successful | `07_Screenshots/REOPEN2_*.png`, `REOPEN_verification.txt` |

## Consistency check (automated text search in the built PDFs)
| Document | Pages | Key facts found | "PENDING" |
|---|---|---|---|
| Report | 25 | all 34 tests, 13/13, 0/13 | 0 |
| Presentation | 14 slides | 34/34, 13/13, 0/13, P2 2 → 6 ms chart | 0 |
| Turkish scripts | 10 | 34/34, 13/13, 0/13, 2 → 6 ms | 0 |
| Turkish study guide | 23 | 34/34, 13/13, 0/13, 2 → 6 ms; 55 questions | 0 |
| Turkish demo guide | 9 | scenario counts, P2 0.006 s | 0 |
| EN P3 script, EN Q&A, test procedures | 3 / 3 / 7 | measured values | 0 |

Checked as well:
- The same device count (21), VLANs (10/20/30/40/50/60/99 + 999), addresses, ACL lines (generated from `tools/spec.js`) and IoT rules appear in every document.
- Turkish characters render and the Turkish PDFs embed Arial.
- The DOCX files open (valid zip/XML) and the deck opens with python-pptx.
- No empty files.

## Deviations (also in report §6.3 and `QA_Consistency_Report.md` §5)
- The build was scripted through PT's script module and GUI automation, not by hand.
- I-02 and I-03 were triggered by scripted environment changes.
- I-04 was run with rule S1_LIGHT_OFF temporarily disabled.
- SCN-REACH needed a second fire for 2 PDUs after re-open, because of ARP warm-up.
- `FINAL_R-EDGE_apply_ACL_IOT_IN.txt` was overwritten by the I-06 restore.

## Not done / limits
- The Environment-window GUI trigger was not rehearsed.
- Excel formulas were not recalculated in Excel.
- The deck was not checked in Microsoft PowerPoint (LibreOffice render only).
