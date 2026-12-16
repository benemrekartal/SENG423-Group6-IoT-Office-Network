# Office Network Design Using Cisco Packet Tracer

**Secure smart-office network design in Cisco Packet Tracer: VLAN segmentation, ACL security, IoT automation and network performance evaluation.**

| | |
|---|---|
| University | Ankara Yıldırım Beyazıt University, Department of Software Engineering |
| Course | SENG423 Internet of Things — course project (implementation track, catalog item O06) |
| Group | Group 6 |
| Members | 22050911039 (Presenter 1) · 22050911032 (Presenter 2) · 22050951007 (Presenter 3) |
| Tool | Cisco Packet Tracer 9.0.1 |
| Status (2026-12-16) | Both networks built, re-opened and tested in Packet Tracer; all 34 tests passed. See [Project status](#14-verified-results) |

---

## 1. Overview

A medium-sized office network is redesigned as a **segmented smart office**. It has:

- six functional segments plus a management VLAN;
- router-on-a-stick inter-VLAN routing;
- DHCP, DNS and intranet services;
- separate guest and IoT Wi-Fi;
- an IoT registration server that runs automation rules;
- five least-privilege extended ACLs.

The design is compared against a **flat-network baseline** that has the same 21 devices on one subnet with no VLANs or ACLs.

## 2. Problem definition

Flat office networks put staff PCs, visitor laptops and IoT devices into one broadcast domain. In a flat network, a single compromised sensor can reach finance systems and management interfaces. The project asks two questions:

- How can IoT devices provide useful automation while staying strictly isolated from sensitive systems?
- How can that isolation be demonstrated and measured in simulation?

## 3. Objectives

| ID | Objective | Target |
|---|---|---|
| O1 | Reachability of all legitimate flows | 100 % of connectivity tests succeed |
| O2 | Isolation of guest, IoT, management and Internet boundaries | 100 % of security tests blocked, no false allow/block |
| O3 | Working IoT automation across segments | 3 scenarios: sensing → connectivity → processing → actuation → visualization |
| O4 | Cost of segmentation | Simulated delay / hop count on 5 paths, segmented vs. flat |

## 4. Network architecture

![Physical topology](03_Diagrams/physical_topology.png)

The final topology as built in Packet Tracer: [`07_Screenshots/topology_final.png`](07_Screenshots/topology_final.png). More diagrams are in [`03_Diagrams/`](03_Diagrams): the logical VLAN design, the IoT data flow and the ACL matrix.

**21 devices:**

| Group | Devices |
|---|---|
| Infrastructure (6) | R-EDGE (ISR 2911, router-on-a-stick, DHCP, ACLs) · SW-CORE, SW-FL1, SW-FL2 (Catalyst 2960-24TT) · AP-GUEST, AP-IOT |
| Servers (3) | SRV-IOT 192.168.60.10 (IoT registration + rules) · SRV-DNS 192.168.60.11 (DNS + intranet) · SRV-INTERNET 198.51.100.10 (simulated Internet) |
| Users (6) | PC-ADM-01, PC-ADM-02, PC-FIN-01, PC-ENG-01, PC-IT-ADMIN (static 192.168.30.10), LT-GUEST-01 (wireless) |
| IoT (6) | Motion detector, light, temperature monitor, air conditioner, smoke detector, siren |

## 5. VLAN and IP addressing

| VLAN | Name | Subnet | Gateway | Addressing | Members |
|---|---|---|---|---|---|
| 10 | ADMIN | 192.168.10.0/24 | .1 (G0/0.10) | DHCP .21–.254 | PC-ADM-01, PC-ADM-02 |
| 20 | FINANCE-HR | 192.168.20.0/24 | .1 (G0/0.20) | DHCP | PC-FIN-01 |
| 30 | ENG-IT | 192.168.30.0/24 | .1 (G0/0.30) | DHCP; IT admin static .10 | PC-ENG-01, PC-IT-ADMIN |
| 40 | IOT | 192.168.40.0/24 | .1 (G0/0.40) | DHCP | 6 IoT devices |
| 50 | GUEST | 192.168.50.0/24 | .1 (G0/0.50) | DHCP | LT-GUEST-01 |
| 60 | SERVERS | 192.168.60.0/24 | .1 (G0/0.60) | Static | SRV-IOT .10, SRV-DNS .11 |
| 99 | MGMT | 192.168.99.0/24 | .1 (G0/0.99) | Static | Switch SVIs .11/.12/.13 |
| 999 | NATIVE-PARK | — | — | — | Trunk native VLAN, unused ports (shutdown) |
| — | Internet (sim.) | 198.51.100.0/24 | .1 (G0/1) | Static | SRV-INTERNET .10 |

The full plan is in [`04_Addressing/`](04_Addressing): `VLAN_IP_Plan.xlsx`, the device inventory, the cabling and the switchport plan.

## 6. Requirements

- **Cisco Packet Tracer 9.0.1** (free with a Cisco Networking Academy / Skills for All account). The `.pkt` files were saved by 9.0.1; older versions may not open them.
- Optional, only for regenerating documents: Node.js 18+ and Google Chrome (used for PDF rendering).

## 7. Technologies

Cisco IOS (ISR 2911, Catalyst 2960) · IEEE 802.1Q VLANs and trunking · router-on-a-stick · DHCP · DNS · HTTP · WPA2-PSK Wi-Fi · SSH v2 · named extended ACLs · the Packet Tracer IoT registration server and conditions · Packet Tracer Simulation mode. Documentation is generated with Node.js (`docx`, `pptxgenjs`, `exceljs`, `marked`).

## 8. Security and ACL strategy

The policy is least privilege. **Inbound** ACLs limit what risky segments may send. **Outbound** ACLs limit who may reach sensitive destinations. Each list ends in an explicit deny.

| ACL | Applied on | Purpose |
|---|---|---|
| `ACL_GUEST_IN` | G0/0.50 in | Guests: DHCP, gateway ping, DNS and Internet only; all of 192.168.0.0/16 denied |
| `ACL_IOT_IN` | G0/0.40 in | IoT devices: only SRV-IOT (observed protocol TCP 31000) plus echo replies to IT admin |
| `ACL_SERVERS_OUT` | G0/0.60 out | SRV-IOT reachable only from the IoT VLAN and PC-IT-ADMIN |
| `ACL_MGMT_OUT` | G0/0.99 out | Switch management reachable only from PC-IT-ADMIN |
| `ACL_INTERNET_IN` | G0/1 in | No sessions initiated from the Internet |
| VTY `access-class 10` | all devices | SSH only from 192.168.30.10 |

A static analyser ([`tools/acl_check.js`](tools/acl_check.js)) checked every request and reply against the configuration: 99/99 matrix cells matched. Details: [`05_Security/G6_ACL_Design_and_Validation.md`](05_Security/G6_ACL_Design_and_Validation.md).

## 9. IoT automation scenarios

All rules run on SRV-IOT, so every automation crosses R-EDGE and its ACLs (VLAN 40 → 60 → 40).

| Scenario | Sensor → Actuator | Rule |
|---|---|---|
| S1 Smart lighting | IOT-MOTION-01 → IOT-LIGHT-01 | Motion → light On; no motion → Off |
| S2 Climate control | IOT-TEMP-01 → IOT-AC-01 | > 26 °C → AC On; < 24 °C → Off |
| S3 Fire safety | IOT-SMOKE-01 → IOT-SIREN-01 | Smoke alarm → siren On; cleared → Off |

PC-IT-ADMIN monitors and controls the devices through the dashboard at `http://iot.office.local`.

## 10. Testing methodology

- **34 tests:** 14 connectivity (C-01…C-14), 14 security (S-01…S-14) and 6 IoT (I-01…I-06). The procedures are in [`06_Testing/G6_Test_Procedures.md`](06_Testing/G6_Test_Procedures.md).
- **Incremental ACL rollout:** the five ACLs were applied one at a time, with a 12-path regression after each one (`06_Testing/show_outputs/ACLSTEP_*`).
- **Baseline comparison:** the 13 attack flows were re-run on the flat network.
- **Delay:** paths P1–P5 were measured in Simulation mode (one-way and round-trip time) and with 100-ping RTT in both networks.
- **Evidence:** screenshots are named by test ID in [`07_Screenshots/`](07_Screenshots), and CLI captures are in [`06_Testing/show_outputs/`](06_Testing/show_outputs). All results are recorded in [`06_Testing/Test_Plan_and_Results.xlsx`](06_Testing/Test_Plan_and_Results.xlsx).

## 11. Verified results

All values below were observed in Packet Tracer 9.0.1 on 2026-12-09/10 and are backed by evidence files.

| Metric | Flat baseline | Final segmented |
|---|---|---|
| Connectivity (C-tests) | not re-run | **14/14** |
| Isolation of attack flows (S-01…S-13) | **0/13** isolated | **13/13** blocked |
| IoT functional tests (I-tests) | n/a | **6/6** |
| Simulated one-way delay P1 / P2 / P3 / P4 / P5 | 2 / 2 / 4 / 3 / 5 ms | 2 / 6 / 6 / 5 / 5 ms |
| Ping loss (100 pings per path) | 0 % | 0 % |

- Segmentation adds about **1 ms of simulated delay per extra router hop**. The worst case is P2: 2 → 6 ms, from the inter-VLAN hairpin.
- Wired ping RTT stayed at the simulator's noise level (0–3 ms).
- Packet Tracer's timing is a model, so these values support relative comparisons only.

**Documented deviations:**

- The I-02/I-03 temperature and smoke triggers were applied through Packet Tracer's scripting interface rather than the Environment window.
- I-04 was run with rule S1_LIGHT_OFF temporarily disabled.

Details are in [`QA_Consistency_Report.md`](QA_Consistency_Report.md) and [`FINAL_QA_REPORT.md`](FINAL_QA_REPORT.md).

## 12. Installation and usage

```bash
git clone https://github.com/benemrekartal/SENG423-Group6-IoT-Office-Network.git
cd SENG423-Group6-IoT-Office-Network
```

To view the results, open `08_Report/G6_SENG423_Project_Report.pdf`, `09_Presentation/G6_SENG423_Presentation.pptx` and `06_Testing/Test_Plan_and_Results.xlsx`.

Only if you need to regenerate a single document:

```bash
cd tools && npm ci && cd ..
node tools/build_docs.js Report      # rebuilds one document from tools/docs_src/Report.md
```

> ⚠️ **Do not run `tools/build_all.sh` or `tools/gen_tables.js`.** They reset the test workbook to PENDING and overwrite the measured results.

## 13. Opening the `.pkt` files

1. Install and start Cisco Packet Tracer 9.0.1, then sign in.
2. Choose **File → Open** and select `01_PacketTracer/G6_final_segmented.pkt`. Use this file for the demo. The flat baseline is `G6_baseline_flat.pkt`.
3. Wait about 30 s for the switches to converge (the link lights turn green).
4. In Simulation mode, the saved scenarios **SCN-REACH** (expected 7/7 Successful) and **SCN-ISOLATE** (expected 10/10 Failed, by design) can be replayed from the scenario list in the bottom-right corner.
5. Build snapshots are in `01_PacketTracer/versions/` (P0 spike, v1, v4, v6, v8, v9). The step-by-step guides are in `02_Configs/` and `11_Demo/`.

**Simulation test credentials.** These values exist only inside the Packet Tracer simulation and are documented for the demo. They are not real accounts.

| Use | Value |
|---|---|
| Device login (SSH) | `netadmin` / `G6admin` |
| Enable secret | `G6enable` |
| IoT dashboard | `iotadmin` / `G6iot2026` |
| Wi-Fi passphrases | `OFFICE-GUEST`: `Guest2026!` · `OFFICE-IOT`: `IoTsecure26` |

## 14. Repository structure

The numbered folders match the working project exactly. Generators, documents and cross-references use these paths, so do not rename them.

| Folder | Content (category) |
|---|---|
| `00_Spec/` | Final design specification (docs) |
| `01_PacketTracer/` | **`G6_final_segmented.pkt`, `G6_baseline_flat.pkt`**, `versions/` snapshots, P0 feasibility log (packet-tracer) |
| `02_Configs/` | `final/` and `baseline/` IOS configs, end-device settings, GUI construction and IoT guides (configs) |
| `03_Diagrams/` | Physical topology, logical VLAN design, IoT data flow, ACL matrix, as SVG and PNG (diagrams) |
| `04_Addressing/` | VLAN/IP plan, device inventory, cabling, switchport plan (configs) |
| `05_Security/` | ACL design and validation, static verification results (docs / testing) |
| `06_Testing/` | Test procedures, results workbook, `pt_results.json`, `show_outputs/` CLI captures (testing) |
| `07_Screenshots/` | Packet Tracer screenshots named by test ID (screenshots) |
| `08_Report/` | Academic report: PDF, DOCX, MD (docs) |
| `09_Presentation/` | 14-slide deck: PPTX, PDF (presentation) |
| `10_Scripts/` | English presenter scripts and instructor Q&A (scripts) |
| `11_Demo/` | Setup and demonstration guide (docs) |
| `12_Turkish/` | Turkish speaking scripts, study guide, live demo guide (scripts / docs) |
| `tools/` | `spec.js` (single source of truth) and the config, diagram, document and ACL-check generators (tools) |
| Root `*.md`, `MANIFEST.txt` | Progress log, QA reports, remaining tasks, file manifest |
| `sync_from_workspace.sh` | Copies updates from a local working copy (see CONTRIBUTING) |

## 15. Team collaboration

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: `main` is always the last verified state. Each member works on a feature branch and opens a pull request. Only one person edits a given `.pkt` file at a time.

## 16. Limitations and future improvements

- **Simulation only.** Packet Tracer delay is a model, so it supports relative comparisons only. Link saturation and real throughput were not measured.
- **Stateless ACLs.** Replies are matched by TCP flags and ICMP type. A stateful firewall or zone-based policy would be stronger.
- **No intra-VLAN filtering.** IoT-to-IoT traffic inside VLAN 40 is not filtered. Private VLANs or port ACLs would be needed for that.
- **`ACL_IOT_IN` line 20** still permits all IP to SRV-IOT. It could be tightened to `tcp … eq 31000`, the observed port; this is not done in the submitted file.
- **Router-on-a-stick hairpin.** A Layer-3 switch would remove the extra hops.
- **Future work:** 802.1X / MUD-based per-device policy, a wireless LAN controller, NAT/ISP edge, and syslog/SNMP monitoring.
- **Open optional item:** rehearse the I-02/I-03 triggers through the Environment window in the GUI. See [`REMAINING_TASKS.md`](REMAINING_TASKS.md).

## License and use

This is coursework for SENG423 at Ankara Yıldırım Beyazıt University. It is shared privately with the group and the course instructor. Cisco Packet Tracer is © Cisco Systems and is not included in this repository.
