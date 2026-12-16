# Cisco Packet Tracer — GUI Construction Guide

**SENG423 Group 6 · Office Network Design Using Cisco Packet Tracer**

This guide lets a student who is not a Cisco specialist build both project files from an empty Packet Tracer workspace. Follow it in order. Every name, port and address matches `00_Spec/G6_Final_Specification.pdf` and the CLI files in `02_Configs/`.

> **Status:** written from the design; **not yet executed in Packet Tracer** (Packet Tracer is not installed on the project Mac). Menu names follow Packet Tracer 8.x; items marked **[VERIFY]** can differ between versions. Record every difference you find in the P0 log (end of this guide) so the report can describe it honestly.

## 0. Before you start (phase P0)

1. Install Cisco Packet Tracer from **netacad.com** (free Networking Academy account; you must sign in yourself). Note the exact version (*Help → About*). On Apple Silicon, accept the Rosetta 2 prompt if macOS shows one. If Packet Tracer is unstable on the Mac, build on a Windows PC — `.pkt` files are cross-platform.
2. Ask the instructor which Packet Tracer version will open the file. A `.pkt` saved in a newer version may not open in an older one.
3. Keep `02_Configs/` open. You will paste each `.txt` file into the matching device's **CLI** tab.
4. **Feasibility spike (30–60 min, separate scratch file):** one router, one switch, one Server-PT, one PC and two IoT devices. Check items P0-1…P0-8 in the log table at the end. Then start the real build.

**Pasting tips.** Open the device → **CLI** tab → press Enter until you see `Router>` or `Switch>` → paste the whole file. If the console shows `% Invalid input`, scroll up, read the line, fix it by hand and continue. Save regularly with *File → Save As* using the snapshot names below.

| Snapshot file | Saved after |
|---|---|
| `G6_v1_physical.pkt` | Step 2 (devices + cables, no config) |
| `G6_baseline_flat.pkt` | Step 3 (flat network working + baseline tests done) |
| `G6_v4_vlans_routing.pkt` | Steps 4–5 |
| `G6_v6_services_wifi.pkt` | Steps 6–7 |
| `G6_v8_iot.pkt` | Step 8 |
| `G6_v9_acls.pkt` | Step 9 |
| `G6_final_segmented.pkt` | Step 10 (tests and scenarios saved) |

## 1. Device placement (21 devices)

Use the device-type selection box at the bottom-left of the window.

| Device(s) | Where in the device box | Model |
|---|---|---|
| R-EDGE | Network Devices → Routers | **2911** |
| SW-CORE, SW-FL1, SW-FL2 | Network Devices → Switches | **2960** (2960-24TT) |
| AP-GUEST, AP-IOT | Network Devices → Wireless Devices | **AccessPoint-PT** |
| SRV-IOT, SRV-DNS, SRV-INTERNET | End Devices → End Devices | **Server-PT** |
| PC-ADM-01, PC-ADM-02, PC-FIN-01, PC-ENG-01, PC-IT-ADMIN | End Devices | **PC-PT** |
| LT-GUEST-01 | End Devices | **Laptop-PT** |
| IOT-MOTION-01, IOT-LIGHT-01, IOT-TEMP-01, IOT-AC-01, IOT-SMOKE-01, IOT-SIREN-01 | End Devices → Home / Smart City (IoT "things") **[VERIFY category name]** | Motion Detector, Light, Temperature Monitor, Air Conditioner, Smoke Detector, Siren |

Rename every device: click it → **Config** tab → *Display Name* (and, for IOS devices, the hostname is set by the CLI file). Arrange them as in the topology figure:

![Physical topology](../03_Diagrams/physical_topology.png)

Optional: draw two rectangles (*Place Note / Draw Rectangle*) labelled "FLOOR 1" and "FLOOR 2" and a "SERVER ROOM" box.

### 1.1 Hardware changes before cabling

