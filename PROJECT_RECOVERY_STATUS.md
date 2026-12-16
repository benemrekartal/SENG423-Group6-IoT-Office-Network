# PROJECT_RECOVERY_STATUS — SENG423 Group 6

Recovered: 2026-12-10 04:55. The same Claude session has worked on this project continuously since 2026-12-09; the evidence is in the files below.

## Authoritative files (latest verified state)
| What | File |
|---|---|
| Final network (tested) | `01_PacketTracer/G6_final_segmented.pkt` (saved 2026-12-09 21:03, script module removed) |
| Flat baseline (tested) | `01_PacketTracer/G6_baseline_flat.pkt` (saved 2026-12-09 18:41; still contains the build script module) |
| Version snapshots | `01_PacketTracer/versions/` — P0 spike, v1, v4, v6, v8, v9 |
| Test results (measured) | `06_Testing/Test_Plan_and_Results.xlsx` (+ JSON export `06_Testing/pt_results.json`) |
| Evidence | `07_Screenshots/` (57 files), `06_Testing/show_outputs/` (162 files) |
| Configs (source of truth) | `02_Configs/final/`, `02_Configs/baseline/`, generated from `tools/spec.js` |
| Report | `08_Report/G6_SENG423_Project_Report.{pdf,docx,md}`, source `tools/docs_src/Report.md` (§6 filled 2026-12-09) |
| Presentation | `09_Presentation/G6_SENG423_Presentation.{pptx,pdf}`, source `tools/gen_pptx.js` (slides 11–14 updated 2026-12-09) |
| P0 feasibility findings | `01_PacketTracer/P0_Feasibility_Log.md` |
| QA | `QA_Consistency_Report.md` |

## Complete (verified by observation in Packet Tracer 9.0.1)
- Both networks built: 21 devices, 7 VLANs + 999, router-on-a-stick, DHCP, DNS, HTTP, guest/IoT Wi-Fi (WPA2), SSH, 5 extended ACLs + VTY ACL, 3 IoT scenarios (6 rules on SRV-IOT).
- ACLs applied one at a time, with a 12-path regression after each (`show_outputs/ACLSTEP_*`).
- Final tests 34/34 PASS: C 14/14, S 14/14, I 6/6. Baseline: 0/13 attack flows isolated.
- Delay P1–P5 measured in both networks (Simulation mode + 100-ping RTT).
- Saved PDU scenarios SCN-REACH (7/7 Successful) and SCN-ISOLATE (10/10 Failed, as designed).
- Both .pkt files re-opened successfully (21 devices each); SCN-REACH replayed 7/7.
- Workbook, report §6/§7/§8, slides 11–14, QA report, MANIFEST and ZIP updated from measured data.

## Partially complete
- Removing the embedded build script module: done in the final .pkt. The baseline .pkt is open in PT, waiting at the "script access" prompt, which needs the user's click.
- Some documents still describe results as "pending": the test procedures, the presenter scripts (P3), the Q&A prep, the demo guide and the READMEs (listed in QA §7).

## From the 2026-12-10 request — DONE 05:10 (see REMAINING_TASKS.md)
- Genuine screenshots in the English deck (topology etc.).
- Turkish speaking scripts (PDF+DOCX), Turkish study guide (PDF+DOCX), Turkish live demo guide (PDF).
- FINAL_DELIVERY folder and final ZIP; FINAL_QA_REPORT.

## Broken / known issues
- None in the network. Notes:
  - `ACL_IOT_IN` line 20 permits all IP to SRV-IOT; the observed protocol is TCP 31000.
  - The room temperature environment drifts; values are not part of any result.
- DO NOT run `tools/build_all.sh` or `tools/gen_tables.js`: they would reset the workbook to PENDING.

## Next action (updated 05:10)
Nothing required remains; see REMAINING_TASKS.md for optional items.
