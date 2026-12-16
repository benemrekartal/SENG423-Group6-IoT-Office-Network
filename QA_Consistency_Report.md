# QA and Consistency Report — Group 6

Date: 2026-12-09. Scope: every file in this folder except `tools/node_modules`.

## 1. Single source of truth

All configurations, tables, diagrams, report tables, slide numbers and test lists are generated from `tools/spec.js`. Re-running `tools/build_all.sh` regenerates them, so they cannot drift apart.

> **Warning (added after the Packet Tracer runs):** do **not** run `tools/build_all.sh` or `tools/gen_tables.js` now. `gen_tables.js` rewrites `06_Testing/Test_Plan_and_Results.xlsx` with PENDING values and would erase the measured results. Rebuild single documents only, for example `node tools/build_docs.js Report`. The report's result tables read the measured values from `06_Testing/pt_results.json`, which is exported from the workbook.

## 2. Consistency checks

| Check | Method | Result |
|---|---|---|
| 21 mandatory devices everywhere | Inventory sheet rows; report/spec tables; slide 1 and 14 | 21 in all |
| 34 tests (14 C, 14 S, 6 I) | Test workbook rows vs spec; report §6; slides 3, 10, 14 | 34 in all |
| Outdated references removed (R-ISP, 203.0.113.x, PRN-ADM, SP-GUEST, PC-FIN-02, ACL_VTY_IT, static routes) | Recursive text search of all text deliverables | None found. IOT-HEAT-01 / IOT-SPRINK-01 appear only in the clearly labelled *optional* extension table |
| Internet addressing | R-EDGE G0/1 198.51.100.1, SRV-INTERNET 198.51.100.10, DNS record | Consistent in configs, spec, report, slides |
| IT-admin identity | 192.168.30.10 in ACLs, VTY ACL 10, end-device settings, slides | Consistent |
| VLAN/IP plan | Configs vs xlsx vs report vs slide 6 | Same generator data |
| Cabling | Cabling sheet, GUI guide, physical diagram, switch configs | Same LINKS data |
| Presentation timing | Slide notes and scripts | P1 5:00 · P2 5:00 · P3 5:00 = 15:00 |
| Script length | Word count of spoken text | 726 / 676 / 654 words (≈5 min each at 130–145 wpm) |

## 3. ACL logic verification (completed, analysis only)

`tools/acl_check.js` evaluates every request and reply against the R-EDGE ACLs with IOS semantics (first match, implicit deny, `established`, VTY access-class):

- policy matrix: 99/99 cells match the intended policy;
- 26/26 modelled tests match their expected outcome;
- DHCP passes on every ACL-protected client VLAN; no shadowed ACL lines;
- mutation tests (removing `ACL_INTERNET_IN`, the IT echo-reply line, the guest DHCP line) are all detected.

Design correction made as a result: `ACL_INTERNET_IN` added (no NAT → inbound sessions had to be blocked); test S-13 added.

## 4. File quality checks

| Check | Result |
|---|---|
| Every file exists and is non-empty | Verified — see `MANIFEST.txt` (sizes) |
| PPTX schema/relationship validation (pptx skill `validate.py`) | PASSED |
| Slides rendered to images and inspected one by one | 14/14 — no text overflow, no overlapping elements, all diagrams legible. After the results update, slides 11–14 were re-rendered and re-inspected; the deck opens with python-pptx (14 slides) |
| Report PDF | 25 pages after the §6 update (2026-12-09 21:00), renders correctly; §6 pages inspected as images. DOCX rebuilt by the same command |
| Excel workbooks | Open without error (openpyxl); 6 + 4 sheets; metric formulas use COUNTIFS on the PASS/FAIL column |
| Diagrams | 4 SVG + 4 PNG, visually reviewed for overlapping labels |

## 5. Packet Tracer results (added 2026-12-09)

