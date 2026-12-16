# Test Procedures and Benchmark Design

**SENG423 Group 6 · Reproducible connectivity, security, IoT and delay tests**

> **Status:** procedures complete and **executed in Packet Tracer 9.0.1 (2026-12-09)**. The "Static check" column comes from the ACL analysis (design verification); the "PT result" column holds the observed Packet Tracer result for each test.

## 1. General rules

1. **Warm-up:** before each measured ping, send one ping and discard it — the first ICMP packet often times out while ARP resolves. Record warm-up failures in the *Warm-up failures* column, never hide them.
2. **Evidence naming:** `07_Screenshots/<TestID>.png` (e.g. `S-04.png`); IOS text output in `06_Testing/show_outputs/<device>_<command>.txt`.
3. **DHCP addresses:** tests that reference `<PC-FIN-01 IP>` etc. use the address the client actually received (read it with `ipconfig`). Write the real address in the *Notes* column.
4. **Commands:** PCs/servers/laptop: *Desktop → Command Prompt* (`ping`, `tracert`, `ipconfig /all`, `ssh -l netadmin <ip>`, `nslookup <name>`); browser tests: *Desktop → Web Browser*. IoT devices have no command prompt: use **Add Simple PDU** (closed-envelope icon) from the IoT device to the destination and read the result in the PDU list.
5. **Pass criterion:** a test PASSES when the observed outcome equals the expected outcome (success for C-tests, blocked/timeout for S-tests).
6. **Tester:** each row records the student ID that executed it.

## 2. Connectivity tests (expected: success)


| ID | Source → Destination | Operation | Description | Expected | Static check | PT result |
|---|---|---|---|---|---|---|
| C-01 | PC-ADM-01 → PC-ADM-02 | ping <PC-ADM-02 IP> (Desktop > Command Prompt) | Same-VLAN (VLAN 10), same switch | Success | allow | **PASS** — SUCCESS - 4/4 replies from 192.168.10.22 |
| C-02 | PC-ENG-01 → PC-IT-ADMIN | ping 192.168.30.10 | Same-VLAN (VLAN 30), same switch | Success | allow | **PASS** — SUCCESS - 4/4 replies from 192.168.30.10 |
| C-03 | PC-ADM-01 → PC-FIN-01 | ping + tracert <PC-FIN-01 IP> | Inter-VLAN 10->20 via router-on-a-stick; first hop 192.168.10.1 | Success | allow | **PASS** — SUCCESS - ping 4/4; tracert hop 1 = 192.168.10.1, hop 2 = 192.168.20.21 |
| C-04 | PC-FIN-01 → PC-ENG-01 | ping <PC-ENG-01 IP> | Inter-VLAN 20->30, cross-floor | Success | allow | **PASS** — SUCCESS - 4/4 replies from 192.168.30.21 |
| C-05 | All DHCP clients → R-EDGE | ipconfig /all on each client; show ip dhcp binding on R-EDGE | Each client receives address in its VLAN, GW .1, DNS 192.168.60.11 | Success | not modelled | **PASS** — SUCCESS - ADM-01 .10.21, ADM-02 .10.22, FIN-01 .20.21, ENG-01 .30.21, LT-GUEST-01 .50.21 (Wireless0); GW = VLAN .1, DNS 192.168.60.11; R-EDGE binding table lists 11 leases incl. 6 IoT (.40.21-.26) |
| C-06 | PC-ADM-01 → SRV-DNS | Web Browser: http://intranet.office.local | DNS resolution + intranet HTTP | Success | allow | **PASS** — SUCCESS - page "Group 6 Intranet" loaded by name |
| C-07 | PC-FIN-01 → SRV-INTERNET | Web Browser: http://www.publicweb.test | Corporate user Internet access | Success | allow | **PASS** — SUCCESS - page "Public Internet Web Server" loaded by name |
| C-08 | LT-GUEST-01 → SRV-INTERNET | Web Browser: http://www.publicweb.test | Guest Internet access (DNS + HTTP through ACL_GUEST_IN) | Success | allow | **PASS** — SUCCESS - page "Public Internet Web Server" loaded by name from wireless guest |
| C-09 | IOT-TEMP-01 → SRV-IOT | Register all 6 devices; check SRV-IOT dashboard device list | IoT registration across VLAN 40 -> 60 | Success | allow | **PASS** — SUCCESS - all 6 devices listed with green status on SRV-IOT dashboard with all 5 ACLs applied |
| C-10 | PC-IT-ADMIN → SW-FL1 | ssh -l netadmin 192.168.99.12 | Authorized SSH management | Success | allow | **PASS** — SUCCESS - SSH login as netadmin to SW-FL1 (show users lists vty session) |
| C-11 | PC-IT-ADMIN → SRV-IOT | Web Browser: http://iot.office.local | IT admin opens IoT dashboard | Success | allow | **PASS** — SUCCESS - login page, then device list after sign-in (iotadmin) |
| C-12 | PC-IT-ADMIN → IOT-TEMP-01 | ping <IOT-TEMP-01 IP> | Authorized IT-to-IoT monitoring | Success | allow | **PASS** — SUCCESS - 4/4 replies from 192.168.40.24 |
| C-13 | LT-GUEST-01 → GW-50 | ping 192.168.50.1 | Guest gateway reachability | Success | allow | **PASS** — SUCCESS - 4/4 replies from 192.168.50.1 |
| C-14 | IOT-TEMP-01 → SRV-IOT | Simple PDU IOT-TEMP-01 -> SRV-IOT | IoT to IoT server path | Success | allow | **PASS** — SUCCESS - Simple PDU Last Status "Successful" |


