# 01_PacketTracer — Packet Tracer files (built and verified)

Built in Cisco Packet Tracer 9.0.1 on 2026-12-09 and re-opened successfully (21 devices each).

| File | Content | Verification |
|---|---|---|
| `G6_final_segmented.pkt` | Final design: 7 VLANs + 999, router-on-a-stick, DHCP, DNS, HTTP, WPA2 Wi-Fi, SSH, 5 ACLs + VTY ACL, 3 IoT scenarios. Saved scenarios SCN-REACH and SCN-ISOLATE | 34/34 tests PASS; SCN-REACH 7/7 Successful, SCN-ISOLATE 10/10 Failed (as designed) |
| `G6_baseline_flat.pkt` | Same 21 devices, one subnet 192.168.1.0/24, no VLANs, no ACLs | 0/13 attack flows isolated; delay P1–P5 measured |
| `versions/G6_P0_spike.pkt` | Feasibility spike | P0 log |
| `versions/G6_v1_physical.pkt` … `G6_v9_acls.pkt` | Snapshots during the final build (v1 physical, v4 VLANs/routing, v6 services/Wi-Fi, v8 IoT, v9 ACLs) | rollback points |

- `P0_Feasibility_Log.md` records what was checked first, plus the findings and deviations.
- `INSTALL_LOG.md` records the Packet Tracer installation.
- Results are in `06_Testing/Test_Plan_and_Results.xlsx`. Evidence is in `07_Screenshots/` and `06_Testing/show_outputs/`.
- The script module used during the build was removed from both files (2026-12-09 21:03 final, 2026-12-10 05:10 baseline). Both now open without a script-access prompt.
- Test credentials (simulation only): device user `netadmin` / `G6admin`, enable `G6enable`.
