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
| Device count | 26+ | **21 mandatory devices (6 infrastructure, 3 servers, 6 user devices, 6 IoT devices)** |

## 2. Scope and objectives

Redesign a medium-sized office network as a smart office with a dedicated IoT segment, access restrictions and validated paths (catalog scope), measured by **reachability, isolation and simulated link delay** (catalog metrics).

- **O1 Reachability:** all legitimate flows succeed (target 100 % of connectivity tests).
- **O2 Isolation:** every forbidden flow is blocked, including a compromised-IoT scenario (target 100 % of security tests; 0 false-allow, 0 false-block).
- **O3 Functional IoT:** three automation scenarios demonstrate sensing → connectivity → processing → actuation → visualization.
- **O4 Cost of segmentation:** simulated delay and hop count of five paths compared with a flat-network baseline.

## 3. Device inventory


| # | Hostname | PT model | VLAN | IP / addressing | Role |
|---|---|---|---|---|---|
| 1 | R-EDGE | Cisco ISR 2911 | - | Subinterfaces .1 + 198.51.100.1 | Router-on-a-stick, DHCP, ACLs, Internet edge |
| 2 | SW-CORE | Cisco 2960-24TT | 99 | 192.168.99.11 | Aggregation; servers |
| 3 | SW-FL1 | Cisco 2960-24TT | 99 | 192.168.99.12 | Access: Admin, Finance, Guest AP |
| 4 | SW-FL2 | Cisco 2960-24TT | 99 | 192.168.99.13 | Access: Eng/IT, IoT |
| 5 | AP-GUEST | AccessPoint-PT | 50 | - (L2 bridge) | SSID OFFICE-GUEST, WPA2-PSK |
| 6 | AP-IOT | AccessPoint-PT | 40 | - (L2 bridge) | SSID OFFICE-IOT, WPA2-PSK |
| 7 | SRV-IOT | Server-PT | 60 | 192.168.60.10 | IoT registration server, automation rules, dashboard |
| 8 | SRV-DNS | Server-PT | 60 | 192.168.60.11 | DNS + intranet HTTP |
| 9 | SRV-INTERNET | Server-PT | - | 198.51.100.10 | Public web server |
| 10 | PC-ADM-01 | PC-PT | 10 | DHCP 192.168.10.21-254 | Administration user |
| 11 | PC-ADM-02 | PC-PT | 10 | DHCP 192.168.10.21-254 | Administration user |
| 12 | PC-FIN-01 | PC-PT | 20 | DHCP 192.168.20.21-254 | Finance/HR user (sensitive) |
| 13 | PC-ENG-01 | PC-PT | 30 | DHCP 192.168.30.21-254 | Engineer (non-admin) |
| 14 | PC-IT-ADMIN | PC-PT | 30 | 192.168.30.10 | IT administrator workstation |
| 15 | LT-GUEST-01 | Laptop-PT + WPC300N | 50 | DHCP 192.168.50.21-254 | Visitor |
| 16 | IOT-MOTION-01 | Motion Detector + PT-IOT-NM-1W | 40 | DHCP 192.168.40.21-254 | S1 sensor |
| 17 | IOT-LIGHT-01 | Light + PT-IOT-NM-1W | 40 | DHCP 192.168.40.21-254 | S1 actuator |
| 18 | IOT-TEMP-01 | Temperature Monitor | 40 | DHCP 192.168.40.21-254 | S2 sensor |
| 19 | IOT-AC-01 | Air Conditioner | 40 | DHCP 192.168.40.21-254 | S2 actuator |
| 20 | IOT-SMOKE-01 | Smoke Detector | 40 | DHCP 192.168.40.21-254 | S3 sensor |
| 21 | IOT-SIREN-01 | Siren | 40 | DHCP 192.168.40.21-254 | S3 actuator |


Optional (only after the core passes):


| Device | PT model | Port | Purpose |
|---|---|---|---|
| IOT-HEAT-01 | Heating Element / Furnace | SW-FL2 Fa0/14 | S2 extension: heat when Temp < 18 C |
| IOT-SPRINK-01 | Fire Sprinkler | SW-FL2 Fa0/15 | S3 extension: sprinkler with siren |
| IOT-RFID-01 + IOT-DOOR-01 | RFID Reader + Door | SW-FL2 Fa0/16-17 | S4 smart door access |


## 4. VLANs and IP addressing