## 3. Security tests (expected: blocked)


| ID | Source → Destination | Operation | Description | Expected | Static check | PT result |
|---|---|---|---|---|---|---|
| S-01 | LT-GUEST-01 → PC-FIN-01 | ping <PC-FIN-01 IP> | Guest -> Finance denied | Blocked | block | **PASS** — BLOCKED - 0/4, request timed out |
| S-02 | LT-GUEST-01 → SRV-IOT | ping 192.168.60.10 | Guest -> IoT server denied | Blocked | block | **PASS** — BLOCKED - 0/4, request timed out |
| S-03 | LT-GUEST-01 → SW-CORE | ping 192.168.99.11 | Guest -> management denied | Blocked | block | **PASS** — BLOCKED - 0/4, request timed out |
| S-04 | IOT-TEMP-01 → PC-FIN-01 | Simple PDU from IOT-TEMP-01 to PC-FIN-01 (compromised-device scenario) | IoT -> Finance denied | Blocked | block | **PASS** — BLOCKED - Simple PDU Last Status "Failed" |
| S-05 | IOT-TEMP-01 → SRV-INTERNET | Simple PDU IOT-TEMP-01 -> 198.51.100.10 | IoT -> Internet denied (no exfiltration) | Blocked | block | **PASS** — BLOCKED - Simple PDU Last Status "Failed" |
| S-06 | IOT-TEMP-01 → PC-ADM-01 | Simple PDU IOT-TEMP-01 -> PC-ADM-01 | IoT -> Admin denied (lateral movement) | Blocked | block | **PASS** — BLOCKED - Simple PDU Last Status "Failed" |
| S-07 | PC-ENG-01 → SW-FL1 | ssh -l netadmin 192.168.99.12 | Non-admin engineer -> management denied | Blocked | block | **PASS** — BLOCKED - "% Connection timed out" |
| S-08 | PC-FIN-01 → SRV-IOT | Web Browser: http://iot.office.local | Finance -> IoT dashboard denied | Blocked | block | **PASS** — BLOCKED - browser shows "Request Timeout" |
| S-09 | PC-ADM-01 → IOT-TEMP-01 | ping <IOT-TEMP-01 IP> | Admin -> IoT denied (reply dropped by ACL_IOT_IN, stateless) | Blocked | block | **PASS** — BLOCKED - 0/4, request timed out |
| S-10 | PC-ADM-01 → LT-GUEST-01 | ping <LT-GUEST-01 IP> | Admin -> Guest fails (reply dropped by ACL_GUEST_IN: bidirectional isolation) | Blocked | block | **PASS** — BLOCKED - 0/4, request timed out |
| S-11 | LT-GUEST-01 → SRV-DNS | Web Browser: http://intranet.office.local | Guest resolves DNS but intranet HTTP is denied | Blocked | block | **PASS** — BLOCKED - browser shows "Request Timeout" |
| S-12 | IOT-TEMP-01 → SW-FL2 | Simple PDU IOT-TEMP-01 -> 192.168.99.13 | IoT -> management denied | Blocked | block | **PASS** — BLOCKED - Simple PDU Last Status "Failed" |
| S-13 | SRV-INTERNET → PC-ADM-01 | SRV-INTERNET Command Prompt: ping <PC-ADM-01 IP> | Internet cannot initiate traffic to the office (ACL_INTERNET_IN) | Blocked | block | **PASS** — BLOCKED - 0/4, request timed out |
| S-14 | R-EDGE → - | show access-lists (after running all tests) | Each deny line used by S-tests shows non-zero matches | Capture | not modelled | **PASS** — CAPTURED - every list shows hits on its deny line (GUEST 43, SERVERS 21, MGMT 18, INTERNET 7) and permit lines |