- **LT-GUEST-01:** *Physical* tab → power button off → drag the existing Ethernet module out → drag **WPC300N** into the empty slot → power on.
- **IOT-MOTION-01 and IOT-LIGHT-01 (wireless IoT):** open the device → *Advanced* → *I/O Config* → set *Network Adapter* to **PT-IOT-NM-1W** **[VERIFY: location of this setting differs between versions]**. If it is not available, connect both devices by cable to **SW-FL2 Fa0/14 and Fa0/15** instead, `no shutdown` those ports (they already belong to VLAN 40), and note the change.
- The other four IoT devices keep their wired FastEthernet port.

## 2. Cabling

Use *Connections* (lightning icon). Choose the cable type explicitly — do **not** use the automatic cable — and click the exact port listed.


| Link | Device A | Port A | Device B | Port B | Cable | Mode |
|---|---|---|---|---|---|---|
| L1 | R-EDGE | GigabitEthernet0/0 | SW-CORE | GigabitEthernet0/1 | Copper Straight-Through | 802.1Q trunk |
| L2 | R-EDGE | GigabitEthernet0/1 | SRV-INTERNET | FastEthernet0 | Copper Cross-Over | Routed 198.51.100.0/24 |
| L3 | SW-CORE | FastEthernet0/23 | SW-FL1 | GigabitEthernet0/1 | Copper Cross-Over | 802.1Q trunk |
| L4 | SW-CORE | FastEthernet0/24 | SW-FL2 | GigabitEthernet0/1 | Copper Cross-Over | 802.1Q trunk |
| L5 | SW-CORE | FastEthernet0/1 | SRV-IOT | FastEthernet0 | Copper Straight-Through | Access VLAN 60 |
| L6 | SW-CORE | FastEthernet0/2 | SRV-DNS | FastEthernet0 | Copper Straight-Through | Access VLAN 60 |
| L7 | SW-FL1 | FastEthernet0/1 | PC-ADM-01 | FastEthernet0 | Copper Straight-Through | Access VLAN 10 |
| L8 | SW-FL1 | FastEthernet0/2 | PC-ADM-02 | FastEthernet0 | Copper Straight-Through | Access VLAN 10 |
| L9 | SW-FL1 | FastEthernet0/5 | PC-FIN-01 | FastEthernet0 | Copper Straight-Through | Access VLAN 20 |
| L10 | SW-FL1 | FastEthernet0/10 | AP-GUEST | Port 0 | Copper Straight-Through | Access VLAN 50 |
| L11 | SW-FL2 | FastEthernet0/1 | PC-ENG-01 | FastEthernet0 | Copper Straight-Through | Access VLAN 30 |
| L12 | SW-FL2 | FastEthernet0/2 | PC-IT-ADMIN | FastEthernet0 | Copper Straight-Through | Access VLAN 30 |
| L13 | SW-FL2 | FastEthernet0/5 | AP-IOT | Port 0 | Copper Straight-Through | Access VLAN 40 |
| L14 | SW-FL2 | FastEthernet0/10 | IOT-TEMP-01 | FastEthernet0 | Copper Straight-Through | Access VLAN 40 |
| L15 | SW-FL2 | FastEthernet0/11 | IOT-AC-01 | FastEthernet0 | Copper Straight-Through | Access VLAN 40 |
| L16 | SW-FL2 | FastEthernet0/12 | IOT-SMOKE-01 | FastEthernet0 | Copper Straight-Through | Access VLAN 40 |
| L17 | SW-FL2 | FastEthernet0/13 | IOT-SIREN-01 | FastEthernet0 | Copper Straight-Through | Access VLAN 40 |
| W1 | AP-GUEST | Port 1 (radio) | LT-GUEST-01 | Wireless0 (WPC300N) | Wireless | SSID OFFICE-GUEST, WPA2-PSK/AES |
| W2 | AP-IOT | Port 1 (radio) | IOT-MOTION-01 | Wireless0 (PT-IOT-NM-1W) | Wireless | SSID OFFICE-IOT, WPA2-PSK/AES |
| W3 | AP-IOT | Port 1 (radio) | IOT-LIGHT-01 | Wireless0 (PT-IOT-NM-1W) | Wireless | SSID OFFICE-IOT, WPA2-PSK/AES |


After cabling, wait for link lights. Switch-to-switch and router links can stay amber for ~30 s while spanning tree converges. Save **`G6_v1_physical.pkt`**.