| VLAN | Name | Subnet | Gateway (R-EDGE) | Addressing | Members | Allowed | Restricted |
|---|---|---|---|---|---|---|---|
| 10 | ADMIN | 192.168.10.0/24 | 192.168.10.1 (G0/0.10) | DHCP .21–.254 | PC-ADM-01, PC-ADM-02 | FINANCE-HR, ENG-IT, SRV-DNS (DNS/intranet), Internet | IoT VLAN, SRV-IOT, MGMT, GUEST |
| 20 | FINANCE-HR | 192.168.20.0/24 | 192.168.20.1 (G0/0.20) | DHCP .21–.254 | PC-FIN-01 | ADMIN, ENG-IT, SRV-DNS, Internet | IoT VLAN, SRV-IOT, MGMT, GUEST |
| 30 | ENG-IT | 192.168.30.0/24 | 192.168.30.1 (G0/0.30) | DHCP .21–.254 | PC-ENG-01 (DHCP), PC-IT-ADMIN (static .10) | ADMIN, FINANCE-HR, SRV-DNS, Internet; PC-IT-ADMIN only: MGMT, SRV-IOT, IoT ping | Non-admin hosts: MGMT, SRV-IOT, IoT; all: GUEST |
| 40 | IOT | 192.168.40.0/24 | 192.168.40.1 (G0/0.40) | DHCP .21–.254 | 6 IoT devices (wired + wireless) | DHCP, SRV-IOT only; ICMP echo-replies to PC-IT-ADMIN | ADMIN, FINANCE-HR, ENG-IT, GUEST, MGMT, SRV-DNS, Internet |
| 50 | GUEST | 192.168.50.0/24 | 192.168.50.1 (G0/0.50) | DHCP .21–.254 | LT-GUEST-01 (wireless) | DHCP, gateway ping, DNS on SRV-DNS, Internet | All internal 192.168.0.0/16 |
| 60 | SERVERS | 192.168.60.0/24 | 192.168.60.1 (G0/0.60) | Static | SRV-IOT .10, SRV-DNS .11 | Replies; SRV-IOT to IoT devices | SRV-IOT reachable only by IoT VLAN + PC-IT-ADMIN |
| 99 | MGMT | 192.168.99.0/24 | 192.168.99.1 (G0/0.99) | Static | SW-CORE .11, SW-FL1 .12, SW-FL2 .13 (SVIs) | Replies to PC-IT-ADMIN | Everyone except PC-IT-ADMIN |
| 999 | NATIVE-PARK | — | — | — | Trunk native VLAN; all unused ports (shutdown) | - | Carries no user traffic |
| — | INTERNET (sim.) | 198.51.100.0/24 | 198.51.100.1 (G0/1) | Static | SRV-INTERNET .10 | Return traffic | No inbound sessions |


DHCP pools live on R-EDGE (VLANs 10–50, excluded .1–.20, DNS 192.168.60.11). DNS records on SRV-DNS:


| Name | Final design | Baseline |
|---|---|---|
| intranet.office.local | 192.168.60.11 | 192.168.1.11 |
| iot.office.local | 192.168.60.10 | 192.168.1.10 |
| www.publicweb.test | 198.51.100.10 | 198.51.100.10 |


## 5. Physical cabling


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


![Physical topology](../03_Diagrams/physical_topology.png)

## 6. Switchport plan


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


## 7. Logical design and ACL placement

![Logical design](../03_Diagrams/logical_vlan_design.png)


| ACL | Applied on R-EDGE | Direction | Purpose |
|---|---|---|---|
| ACL_GUEST_IN | GigabitEthernet0/0.50 | in | Guests reach the Internet only (plus DHCP, gateway ping and DNS) |
| ACL_IOT_IN | GigabitEthernet0/0.40 | in | IoT devices may only talk to the IoT server (least privilege; contains a compromised device) |
| ACL_SERVERS_OUT | GigabitEthernet0/0.60 | out | Only IoT devices and the IT admin may reach SRV-IOT; DNS/intranet stay open |
| ACL_MGMT_OUT | GigabitEthernet0/0.99 | out | Only the IT admin workstation reaches switch management addresses |
| ACL_INTERNET_IN | GigabitEthernet0/1 | in | Internet may only send return traffic to the office (no inbound sessions) |
| Standard ACL 10 (VTY-IT-ONLY) | line vty 0 15 (R-EDGE, SW-CORE, SW-FL1, SW-FL2) | in (access-class) | SSH management only from 192.168.30.10 |



