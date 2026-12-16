#!/bin/sh
# Rebuilds FINAL_DELIVERY/ from the authoritative project files and zips it. Safe to re-run.
set -e
cd "$(dirname "$0")/.."
F=FINAL_DELIVERY; rm -rf "$F"; mkdir -p "$F"/A_Network_Project "$F"/B_Experimental_Evidence "$F"/C_Report "$F"/D_Presentation "$F"/E_Turkish_Materials "$F"/F_Supporting
cp 01_PacketTracer/G6_final_segmented.pkt 01_PacketTracer/G6_baseline_flat.pkt 01_PacketTracer/README_PacketTracer.pdf "$F"/A_Network_Project/
cp -R 02_Configs/final "$F"/A_Network_Project/configs_final; cp -R 02_Configs/baseline "$F"/A_Network_Project/configs_baseline
mkdir "$F"/A_Network_Project/diagrams; cp 03_Diagrams/*.png "$F"/A_Network_Project/diagrams/; cp 04_Addressing/VLAN_IP_Plan.xlsx "$F"/A_Network_Project/
cp 06_Testing/Test_Plan_and_Results.xlsx 06_Testing/pt_results.json 06_Testing/G6_Test_Procedures.pdf "$F"/B_Experimental_Evidence/
mkdir "$F"/B_Experimental_Evidence/screenshots; cp 07_Screenshots/*.png 07_Screenshots/README.md "$F"/B_Experimental_Evidence/screenshots/
cp -R 06_Testing/show_outputs "$F"/B_Experimental_Evidence/show_outputs; cp 05_Security/G6_ACL_Design_and_Validation.pdf "$F"/B_Experimental_Evidence/
cp 08_Report/G6_SENG423_Project_Report.pdf 08_Report/G6_SENG423_Project_Report.docx "$F"/C_Report/
cp 09_Presentation/G6_SENG423_Presentation.pptx 09_Presentation/G6_SENG423_Presentation.pdf "$F"/D_Presentation/
cp 12_Turkish/*.pdf 12_Turkish/*.docx "$F"/E_Turkish_Materials/
cp 10_Scripts/*.pdf 10_Scripts/*.docx 11_Demo/G6_Setup_and_Demonstration_Guide.pdf FINAL_QA_REPORT.md QA_Consistency_Report.md "$F"/F_Supporting/
cat > "$F"/README.md <<'R'
# SENG423 Group 6 — Final delivery

**Project:** Office Network Design Using Cisco Packet Tracer
**Students:** 22050911039 · 22050911032 · 22050951007

| Folder | Content |
|---|---|
| A_Network_Project | `G6_final_segmented.pkt` (open this for the demo), `G6_baseline_flat.pkt`, IOS configs (final and baseline), diagrams, VLAN/IP plan. Requires Cisco Packet Tracer 9.0.1 |
| B_Experimental_Evidence | Test workbook (34/34 PASS), results JSON, test procedures, screenshots by test ID, CLI captures, ACL design and validation |
| C_Report | Project report (PDF and editable DOCX) |
| D_Presentation | 14-slide English deck (PPTX and PDF) |
| E_Turkish_Materials | Turkish speaking scripts for 3 presenters (PDF+DOCX), technical study guide with 55 instructor questions (PDF+DOCX), live Packet Tracer demo guide (PDF) |
| F_Supporting | English presenter scripts, instructor Q&A, English demo guide, final QA report (verification summary), consistency report |

**Key results** (Packet Tracer 9.0.1):
- Final design: 14/14 connectivity, 14/14 security and 6/6 IoT tests passed.
- Flat baseline: 0/13 attack flows isolated.
- Simulated delay: about +1 ms per extra router hop (P2 2 → 6 ms), with 0 % ping loss.

Every result comes from an observed run; deviations are listed in `F_Supporting/FINAL_QA_REPORT.md`. Test credentials (simulation only): `netadmin` / `G6admin`, enable `G6enable`, IoT dashboard `iotadmin` / `G6iot2026`.
R
( cd "$F" && find . -type f ! -name MANIFEST.txt ! -name .DS_Store | LC_ALL=C sort | while read f; do printf "%9d  %s\n" $(stat -f %z "$f") "${f#./}"; done > MANIFEST.txt )
cd ..; rm -f G6_SENG423_Group6_FINAL_DELIVERY.zip
zip -r -q -X G6_SENG423_Group6_FINAL_DELIVERY.zip "G6_Office_Network_IoT/$F" -x "*.DS_Store"
unzip -tq G6_SENG423_Group6_FINAL_DELIVERY.zip && ls -la G6_SENG423_Group6_FINAL_DELIVERY.zip