## 3. Baseline flat network (comparison file)

The baseline uses the same physical network but one subnet (192.168.1.0/24), VLAN 1 everywhere, no ACLs.

1. Paste `02_Configs/baseline/R-EDGE_baseline.txt` into R-EDGE, and `SW-CORE_baseline.txt`, `SW-FL1_baseline.txt`, `SW-FL2_baseline.txt` into the three switches.
2. Static addresses (Desktop → IP Configuration, or Config → FastEthernet0):

| Device | IP | Mask | Gateway | DNS |
|---|---|---|---|---|
| SRV-IOT | 192.168.1.10 | 255.255.255.0 | 192.168.1.1 | 192.168.1.11 |
| SRV-DNS | 192.168.1.11 | 255.255.255.0 | 192.168.1.1 | 192.168.1.11 |
| SRV-INTERNET | 198.51.100.10 | 255.255.255.0 | 198.51.100.1 | 192.168.1.11 |
| PC-IT-ADMIN | 192.168.1.12 | 255.255.255.0 | 192.168.1.1 | 192.168.1.11 |

3. Every other PC, the laptop and all IoT devices: **DHCP**.
4. Configure SRV-DNS DNS records with the *baseline* column of the DNS table in section 6, and both APs as in section 7 (same SSIDs).
5. IoT registration is **not** required in the baseline (the baseline only measures reachability, isolation and delay).
6. Run the baseline tests listed in `06_Testing/G6_Test_Procedures.pdf` (section "Baseline"). Save **`G6_baseline_flat.pkt`**.
7. *File → Save As* **`G6_v4_vlans_routing.pkt`** and continue with the final design in the same topology: on every IOS device enter `enable` → `erase startup-config` → `reload` (answer *no* to "save?") before pasting the final files, and change the four static hosts to their final addresses (section 5).

## 4. Switches — VLANs, trunks, access ports, management

Paste, in this order: `02_Configs/final/SW-CORE.txt`, `SW-FL1.txt`, `SW-FL2.txt`.

What each file does: hostname and passwords; `vtp mode transparent`; VLANs 10, 20, 30, 40, 50, 60, 99, 999; trunks with native VLAN 999 and allowed VLANs 10,20,30,40,50,60,99; access ports; unused ports parked in VLAN 999 and shut down; management SVI on VLAN 99; SSH restricted by ACL 10.


| Switch | Port(s) | Mode / VLAN | Description |
|---|---|---|---|
| SW-CORE | GigabitEthernet0/1 | Trunk, native 999, allowed 10,20,30,40,50,60,99 | TRUNK-TO-R-EDGE-G0/0 |
| SW-CORE | FastEthernet0/23 | Trunk, native 999, allowed 10,20,30,40,50,60,99 | TRUNK-TO-SW-FL1-G0/1 |
| SW-CORE | FastEthernet0/24 | Trunk, native 999, allowed 10,20,30,40,50,60,99 | TRUNK-TO-SW-FL2-G0/1 |
| SW-CORE | FastEthernet0/1 | Access VLAN 60 | SRV-IOT |
| SW-CORE | FastEthernet0/2 | Access VLAN 60 | SRV-DNS |
| SW-CORE | FastEthernet0/3 - 22, GigabitEthernet0/2 | Access VLAN 999, shutdown | UNUSED |
| SW-CORE | Vlan99 | SVI | 192.168.99.11/24 |
| SW-FL1 | GigabitEthernet0/1 | Trunk, native 999, allowed 10,20,30,40,50,60,99 | TRUNK-TO-SW-CORE-FA0/23 |
| SW-FL1 | FastEthernet0/1 | Access VLAN 10 | PC-ADM-01 |
| SW-FL1 | FastEthernet0/2 | Access VLAN 10 | PC-ADM-02 |
| SW-FL1 | FastEthernet0/5 | Access VLAN 20 | PC-FIN-01 |
| SW-FL1 | FastEthernet0/10 | Access VLAN 50 | AP-GUEST |
| SW-FL1 | FastEthernet0/3 - 4, FastEthernet0/6 - 9, FastEthernet0/11 - 24, GigabitEthernet0/2 | Access VLAN 999, shutdown | UNUSED |
| SW-FL1 | Vlan99 | SVI | 192.168.99.12/24 |
| SW-FL2 | GigabitEthernet0/1 | Trunk, native 999, allowed 10,20,30,40,50,60,99 | TRUNK-TO-SW-CORE-FA0/24 |
| SW-FL2 | FastEthernet0/1 | Access VLAN 30 | PC-ENG-01 |
| SW-FL2 | FastEthernet0/2 | Access VLAN 30 | PC-IT-ADMIN |
| SW-FL2 | FastEthernet0/5 | Access VLAN 40 | AP-IOT |
| SW-FL2 | FastEthernet0/10 | Access VLAN 40 | IOT-TEMP-01 |
| SW-FL2 | FastEthernet0/11 | Access VLAN 40 | IOT-AC-01 |
| SW-FL2 | FastEthernet0/12 | Access VLAN 40 | IOT-SMOKE-01 |
| SW-FL2 | FastEthernet0/13 | Access VLAN 40 | IOT-SIREN-01 |
| SW-FL2 | FastEthernet0/14 - 17 | Access VLAN 40 (shutdown) | OPTIONAL-IOT |
| SW-FL2 | FastEthernet0/3 - 4, FastEthernet0/6 - 9, FastEthernet0/18 - 24, GigabitEthernet0/2 | Access VLAN 999, shutdown | UNUSED |
| SW-FL2 | Vlan99 | SVI | 192.168.99.13/24 |


