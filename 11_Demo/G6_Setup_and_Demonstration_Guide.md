# Setup and Demonstration Guide — Group 6

> **Status:** `01_PacketTracer/G6_final_segmented.pkt` is built and verified (34/34 tests, saved scenarios SCN-REACH 7/7 Successful and SCN-ISOLATE 10/10 Failed). A more detailed, step-by-step Turkish guide is `12_Turkish/G6_Canli_Demo_Kilavuzu.pdf`.

## 1. Setup the day before

| # | Task | Done |
|---|---|---|
| 1 | Install the same Packet Tracer version on the presentation laptop as the one used to build the file (Help → About) | ☐ |
| 2 | Copy `G6_final_segmented.pkt` and `G6_baseline_flat.pkt` to the laptop and a USB stick | ☐ |
| 3 | Open the final file; wait until all link lights are green (or press **Fast Forward Time** a few times) | ☐ |
| 4 | Run a full rehearsal of section 3 with a stopwatch: target 1:15 | ☐ |
| 5 | Save the backup screenshots (section 5) into one folder and open them in an image viewer | ☐ |
| 6 | Export the slides PDF as a second backup | ☐ |
| 7 | Set Packet Tracer zoom so device names are readable on the projector | ☐ |

## 2. Just before presenting (2 minutes)

1. Open `G6_final_segmented.pkt`, **Realtime** mode.
2. Warm up: from LT-GUEST-01 ping 192.168.50.1; from IOT-TEMP-01 send a simple PDU to SRV-IOT; from PC-IT-ADMIN ping PC-FIN-01. This fills ARP caches so the first live ping does not time out.
3. On R-EDGE CLI: `clear access-list counters`, then `show access-lists` — counters should be 0.
4. Open these windows and arrange them: LT-GUEST-01 Desktop (Web Browser and Command Prompt), R-EDGE CLI.
5. Make sure IOT-LIGHT-01 is off and motion is cleared.

## 3. Live demonstration (slide 13, 1:15)

| Step | Action | What to say | Expected (from design) | Test ID |
|---|---|---|---|---|
| 1a | LT-GUEST-01 → Web Browser → `http://www.publicweb.test` | "The guest gets Internet…" | Public page loads | C-08 |
| 1b | LT-GUEST-01 → Command Prompt → `ping 192.168.20.21` (PC-FIN-01's DHCP address from the test sheet) | "…but not the Finance PC." | "Reply from 192.168.50.1: Destination host unreachable" ×4, 100% loss (R-EDGE rejects it) | S-01 |
| 2a | Simple PDU from IOT-TEMP-01 to PC-FIN-01 | "Now a compromised sensor attacks Finance." | PDU list: Failed | S-04 |
| 2b | Simple PDU from IOT-TEMP-01 to SRV-IOT | "But its legitimate traffic still works." | PDU list: Successful | C-14 |
| 3 | Hold **Alt/Option** and move the mouse over IOT-MOTION-01 (or the fallback from the IoT guide) | "Motion is detected…" | IOT-LIGHT-01 turns on | I-01 |
| 4 | R-EDGE CLI: `show access-lists ACL_GUEST_IN` and `show access-lists ACL_IOT_IN` | "Here is the proof: the deny lines counted our attempts." | Non-zero matches on the deny lines | S-14 |

Tip: replace the address in step 1b with the actual PC-FIN-01 address recorded in the test sheet.

## 4. If something fails during the demo

| Problem | Immediate action |
|---|---|
| Ping times out on the first try in step 1b | Expected — that is the blocked result. If a *permitted* step fails, repeat once (ARP) |
| A permitted step still fails | Say "Packet Tracer needs a moment", switch to the backup screenshot of the same step |
| Light does not turn on | Use the dashboard on PC-IT-ADMIN (`http://iot.office.local`) to show the rule, then show the backup screenshot |
| Packet Tracer crashes or will not open | Open the backup screenshot folder; walk through steps 1–4 on the images |

Never claim a live success that did not happen. If you switch to backups, say so: "These are screenshots from our test run."

## 5. Backup screenshots (captured during the real test run)

Save in `07_Screenshots/demo/`:

| File | Content |
|---|---|
| `demo_1a_guest_web.png` | LT-GUEST-01 browser showing the public page |
| `demo_1b_guest_ping_fin.png` | LT-GUEST-01 command prompt, ping "Destination host unreachable" |
| `demo_2_iot_pdus.png` | PDU list: IOT-TEMP-01→PC-FIN-01 Failed, IOT-TEMP-01→SRV-IOT Successful |
| `demo_3_motion_light.png` | Before/after of IOT-LIGHT-01 |
| `demo_4_acl_counters.png` | R-EDGE `show access-lists` with deny matches |

## 6. After the presentation

- Do not save the `.pkt` after the demo (counters and states change). Close without saving.
- If the instructor wants to inspect the file, give the original from the USB stick.
