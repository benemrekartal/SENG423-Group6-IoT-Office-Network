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

{{tests_conn}}

## 3. Security tests (expected: blocked)

{{tests_sec}}

**S-04 compromised-IoT scenario.** Treat IOT-TEMP-01 as an attacker-controlled device. From it, send Simple PDUs to PC-FIN-01, PC-ADM-01, SRV-INTERNET and SW-FL2 (S-04, S-06, S-05, S-12). All must fail while C-14 (IOT-TEMP-01 → SRV-IOT) still succeeds. This demonstrates containment: a compromised sensor can only reach the server it legitimately needs.

## 4. IoT functional tests

{{tests_iot}}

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

{{paths}}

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

{{results_summary}}