**S-04 compromised-IoT scenario.** Treat IOT-TEMP-01 as an attacker-controlled device. From it, send Simple PDUs to PC-FIN-01, PC-ADM-01, SRV-INTERNET and SW-FL2 (S-04, S-06, S-05, S-12). All must fail while C-14 (IOT-TEMP-01 → SRV-IOT) still succeeds. This demonstrates containment: a compromised sensor can only reach the server it legitimately needs.

## 4. IoT functional tests


| ID | Source → Destination | Operation | Description | Expected | Static check | PT result |
|---|---|---|---|---|---|---|
| I-01 | IOT-MOTION-01 → IOT-LIGHT-01 | Trigger motion (Alt/Option + mouse over sensor) | Light turns On; Off after motion stops | Success | not modelled | **PASS** — SUCCESS - motion state 0->1, IOT-LIGHT-01 state 0->2 (On); light Off again ~5 s after motion stopped (S1_LIGHT_OFF) |
| I-02 | IOT-TEMP-01 → IOT-AC-01 | Raise ambient temperature > 26 C | AC turns On; Off below 24 C | Success | not modelled | **PASS** — SUCCESS - ambient raised to ~42 C: dashboard AC On=green at 41.2 C; at 23.2 C (<24) AC On=red (Off) |
| I-03 | IOT-SMOKE-01 → IOT-SIREN-01 | Raise smoke level | Siren turns On; Off when smoke clears | Success | not modelled | **PASS** — SUCCESS - smoke 52 %: detector Alarm=true and IOT-SIREN-01 On; at 37.7 % Alarm=false and siren Off |
| I-04 | PC-IT-ADMIN → SRV-IOT | Toggle IOT-LIGHT-01 from dashboard | Remote control works through ACLs | Success | not modelled | **PASS** — SUCCESS - dashboard Status=On changed IOT-LIGHT-01 state 0->2 and canvas lamp lit |
| I-05 | IOT-MOTION-01 → SRV-IOT | Simulation mode: capture events while triggering S1 | Packets cross VLAN 40 -> R-EDGE -> VLAN 60 -> back to VLAN 40; note protocol/port | Success | not modelled | **PASS** — SUCCESS - IoT TCP path IOT-MOTION-01 > AP-IOT > SW-FL2 > SW-CORE > R-EDGE > SW-CORE > SRV-IOT, then SRV-IOT > ... > R-EDGE > ... > AP-IOT > IOT-LIGHT-01 (0.000-0.017 s); TCP dst port 31000 |
| I-06 | R-EDGE → - | Negative control: remove ACL_IOT_IN line 20, re-test, then restore | Devices lose server connection -> proves line 20 is the only IoT permit | Blocked | not modelled | **PASS** — BLOCKED as expected - with line 20 removed motion detected but light stayed Off, deny counter 32->127, dashboard device list empty; after restoring the ACL all 6 devices green and S1 works again |


Detailed trigger steps: `02_Configs/G6_IoT_Implementation_Guide.pdf` §6.

## 5. Baseline (flat network) tests

Run in `G6_baseline_flat.pkt` (192.168.1.0/24, no VLANs, no ACLs). For every security test S-01…S-13, repeat the same source/destination pair using the baseline addresses and record whether it was **isolated (Y/N)** in the *Baseline Isolation Tests* sheet. Also run the five delay paths below. The baseline is expected to offer little or no isolation, but this must be **measured, not assumed**.

## 6. Quantitative metrics

| Metric | Formula | Source |
|---|---|---|
| Reachability rate | PASS connectivity tests ÷ executed connectivity tests × 100 | Sheet *Metrics (auto)* — computes automatically |
| Isolation rate (final) | PASS security tests ÷ executed security block tests × 100 | *Metrics (auto)* |
| Isolation rate (baseline) | "Y" ÷ filled rows in *Baseline Isolation Tests* | *Metrics (auto)* |
| IoT functional success | PASS IoT tests ÷ executed IoT tests | *Metrics (auto)* |
| Policy errors | false-allow (S-test succeeded) and false-block (C-test failed) counts | Test sheet |
| Simulated path delay | See §7 | *Delay & RTT Measurements* |
| Ping RTT / loss | `ping -n 100 <dst>` → min/avg/max, % loss (after warm-up) | *Delay & RTT Measurements* |
| ACL hit counts | `show access-lists` after all tests | `show_outputs/` |

## 7. Simulated link delay — measurement method

Paths and their expected device sequence (derived from the design; the delays themselves must be measured):