| ACL | Interface | Dir. | Line | Rule | Why |
|---|---|---|---|---|---|
| ACL_GUEST_IN | G0/0.50 | in | 10 | `permit udp any any eq 67` | DHCP requests must survive |
| ACL_GUEST_IN | G0/0.50 | in | 20 | `permit icmp 192.168.50.0 0.0.0.255 host 192.168.50.1 echo` | Gateway ping (troubleshooting) |
| ACL_GUEST_IN | G0/0.50 | in | 30 | `permit udp 192.168.50.0 0.0.0.255 host 192.168.60.11 eq 53` | DNS lookups only |
| ACL_GUEST_IN | G0/0.50 | in | 40 | `deny ip 192.168.50.0 0.0.0.255 192.168.0.0 0.0.255.255` | No internal access |
| ACL_GUEST_IN | G0/0.50 | in | 50 | `permit ip 192.168.50.0 0.0.0.255 any` | Internet access |
| ACL_IOT_IN | G0/0.40 | in | 10 | `permit udp any any eq 67` | DHCP |
| ACL_IOT_IN | G0/0.40 | in | 20 | `permit ip 192.168.40.0 0.0.0.255 host 192.168.60.10` | IoT registration/telemetry/control (tighten to observed ports after PT verification) |
| ACL_IOT_IN | G0/0.40 | in | 30 | `permit icmp 192.168.40.0 0.0.0.255 host 192.168.30.10 echo-reply` | Replies to IT admin monitoring pings |
| ACL_IOT_IN | G0/0.40 | in | 40 | `deny ip any any` | Everything else (explicit, shows hit counter) |
| ACL_SERVERS_OUT | G0/0.60 | out | 10 | `permit tcp host 192.168.30.10 host 192.168.60.10 eq 80` | IT admin -> IoT dashboard |
| ACL_SERVERS_OUT | G0/0.60 | out | 20 | `permit icmp host 192.168.30.10 host 192.168.60.10` | IT admin ping to IoT server |
| ACL_SERVERS_OUT | G0/0.60 | out | 30 | `permit ip 192.168.40.0 0.0.0.255 host 192.168.60.10` | IoT devices -> IoT server |
| ACL_SERVERS_OUT | G0/0.60 | out | 40 | `deny ip any host 192.168.60.10` | Nobody else reaches SRV-IOT |
| ACL_SERVERS_OUT | G0/0.60 | out | 50 | `permit ip any any` | DNS + intranet on SRV-DNS |
| ACL_MGMT_OUT | G0/0.99 | out | 10 | `permit ip host 192.168.30.10 192.168.99.0 0.0.0.255` | IT admin management |
| ACL_MGMT_OUT | G0/0.99 | out | 20 | `deny ip any any` | Everyone else |
| ACL_INTERNET_IN | G0/1 | in | 10 | `permit tcp any 192.168.0.0 0.0.255.255 established` | Return TCP traffic (web replies) |
| ACL_INTERNET_IN | G0/1 | in | 20 | `permit icmp any 192.168.0.0 0.0.255.255 echo-reply` | Ping replies |
| ACL_INTERNET_IN | G0/1 | in | 30 | `permit icmp any 192.168.0.0 0.0.255.255 unreachable` | Error messages |
| ACL_INTERNET_IN | G0/1 | in | 40 | `permit icmp any host 198.51.100.1 echo-reply` | Replies to pings from R-EDGE itself |
| ACL_INTERNET_IN | G0/1 | in | 50 | `deny ip any any` | No unsolicited inbound traffic |
| std 10 | line vty 0 15 (all IOS) | in | 10 | `permit host 192.168.30.10` | SSH only from PC-IT-ADMIN |


### Intended policy matrix (ICMP round trip)


| Source \ Dest. | ADMIN | FIN | ENG | ITADM | IOT | GUEST | DNS | IOTSRV | MGMT | INET |
|---|---|---|---|---|---|---|---|---|---|---|
| ADMIN (V10) | ✔ | ✔ | ✔ | ✔ | ✖ | ✖ | ✔ | ✖ | ✖ | ✔ |
| FINANCE-HR (V20) | ✔ | ✔ | ✔ | ✔ | ✖ | ✖ | ✔ | ✖ | ✖ | ✔ |
| ENG (V30, non-admin) | ✔ | ✔ | ✔ | ✔ | ✖ | ✖ | ✔ | ✖ | ✖ | ✔ |
| PC-IT-ADMIN (30.10) | ✔ | ✔ | ✔ | ✔ | ✔ | ✖ | ✔ | ✔ | ✔ | ✔ |
| IOT (V40) | ✖ | ✖ | ✖ | ✖ | ✔ | ✖ | ✖ | ✔ | ✖ | ✖ |
| GUEST (V50) | ✖ | ✖ | ✖ | ✖ | ✖ | ✔ | ✖ | ✖ | ✖ | ✔ |
| SRV-DNS (V60) | ✔ | ✔ | ✔ | ✔ | ✖ | ✖ | ✔ | ✔ | ✖ | ✔ |
| SRV-IOT (V60) | ✖ | ✖ | ✖ | ✔ | ✔ | ✖ | ✔ | ✔ | ✖ | ✖ |
| MGMT (V99) | ✖ | ✖ | ✖ | ✔ | ✖ | ✖ | ✖ | ✖ | ✔ | ✖ |
| Internet | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | — |


**Static ACL verification (analysis of the configuration, not a Packet Tracer run):** 99/99 policy-matrix cells agree with intent; 26/26 modelled test flows agree with their expected outcome; DHCP permitted through every inbound ACL: yes; shadowed ACL lines: 0.

## 8. IoT scenarios


| ID | Scenario | Sensor | Actuator | Link | Rules on SRV-IOT | Trigger |
|---|---|---|---|---|---|---|
| S1 | Motion-based smart lighting | IOT-MOTION-01 | IOT-LIGHT-01 | Wireless (AP-IOT, OFFICE-IOT) | S1_LIGHT_ON: IF IOT-MOTION-01 : On is true THEN Set IOT-LIGHT-01 : Status to On; S1_LIGHT_OFF: IF IOT-MOTION-01 : On is false THEN Set IOT-LIGHT-01 : Status to Off | Hold Alt (Option on macOS) and move the mouse over IOT-MOTION-01 in the workspace |
| S2 | Temperature monitoring and HVAC control | IOT-TEMP-01 | IOT-AC-01 | Wired (SW-FL2 Fa0/10-11) | S2_AC_ON: IF IOT-TEMP-01 : Temperature > 26 (C) THEN Set IOT-AC-01 : On to true; S2_AC_OFF: IF IOT-TEMP-01 : Temperature < 24 (C) THEN Set IOT-AC-01 : On to false | Raise the ambient temperature of the container (Physical view > Environment settings) above 26 C; the running AC then lowers it (closed loop) |
| S3 | Smoke detection and alarm | IOT-SMOKE-01 | IOT-SIREN-01 | Wired (SW-FL2 Fa0/12-13) | S3_SIREN_ON: IF IOT-SMOKE-01 : Alarm is true THEN Set IOT-SIREN-01 : On to true; S3_SIREN_OFF: IF IOT-SMOKE-01 : Alarm is false THEN Set IOT-SIREN-01 : On to false | Increase the smoke level in the environment (Environment settings, or place a smoke-emitting object such as Old Car near the detector and turn it on) |


Version-dependent fallbacks:


| ID | Fallback if the trigger is unavailable in the installed PT version |
|---|---|
| S1 | If the motion gesture is unavailable in the installed PT version, toggle the motion state from the SRV-IOT dashboard and state this in the report |
| S2 | If the environment cannot be edited, temporarily lower the S2_AC_ON threshold below current ambient to demonstrate actuation, and document the change |
| S3 | If smoke cannot be generated, use the dashboard to show live detector state and actuate the siren manually; record as a limitation |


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

34 tests (14 connectivity, 14 security, 6 IoT). Full procedures: `06_Testing/G6_Test_Procedures.pdf`; recording workbook: `06_Testing/Test_Plan_and_Results.xlsx`.


