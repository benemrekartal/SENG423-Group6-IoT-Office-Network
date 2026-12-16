# show_outputs — Packet Tracer CLI captures

Text captured from the devices in Packet Tracer 9.0.1 (2026-12-09).

| Prefix | Content |
|---|---|
| `FINAL_*` | Final segmented file: test outputs (C-, S-, I-), `show` commands, ACL application, 100-ping runs |
| `FINAL_WARMUP_*` | First pings that warm up ARP before a test |
| `ACLSTEP_n_*` | 12-path regression after applying each ACL (0 = none … 5 = INTERNET_IN) |
| `BASE_*` | Flat baseline: config paste, B-S isolation tests, 100-ping runs, checks |
| `P0_*` | Feasibility spike |
| `REOPEN_verification.txt` | Re-open check of both .pkt files |

Key files: `FINAL_S-14_R-EDGE_show_access-lists.txt` (ACL counters), `FINAL_C-05_R-EDGE_show_ip_dhcp_binding.txt`, `FINAL_SW-*_show_vlan_brief.txt`, `FINAL_SW-*_show_interfaces_trunk.txt`, `FINAL_R-EDGE_show_ip_interface_brief.txt`, `FINAL_R-EDGE_show_running-config.txt`.

Note: `FINAL_R-EDGE_apply_ACL_IOT_IN.txt` was overwritten by the I-06 restore; the restore output is also kept as `FINAL_I-06_3_restore_ACL_IOT_IN.txt`.