| Path | Source → Destination | Final design path (design) | Hops | Baseline path (design) | Hops | Note |
|---|---|---|---|---|---|---|
| P1 | PC-ADM-01 → PC-ADM-02 | PC-ADM-01 › SW-FL1 › PC-ADM-02 | 1 | PC-ADM-01 › SW-FL1 › PC-ADM-02 | 1 | Intra-VLAN, same switch |
| P2 | PC-ADM-01 → PC-FIN-01 | PC-ADM-01 › SW-FL1 › SW-CORE › R-EDGE › SW-CORE › SW-FL1 › PC-FIN-01 | 5 | PC-ADM-01 › SW-FL1 › PC-FIN-01 | 1 | Inter-VLAN hairpin through router-on-a-stick |
| P3 | PC-ADM-01 → PC-ENG-01 | PC-ADM-01 › SW-FL1 › SW-CORE › R-EDGE › SW-CORE › SW-FL2 › PC-ENG-01 | 5 | PC-ADM-01 › SW-FL1 › SW-CORE › SW-FL2 › PC-ENG-01 | 3 | Cross-floor |
| P4 | IOT-TEMP-01 → SRV-IOT | IOT-TEMP-01 › SW-FL2 › SW-CORE › R-EDGE › SW-CORE › SRV-IOT | 4 | IOT-TEMP-01 › SW-FL2 › SW-CORE › SRV-IOT | 2 | IoT telemetry path |
| P5 | LT-GUEST-01 → SRV-INTERNET | LT-GUEST-01 › AP-GUEST › SW-FL1 › SW-CORE › R-EDGE › SRV-INTERNET | 4 | LT-GUEST-01 › AP-GUEST › SW-FL1 › SW-CORE › R-EDGE › SRV-INTERNET | 4 | Wireless guest to Internet |


**Procedure for each path, in both files (baseline and final):**

1. Realtime mode: send one warm-up ping from source to destination (fills ARP and MAC tables).
2. Switch to **Simulation** mode. *Edit Filters* → show only **ICMP**.
3. Click **Reset Simulation**, then add a **Simple PDU** from the source to the destination.
4. Press **Play** (or *Capture/Forward* step by step) until the reply returns to the source.
5. In the **Event List**, read the *Time (sec)* of the first event at the source and of the event where the echo request arrives at the destination (one-way) and where the echo reply returns to the source (round trip). Count the devices traversed and compare with the expected path above.
6. Screenshot the Event List as `Q-<path>-<base|final>.png` and record the values.
7. Back in Realtime mode: `ping -n 100 <destination>`; record min/avg/max RTT and loss.

**Interpretation and limitation.** Packet Tracer's timing is produced by its simulation model, not by real hardware; values are therefore reported as a **relative comparison** between the baseline and the segmented design (for example, the extra router traversals introduced by router-on-a-stick in P2–P4). If the Event List of the installed version does not provide usable timing, report hop count and Realtime RTT only and state this limitation explicitly — do not estimate missing numbers. Packet loss in an unloaded simulation is expected to be zero after warm-up, but whatever is observed is reported.

## 8. Saved PDU scenarios (replayable evidence)

- **SCN-REACH**: Simple PDUs for C-01, C-02, C-03, C-04, C-12, C-13, C-14 (all should be *Successful*).
- **SCN-ISOLATE**: Simple PDUs for S-01, S-02, S-03, S-04, S-05, S-06, S-09, S-10, S-12, S-13 (all should be *Failed*).

Screenshot the PDU list after *Fire* for each scenario (`SCN-REACH.png`, `SCN-ISOLATE.png`). Note that a PDU from a host whose reply is dropped (S-09, S-10) is reported as *Failed*, which is the expected outcome.

## 9. Results summary (to be completed)


| Metric | Baseline (flat) | Final (segmented) | Evidence |
|---|---|---|---|
| Reachability rate (C-tests) | not measured (only the S-pairs were re-run on the baseline) | 14/14 (100%) | Final Design Tests sheet |
| Isolation rate (S-01…S-13) | 0/13 isolated (0%) | 13/13 (100%) | Baseline Isolation Tests / Final Design Tests |
| IoT functional success (I-tests) | n/a | 6/6 (100%) | Final Design Tests sheet |
| Simulated one-way delay P1–P5 | P1 0.002 s, P2 0.002 s, P3 0.004 s, P4 0.003 s, P5 0.005 s | P1 0.002 s, P2 0.006 s, P3 0.006 s, P4 0.005 s, P5 0.005 s | Delay & RTT sheet, Q-Px-*.png |
| Ping RTT min/avg/max, loss (100 pings) | P1 0/0/29 ms, 0%; P2 0/3/66 ms, 0%; P3 0/1/26 ms, 0%; P5 6/161/587 ms, 0% | P1 0/1/25 ms, 0%; P2 0/1/27 ms, 0%; P3 0/0/19 ms, 0%; P5 13/27/105 ms, 0% | show_outputs/BASE_Px_ping100.txt, FINAL_Px_ping100.txt |
| ACL deny-line hit counts | n/a | GUEST 43, SERVERS 21, MGMT 18, INTERNET 7, IOT 127 (before I-06 restore) | FINAL_S-14_R-EDGE_show_access-lists.txt, FINAL_I-06_2_retest.txt |