| Item | Result | Evidence |
|---|---|---|
| `.pkt` files | `G6_baseline_flat.pkt` and `G6_final_segmented.pkt` saved by Packet Tracer 9.0.1, closed and **re-opened successfully** (21 devices each). SCN-REACH replays 7/7 *Successful* in the re-opened final file | `06_Testing/show_outputs/REOPEN_verification.txt`, `07_Screenshots/REOPEN_*.png` |
| Version snapshots | v1, v4, v6, v8, v9 in `01_PacketTracer/versions/`, plus the P0 spike | files |
| Final tests | 34/34 PASS (C 14/14, S 14/14, I 6/6) | workbook *Final Design Tests* |
| Baseline isolation | 0/13 isolated | workbook *Baseline Isolation Tests* |
| Delay | One-way simulated time per path, in ms (baseline → final). The difference equals the extra router hops | workbook *Delay & RTT*, `Q-P*-*.png` |
| | P1: 2 → 2; P2: 2 → 6; P3: 4 → 6; P4: 3 → 5; P5: 5 → 5 | |
| Saved PDU scenarios | SCN-REACH 7/7 Successful; SCN-ISOLATE 10/10 Failed (as designed) | `SCN-REACH.png`, `SCN-ISOLATE.png`, `SCN-ISOLATE_b.png` |
| Consistency | Report §6, the abstract, §5.3, §7–§8 and slides 11–14 quote the same numbers as the workbook | report and deck rebuilt |

**Deviations from the planned procedure (also stated in the workbook notes and report §6.3):**

- The build was driven by Packet Tracer's own scripting interface (a script module) plus scripted GUI clicks, not by hand.
  - As a consequence, both `.pkt` files contain that script module.
  - Packet Tracer therefore asks for *script access* when either file is opened; answer Yes.
  - Recommended before submission: remove the script module (Extensions → Scripting) and re-save both files.
- `versions/G6_v1_physical.pkt` contains fresh IOS devices, but the end devices still carry their baseline addressing.
- I-02/I-03 were triggered by raising the room's temperature and smoke through the scripting interface, not through the *Environment* window.
- I-04 was run with rule S1_LIGHT_OFF disabled during the test, because that rule overrides a manual "On" while there is no motion. The rule was re-enabled afterwards.
- Restoring `ACL_IOT_IN` in I-06 overwrote `show_outputs/FINAL_R-EDGE_apply_ACL_IOT_IN.txt`. The I-06 restore output is kept as `FINAL_I-06_3_restore_ACL_IOT_IN.txt`.
- Static-PC DNS changes needed a GUI commit, and the final console requires `login local`. Both are recorded in `P0_Feasibility_Log.md`.
- On 2026-12-09 ~20:30 a mistaken full run of `build_docs.js` rebuilt all twelve documents. Every file except the report was restored byte-for-byte from the previous ZIP. Ten of the twelve had identical content anyway.

## 6. Honesty checks

| Check | Result |
|---|---|
| Success claims in report and deck | Present only where backed by a recorded Packet Tracer run (report §6–§8, slides 11–14) |
| Result fields | Workbook, report §6 and slides 11–12 filled from observed runs only; 0 PENDING rows left in the workbook |
| Static analysis labelled as analysis, not simulation | Yes — report §5.4, slide 11, script P3 |
| Hop counts vs. measured time | Design hop counts are labelled as design. Simulated times come from the Event List (report §6.5, slide 12) |
| References | 14 entries; each was checked against its publisher's record during preparation. No invented citations |
| `.pkt` files, screenshots, `show` outputs | Present: 2 main `.pkt` + 6 snapshots, screenshots in `07_Screenshots/`, CLI captures in `06_Testing/show_outputs/` |

## 7. Known open items / risks (updated 2026-12-10)

1. **Embedded script module: resolved.** Removed from `G6_final_segmented.pkt` (2026-12-09 21:03) and `G6_baseline_flat.pkt` (2026-12-10 05:10). Both re-open with no prompt; SCN-REACH replays 7/7.
2. **Stale documents: resolved 2026-12-10.** These were updated to the measured results and rebuilt individually:
   - the English presenter scripts P1 and P3, the instructor Q&A and the demo guide;
   - the test procedures (§9 now uses the measured summary) and the ACL document §6;
   - `README.md`, `07_Screenshots/README.md`, `06_Testing/show_outputs/README.md`.

   `01_PacketTracer/README_PENDING_PacketTracer.*` was replaced by `README_PacketTracer.*`; the old copy is in `01_PacketTracer/_superseded/`.
3. `ACL_IOT_IN` line 20 still permits all IP to SRV-IOT. The observed protocol is TCP 31000, so the line could be tightened.
4. LibreOffice was used for rendering checks; a final look in Microsoft PowerPoint/Word on a lab PC is recommended.
5. Excel metric cells are formulas; they were not recalculated in Excel by us (LibreOffice/openpyxl only).
6. The Environment-window GUI method for temperature/smoke was not rehearsed (the tests used the scripted equivalent); the Turkish demo guide says so and gives screenshot fallbacks.