**Check on each switch:**

```
show vlan brief
show interfaces trunk
show ip interface brief
```

Expected: access ports listed under the right VLAN; trunk ports show `trunking`, native 999, allowed 10,20,30,40,50,60,99; `Vlan99` up/up once R-EDGE is configured.

## 5. Router — router-on-a-stick, DHCP, Internet link

Paste `02_Configs/final/R-EDGE.txt`. **Tip:** for a careful build, delete the "Apply ACLs" block from the paste the first time and apply the ACLs in step 9, one at a time.

Check:

```
show ip interface brief        (G0/0.10 … G0/0.99 and G0/1 up/up)
show running-config | section dhcp
show ip dhcp binding           (after clients request addresses)
```

Final static hosts:

| Device | IP | Mask | Gateway | DNS |
|---|---|---|---|---|
| SRV-IOT | 192.168.60.10 | 255.255.255.0 | 192.168.60.1 | 192.168.60.11 |
| SRV-DNS | 192.168.60.11 | 255.255.255.0 | 192.168.60.1 | 192.168.60.11 |
| SRV-INTERNET | 198.51.100.10 | 255.255.255.0 | 198.51.100.1 | 192.168.60.11 |
| PC-IT-ADMIN | 192.168.30.10 | 255.255.255.0 | 192.168.30.1 | 192.168.60.11 |

All other end devices: *Desktop → IP Configuration → DHCP*. Confirm each gets an address in its VLAN (e.g. PC-FIN-01 → 192.168.20.21 or higher). Run tests C-01…C-05 now.

## 6. Server services

**SRV-DNS** (*Services* tab):

- *DNS*: DNS Service **On**; add three **A Record** entries:


| Name | Final design | Baseline |
|---|---|---|
| intranet.office.local | 192.168.60.11 | 192.168.1.11 |
| iot.office.local | 192.168.60.10 | 192.168.1.10 |
| www.publicweb.test | 198.51.100.10 | 198.51.100.10 |


- *HTTP*: HTTP **On**; edit `index.html` to a simple "Group 6 Intranet" page.
- Turn **off** services not needed (DHCP, FTP, Email, etc.) to keep the design clean.

**SRV-INTERNET** (*Services*): HTTP **On**, `index.html` → "Public Internet Web Server". DNS off.

**SRV-IOT** (*Services*): **IoT → On** (see the IoT guide); HTTP On; all other services Off.

Check from PC-ADM-01 *Desktop → Web Browser*: `http://intranet.office.local` and `http://www.publicweb.test` (tests C-06, C-07).

## 7. Wireless