| ID | What is tested | Expected |
|---|---|---|
| C-01 | Same-VLAN (VLAN 10), same switch | Success |
| C-02 | Same-VLAN (VLAN 30), same switch | Success |
| C-03 | Inter-VLAN 10->20 via router-on-a-stick; first hop 192.168.10.1 | Success |
| C-04 | Inter-VLAN 20->30, cross-floor | Success |
| C-05 | Each client receives address in its VLAN, GW .1, DNS 192.168.60.11 | Success |
| C-06 | DNS resolution + intranet HTTP | Success |
| C-07 | Corporate user Internet access | Success |
| C-08 | Guest Internet access (DNS + HTTP through ACL_GUEST_IN) | Success |
| C-09 | IoT registration across VLAN 40 -> 60 | Success |
| C-10 | Authorized SSH management | Success |
| C-11 | IT admin opens IoT dashboard | Success |
| C-12 | Authorized IT-to-IoT monitoring | Success |
| C-13 | Guest gateway reachability | Success |
| C-14 | IoT to IoT server path | Success |
| S-01 | Guest -> Finance denied | Blocked |
| S-02 | Guest -> IoT server denied | Blocked |
| S-03 | Guest -> management denied | Blocked |
| S-04 | IoT -> Finance denied | Blocked |
| S-05 | IoT -> Internet denied (no exfiltration) | Blocked |
| S-06 | IoT -> Admin denied (lateral movement) | Blocked |
| S-07 | Non-admin engineer -> management denied | Blocked |
| S-08 | Finance -> IoT dashboard denied | Blocked |
| S-09 | Admin -> IoT denied (reply dropped by ACL_IOT_IN, stateless) | Blocked |
| S-10 | Admin -> Guest fails (reply dropped by ACL_GUEST_IN: bidirectional isolation) | Blocked |
| S-11 | Guest resolves DNS but intranet HTTP is denied | Blocked |
| S-12 | IoT -> management denied | Blocked |
| S-13 | Internet cannot initiate traffic to the office (ACL_INTERNET_IN) | Blocked |
| S-14 | Each deny line used by S-tests shows non-zero matches | Capture |
| I-01 | Light turns On; Off after motion stops | Success |
| I-02 | AC turns On; Off below 24 C | Success |
| I-03 | Siren turns On; Off when smoke clears | Success |
| I-04 | Remote control works through ACLs | Success |
| I-05 | Packets cross VLAN 40 -> R-EDGE -> VLAN 60 -> back to VLAN 40; note protocol/port | Success |
| I-06 | Devices lose server connection -> proves line 20 is the only IoT permit | Blocked |


Delay paths:


| Path | Source → Destination | Final design path (design) | Hops | Baseline path (design) | Hops | Note |
|---|---|---|---|---|---|---|
| P1 | PC-ADM-01 → PC-ADM-02 | PC-ADM-01 › SW-FL1 › PC-ADM-02 | 1 | PC-ADM-01 › SW-FL1 › PC-ADM-02 | 1 | Intra-VLAN, same switch |
| P2 | PC-ADM-01 → PC-FIN-01 | PC-ADM-01 › SW-FL1 › SW-CORE › R-EDGE › SW-CORE › SW-FL1 › PC-FIN-01 | 5 | PC-ADM-01 › SW-FL1 › PC-FIN-01 | 1 | Inter-VLAN hairpin through router-on-a-stick |
| P3 | PC-ADM-01 → PC-ENG-01 | PC-ADM-01 › SW-FL1 › SW-CORE › R-EDGE › SW-CORE › SW-FL2 › PC-ENG-01 | 5 | PC-ADM-01 › SW-FL1 › SW-CORE › SW-FL2 › PC-ENG-01 | 3 | Cross-floor |
| P4 | IOT-TEMP-01 → SRV-IOT | IOT-TEMP-01 › SW-FL2 › SW-CORE › R-EDGE › SW-CORE › SRV-IOT | 4 | IOT-TEMP-01 › SW-FL2 › SW-CORE › SRV-IOT | 2 | IoT telemetry path |
| P5 | LT-GUEST-01 → SRV-INTERNET | LT-GUEST-01 › AP-GUEST › SW-FL1 › SW-CORE › R-EDGE › SRV-INTERNET | 4 | LT-GUEST-01 › AP-GUEST › SW-FL1 › SW-CORE › R-EDGE › SRV-INTERNET | 4 | Wireless guest to Internet |


## 10. Test credentials (simulation only)


| Item | Test value (simulation only) |
|---|---|
| Device user / secret | netadmin / G6admin |
| Enable secret | G6enable |
| Guest Wi-Fi | OFFICE-GUEST / Guest2026! |
| IoT Wi-Fi | OFFICE-IOT / IoTsecure26 |
| IoT server account | iotadmin / G6iot2026 |


## 11. Acceptance criteria

1. `G6_final_segmented.pkt` and `G6_baseline_flat.pkt` open without errors in the target Packet Tracer version.
2. All 21 devices present and named as above; `show vlan brief`, `show interfaces trunk`, `show ip interface brief` match sections 4–6.
3. DHCP clients receive correct addresses; DNS names resolve.
4. All 6 IoT devices registered on SRV-IOT; S1–S3 rules fire (or a documented fallback is used).
5. Every connectivity test succeeds and every security test is blocked — or each deviation is documented with root cause.
6. `show access-lists` shows matches on every deny line exercised by security tests.
7. Measured values are recorded in `Test_Plan_and_Results.xlsx`; every number in the report and slides traces to it.
8. No fabricated screenshots, outputs or results anywhere in the submission.
