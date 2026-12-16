# Final Specification — SENG423 Group 6

**Office Network Design Using Cisco Packet Tracer** · Implementation track · Catalog item O06 · Ankara Yıldırım Beyazıt University

Students: 22050911039 · 22050911032 · 22050951007

> **Status of this document.** This is the single, consolidated specification (Revision 1). It supersedes every earlier planning text. Every configuration, table, diagram, test, report section, slide and script in the submission folder is generated from, or checked against, `tools/spec.js`, which encodes exactly this specification.

## 1. What changed from the original plan (Revision 1)

| Item | Original plan | Final specification |
|---|---|---|
| Internet | Separate ISP router, /30 link, static routes | **Removed.** SRV-INTERNET connects directly to R-EDGE G0/1 (198.51.100.1/24). No static routes. |
| End users | 6 PCs, printer, smartphone | PC-ADM-01, PC-ADM-02, PC-FIN-01, PC-ENG-01, PC-IT-ADMIN, LT-GUEST-01 |
| Mandatory IoT | 8 devices | **6 devices** (motion + light, temperature + AC, smoke + siren). Heater, sprinkler, RFID/door are optional. |
| ACLs | 4 extended + VTY | 5 extended + standard VTY ACL. `ACL_INTERNET_IN` was added after static verification showed that, without NAT, Internet hosts could otherwise open sessions to internal hosts. |
| VTY ACL | Named standard | Numbered standard ACL 10 (widest Packet Tracer compatibility). |
| Presentation | P3 overran (6 min) | Exactly 5:00 / 5:00 / 5:00 = 15:00. |
| Device count | 26+ | **{{counts}}** |

## 2. Scope and objectives

Redesign a medium-sized office network as a smart office with a dedicated IoT segment, access restrictions and validated paths (catalog scope), measured by **reachability, isolation and simulated link delay** (catalog metrics).

- **O1 Reachability:** all legitimate flows succeed (target 100 % of connectivity tests).
- **O2 Isolation:** every forbidden flow is blocked, including a compromised-IoT scenario (target 100 % of security tests; 0 false-allow, 0 false-block).
- **O3 Functional IoT:** three automation scenarios demonstrate sensing → connectivity → processing → actuation → visualization.
- **O4 Cost of segmentation:** simulated delay and hop count of five paths compared with a flat-network baseline.

## 3. Device inventory

{{devices}}

Optional (only after the core passes):

{{optional}}

## 4. VLANs and IP addressing

{{vlans}}

DHCP pools live on R-EDGE (VLANs 10–50, excluded .1–.20, DNS 192.168.60.11). DNS records on SRV-DNS:

{{dns}}

## 5. Physical cabling

{{links}}

![Physical topology](ROOT/03_Diagrams/physical_topology.png)

## 6. Switchport plan

{{switchports}}

## 7. Logical design and ACL placement

![Logical design](ROOT/03_Diagrams/logical_vlan_design.png)

{{acl_placement}}

{{acl_table}}

### Intended policy matrix (ICMP round trip)

{{matrix}}

{{static_summary}}

## 8. IoT scenarios

{{scenarios}}

Version-dependent fallbacks:

{{scenario_fallbacks}}

| Packet Tracer feature | Support status (to verify in phase P0) |
|---|---|
| Server-PT → Services → IoT (registration server, web sign-up, Conditions editor) | Present in PT 7.x–8.x; verify in installed version |
| IoT device Settings → IoT Server = Remote Server | Present in PT 7.x–8.x; verify |
| Wireless IoT adapter PT-IOT-NM-1W (Advanced → I/O Config) | UI location version-dependent; fallback: wire S1 devices to SW-FL2 Fa0/14–15 |
| Motion trigger with Alt (Option on macOS) + mouse | Version/OS-dependent |
| Environment temperature / smoke editing | Version-dependent |
| IoT devices answering ICMP / Simple PDUs | Expected; verify |
| IoT registration protocol and port | Unknown until observed in Simulation mode; ACL permits all IP to SRV-IOT until then |

## 9. Tests and metrics

{{ntests}}. Full procedures: `06_Testing/G6_Test_Procedures.pdf`; recording workbook: `06_Testing/Test_Plan_and_Results.xlsx`.

{{tests_brief}}

Delay paths:

{{paths}}

## 10. Test credentials (simulation only)

{{creds}}

## 11. Acceptance criteria

1. `G6_final_segmented.pkt` and `G6_baseline_flat.pkt` open without errors in the target Packet Tracer version.
2. All 21 devices present and named as above; `show vlan brief`, `show interfaces trunk`, `show ip interface brief` match sections 4–6.
3. DHCP clients receive correct addresses; DNS names resolve.
4. All 6 IoT devices registered on SRV-IOT; S1–S3 rules fire (or a documented fallback is used).
5. Every connectivity test succeeds and every security test is blocked — or each deviation is documented with root cause.
6. `show access-lists` shows matches on every deny line exercised by security tests.
7. Measured values are recorded in `Test_Plan_and_Results.xlsx`; every number in the report and slides traces to it.
8. No fabricated screenshots, outputs or results anywhere in the submission.