**AP-GUEST** → *Config* → *Port 1*: SSID `OFFICE-GUEST`, Authentication **WPA2-PSK**, PSK `Guest2026!`, Encryption **AES**.
**AP-IOT** → *Config* → *Port 1*: SSID `OFFICE-IOT`, **WPA2-PSK**, PSK `IoTsecure26`, **AES**.

**LT-GUEST-01** → *Config* → *Wireless0*: SSID `OFFICE-GUEST`, WPA2-PSK, same passphrase; *IP Configuration* DHCP. Expect 192.168.50.x (test C-08, C-13).

**IOT-MOTION-01 / IOT-LIGHT-01** → *Config* → *Wireless0*: SSID `OFFICE-IOT`, WPA2-PSK `IoTsecure26`, DHCP. Expect 192.168.40.x.

A dashed line appears between the AP and each wireless client when association succeeds. SSIDs and passphrases are case-sensitive. Save **`G6_v6_services_wifi.pkt`**.

## 8. IoT registration and automation

Follow `02_Configs/G6_IoT_Implementation_Guide.pdf` completely (account creation, device registration, conditions, triggers). Save **`G6_v8_iot.pkt`**.

## 9. ACLs (apply one at a time)

If you removed the ACL application block in step 5, apply now, re-running the listed tests after each line:

| Order | Command on R-EDGE | Re-test immediately |
|---|---|---|
| 1 | `interface g0/0.40` → `ip access-group ACL_IOT_IN in` | C-09, C-14, S-04, S-05, S-06 |
| 2 | `interface g0/0.50` → `ip access-group ACL_GUEST_IN in` | C-08, C-13, S-01, S-02, S-03, S-11 |
| 3 | `interface g0/0.60` → `ip access-group ACL_SERVERS_OUT out` | C-06, C-11, S-08 |
| 4 | `interface g0/0.99` → `ip access-group ACL_MGMT_OUT out` | C-10, S-07 |
| 5 | `interface g0/1` → `ip access-group ACL_INTERNET_IN in` | C-07, C-08, S-13 |

**If something legitimate breaks:** `show access-lists` (find which line's counter rose), compare with `05_Security/G6_ACL_Design_and_Validation.pdf`, roll back with `no ip access-group <ACL> <in|out>` on that interface, fix, re-apply. Save **`G6_v9_acls.pkt`**.

## 10. Test scenarios, measurements, final save

1. Run every test in `06_Testing/G6_Test_Procedures.pdf`, record results in `Test_Plan_and_Results.xlsx`, and save screenshots to `07_Screenshots/` using the test ID as file name.
2. Build two saved PDU scenarios in the *Scenario* panel (bottom-right of the Realtime/Simulation pane): rename *Scenario 0* to **SCN-REACH** (all allowed ICMP tests) and create **SCN-ISOLATE** (all blocked ICMP tests). They are stored inside the `.pkt` so the instructor can replay them.
3. Save **`G6_final_segmented.pkt`**, close Packet Tracer, re-open the file and confirm it loads and SCN-REACH replays successfully.

## P0 feasibility log (fill in during the spike)

| ID | Check | Result (Y/N + notes) |
|---|---|---|
| P0-1 | Packet Tracer version and OS | |
| P0-2 | 2960 accepts `line vty 0 15`; 2911 accepts `line vty 0 15` (else use `0 4`) | |
| P0-3 | `crypto key generate rsa general-keys modulus 1024` accepted non-interactively | |
| P0-4 | Named extended ACLs with `established`, `echo`, `echo-reply`, `unreachable` accepted | |
| P0-5 | Server-PT IoT service, web sign-up and Conditions page available | |
| P0-6 | IoT device registers to a Remote Server on another subnet (through a router) | |
| P0-7 | PT-IOT-NM-1W wireless adapter available for Motion Detector and Light | |
| P0-8 | Motion (Alt/Option + mouse), temperature and smoke triggers work as described | |
| P0-9 | IoT devices answer ICMP; Simple PDU can be sent from an IoT device | |
| P0-10 | Simulation-mode Event List shows a per-event *Time (sec)* column | |
| P0-11 | Protocol/port used by IoT registration (Simulation mode, inspect PDU) | |
