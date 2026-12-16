<div class="title">

# Office Network Design Using Cisco Packet Tracer

### A Segmented Smart-Office Network with IoT Isolation, ACL Enforcement and Measurable Validation

**SENG423 Internet of Things — Course Project Report**<br>
Implementation Track · Topic Area: IoT Network Design · Catalog item O06 · Group 6

Ankara Yıldırım Beyazıt University, Department of Software Engineering


| Student ID | Presentation role | Main responsibility |
|---|---|---|
| 22050911039 | Presenter 1 | Problem, objectives, scenario, architecture |
| 22050911032 | Presenter 2 | VLANs, addressing, services, IoT, ACL security |
| 22050951007 | Presenter 3 | Testing, results, demonstration, limitations, conclusion |


December 2026

</div>

**Status of results.** Both networks were built and measured in Cisco Packet Tracer 9.0.1 on 2026-12-09: the flat baseline and the final segmented design (`01_PacketTracer/`). Every result in Section 6 was observed in Packet Tracer and is backed by a screenshot or CLI capture. No experimental value in this report has been estimated or invented. Deviations from the planned procedure are stated where they occur.

<div class="pb"></div>

## Abstract

Office networks increasingly host Internet of Things (IoT) devices such as occupancy sensors, environmental monitors and fire-safety equipment. When these devices share a flat network with corporate users, a single compromised sensor can reach sensitive systems, as large IoT botnets have demonstrated. This project redesigns a medium-sized office network in Cisco Packet Tracer as a segmented smart office: six functional segments plus a management VLAN, router-on-a-stick inter-VLAN routing, router-hosted DHCP, DNS and intranet services, separate guest and IoT wireless networks, an IoT registration server that runs automation rules, and five least-privilege extended access control lists (ACLs). Three IoT scenarios — motion-based lighting, temperature-driven air conditioning and smoke-triggered alarm — implement the full sensing, connectivity, processing, actuation and visualization chain across VLAN boundaries. The evaluation methodology compares the segmented design with a flat-network baseline on reachability, isolation and simulated link delay using 34 tests (14 connectivity, 14 security, 6 IoT) and five delay paths. A static analysis of the ACL configuration, which evaluates every request and reply against the rules, already confirms that the configuration matches the intended 99-cell policy matrix and found one design gap (unsolicited inbound Internet traffic) that was corrected before simulation. In Packet Tracer:

- the final design passed all 34 tests;
- 0 of the 13 attack flows was isolated in the flat baseline, and all 13 were blocked in the final design;
- segmentation added exactly one simulated hop delay (1 ms) per extra router traversal, with no measurable change in ping RTT on wired paths.

**Keywords:** IoT network segmentation, VLAN, access control list, router-on-a-stick, Cisco Packet Tracer, smart office.

## 1. Introduction

### 1.1 Problem

A typical small or medium office network places every device — staff computers, printers, visitor laptops and, increasingly, IoT devices — in one broadcast domain and one IP subnet. Such a flat network is simple to operate but provides no internal boundaries: any device can reach any other. IoT devices are a particular concern because they often ship with weak default credentials, receive infrequent updates and cannot run endpoint security software [7], [8]. The Mirai botnet showed the consequence at Internet scale: simple credential guessing compromised hundreds of thousands of low-end IoT devices that were then used for large distributed denial-of-service attacks [12], [13]. Inside an office, the same weakness means a compromised sensor could be used to reach finance and HR systems or management interfaces.

The course catalog assigns this project the scope *"Redesign office network with IoT VLANs, sensors and access restrictions; validate paths"* with the metrics *reachability, isolation and simulated link delay*, and notes that the topic *"needs explicit IoT integration"*. The problem addressed is therefore: **how can an office network be designed so that IoT devices deliver useful automation while being strictly isolated from sensitive systems, and how can this be demonstrated and measured in a simulation environment?**

### 1.2 Objectives

| ID | Objective | Measurable target |
|---|---|---|
| O1 | Reachability of all legitimate flows | 100 % of connectivity tests succeed |
| O2 | Isolation of guest, IoT, management and Internet boundaries, including a compromised-IoT scenario | 100 % of security tests blocked; 0 false-allow; 0 false-block |
| O3 | Functional IoT automation across segments | 3 scenarios demonstrate sensing → connectivity → processing → actuation → visualization |
| O4 | Quantify the cost of segmentation | Simulated delay and hop count of 5 paths, segmented vs. flat baseline |

### 1.3 Contributions

1. A complete, reproducible smart-office design with 21 mandatory devices (6 infrastructure, 3 servers, 6 user devices, 6 IoT devices), generated from one machine-readable specification so that configurations, tables, diagrams and tests cannot drift apart.
2. A least-privilege ACL architecture that separates *what risky segments may send* (inbound ACLs) from *who may reach sensitive destinations* (outbound ACLs), reviewed for stateless reply traffic.
3. A static ACL verification tool that evaluates every flow in both directions against the configuration; it confirmed the policy and exposed one gap (inbound Internet sessions) that was fixed by adding `ACL_INTERNET_IN`.
4. An IoT design in which every automation crosses the router and its ACLs, plus a compromised-device containment test and an ACL negative-control test.
5. An evaluation method based on a flat-network baseline, saved replayable Packet Tracer scenarios and a results workbook that computes the metrics automatically.

## 2. Background and Related Work

### 2.1 VLANs and 802.1Q trunking

IEEE 802.1Q defines virtual LANs: a switch port is assigned to a VLAN, and frames carried between switches on a trunk receive a four-byte tag that identifies their VLAN [1]. Each VLAN is a separate broadcast domain and, in practice, a separate IP subnet. VLANs alone do not enforce security between segments; they force inter-segment traffic through a Layer-3 device where it can be filtered. Good practice includes moving the native (untagged) VLAN away from VLAN 1, allowing only required VLANs on trunks and placing unused ports in an unused VLAN in a shutdown state — all applied in this design.

### 2.2 Inter-VLAN routing options

Three common options exist: (a) a separate router interface per VLAN, which does not scale; (b) **router-on-a-stick**, one router interface carrying all VLANs as 802.1Q subinterfaces; and (c) a Layer-3 switch with switched virtual interfaces (SVIs). Option (c) offers higher throughput in hardware, whereas (b) concentrates all inter-VLAN traffic on one link but keeps routing, DHCP and ACLs in one easily inspected device. For a simulation-based project that values reproducibility and clear ACL placement, router-on-a-stick on an ISR 2911 was chosen; the throughput trade-off is discussed in Section 7.

### 2.3 Address management and naming

DHCP assigns addresses, default gateways and DNS servers automatically [2]; DNS maps names to addresses [3]. Internal subnets use private RFC 1918 space [4]; the simulated Internet uses the RFC 5737 documentation range 198.51.100.0/24 so that no real public address appears in the design [5].

### 2.4 Packet filtering and access control lists

Packet filters permit or deny traffic based on header fields; NIST SP 800-41 describes them as the most basic firewall technology and recommends a default-deny policy with explicitly permitted traffic [6]. Cisco extended ACLs match protocol, source, destination and ports, are evaluated top-down with first-match semantics and end with an implicit deny. They are **stateless**: each reply is a new packet that must itself be permitted. This property drives several design decisions in Section 4.6. The `established` keyword offers a limited approximation of state for TCP by matching only packets with the ACK or RST flag set.

### 2.5 IoT security guidance and segmentation

NISTIR 8228 identifies device security, data security and privacy as the risk-mitigation goals for IoT and notes that IoT devices often lack the capabilities of conventional IT devices [7]. NIST SP 800-213 guides organisations in defining IoT device cybersecurity requirements and stresses that network-level protections compensate for missing device capabilities [8]. ENISA's baseline recommendations for IoT similarly list network segmentation and least-privilege communication among their security measures [10]. The zero-trust model in NIST SP 800-207 argues that no implicit trust should be granted based on network location [9]. The IETF Manufacturer Usage Description (MUD) specification goes further by letting a device declare the communication it needs so that the network can enforce exactly that [11]; our IoT ACL implements the same idea manually: each IoT device may reach only the IoT server.

### 2.6 Comparison of approaches

| Approach | Isolation | Complexity | Packet Tracer support | Used here |
|---|---|---|---|---|
| Flat network (one subnet) | None | Lowest | Full | Baseline only |
| VLANs without ACLs | Broadcast isolation only; routing reaches everything | Low | Full | — |
| VLANs + router-on-a-stick + ACLs | Policy-controlled per segment | Medium | Full | **Yes** |
| VLANs + Layer-3 switch + ACLs | As above, higher throughput | Medium | Partial on some models | Alternative |
| Stateful firewall / zone-based policy | Strong, stateful | High | Limited | Future work |
| MUD / 802.1X dynamic policy | Per-device, automated | High | Not supported | Future work |

### 2.7 Cisco Packet Tracer

Cisco Packet Tracer is Cisco Networking Academy's network simulation tool [14]. It simulates IOS routers and switches, end devices, wireless networks and a library of IoT "smart things" that can register to an IoT server and be automated with conditions. It provides a Realtime mode and a Simulation mode in which individual packets and their timing can be inspected. Its timing is produced by a simulation model, which limits how delay results can be interpreted (Section 7).

<div class="pb"></div>

## 3. Requirements

| Type | Requirement |
|---|---|
| Functional | Six functional segments (Administration, Finance/HR, Engineering/IT, Guest, IoT, Servers) plus management |
| Functional | Automatic addressing (DHCP) for clients; name resolution (DNS); intranet and simulated Internet web access |
| Functional | Guest and IoT wireless networks with WPA2-PSK |
| Functional | At least three IoT automation scenarios with monitoring by IT |
| Security | Guests reach only the Internet; IoT devices reach only the IoT server; only the IT admin manages devices and the IoT platform; no inbound Internet sessions |
| Operational | SSH-only device management; reproducible configuration; descriptive naming |
| Evaluation | Reachability, isolation and simulated delay, compared with a flat baseline |
| Constraint | Cisco Packet Tracer only; no physical hardware; minimal complexity consistent with the goals |

## 4. System Design and Methodology

### 4.1 Architecture overview

The design uses 21 mandatory devices (6 infrastructure, 3 servers, 6 user devices, 6 IoT devices). A tree topology without Layer-2 loops connects a core switch to two floor access switches; R-EDGE performs all routing, DHCP and filtering and connects directly to a simulated Internet web server.

![Physical topology](../03_Diagrams/physical_topology.png)

**Design decisions and alternatives**

| Decision | Choice | Reason | Alternative considered |
|---|---|---|---|
| Inter-VLAN routing | Router-on-a-stick (ISR 2911) | Reliable DHCP, named ACLs and counters in PT; single point of policy | Layer-3 switch SVIs |
| DHCP | Router-hosted pools | No relay (`ip helper-address`) dependency | DHCP server in VLAN 60 |
| IoT platform | Server-PT IoT service in server VLAN | Forces IoT traffic across the router and ACLs | Home gateway inside the IoT VLAN |
| Wireless | Two AccessPoint-PT, one SSID each | One SSID per AP in PT; maps cleanly to one VLAN | Wireless LAN controller |
| Internet | Directly connected server, no NAT, inbound ACL | Minimum complexity; ACL makes inbound policy explicit | ISP router + NAT |
| IT admin identity | Static host 192.168.30.10 | ACLs can distinguish administrators from engineers | Whole VLAN 30 privileged |

### 4.2 Device inventory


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


### 4.3 VLAN and IP addressing plan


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


All internal subnets are /24 for readability and are non-overlapping. Addresses .1–.20 are excluded from every DHCP pool (gateway and static range).

### 4.4 Logical design

![Logical design](../03_Diagrams/logical_vlan_design.png)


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


### 4.5 Network services and management

- **DHCP** pools for VLANs 10–50 on R-EDGE, DNS server 192.168.60.11.
- **DNS** records on SRV-DNS:


| Name | Final design | Baseline |
|---|---|---|
| intranet.office.local | 192.168.60.11 | 192.168.1.11 |
| iot.office.local | 192.168.60.10 | 192.168.1.10 |
| www.publicweb.test | 198.51.100.10 | 198.51.100.10 |


- **Wireless:** `OFFICE-GUEST` (AP-GUEST, VLAN 50) and `OFFICE-IOT` (AP-IOT, VLAN 40), WPA2-PSK with AES.
- **Management:** VLAN 99 SVIs on all switches; SSH version 2 only, local user, standard ACL 10 on all VTY lines permitting only 192.168.30.10; `service password-encryption`; login banner; unused ports shut down.

### 4.6 Security architecture


| ACL | Applied on R-EDGE | Direction | Purpose |
|---|---|---|---|
| ACL_GUEST_IN | GigabitEthernet0/0.50 | in | Guests reach the Internet only (plus DHCP, gateway ping and DNS) |
| ACL_IOT_IN | GigabitEthernet0/0.40 | in | IoT devices may only talk to the IoT server (least privilege; contains a compromised device) |
| ACL_SERVERS_OUT | GigabitEthernet0/0.60 | out | Only IoT devices and the IT admin may reach SRV-IOT; DNS/intranet stay open |
| ACL_MGMT_OUT | GigabitEthernet0/0.99 | out | Only the IT admin workstation reaches switch management addresses |
| ACL_INTERNET_IN | GigabitEthernet0/1 | in | Internet may only send return traffic to the office (no inbound sessions) |
| Standard ACL 10 (VTY-IT-ONLY) | line vty 0 15 (R-EDGE, SW-CORE, SW-FL1, SW-FL2) | in (access-class) | SSH management only from 192.168.30.10 |


Rules:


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


Intended policy (ICMP round trip; ✔ allowed, ✖ blocked):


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


Because ACLs are stateless, every permitted conversation was checked in both directions. Two consequences are intended and documented: (1) a corporate host cannot ping a guest device, because the guest's reply is denied inbound on G0/0.50 (bidirectional isolation); (2) only PC-IT-ADMIN can ping IoT devices, because `ACL_IOT_IN` permits echo-replies only towards 192.168.30.10.

### 4.7 IoT design

![IoT pipeline](../03_Diagrams/iot_dataflow.png)


| ID | Scenario | Sensor | Actuator | Link | Rules on SRV-IOT | Trigger |
|---|---|---|---|---|---|---|
| S1 | Motion-based smart lighting | IOT-MOTION-01 | IOT-LIGHT-01 | Wireless (AP-IOT, OFFICE-IOT) | S1_LIGHT_ON: IF IOT-MOTION-01 : On is true THEN Set IOT-LIGHT-01 : Status to On; S1_LIGHT_OFF: IF IOT-MOTION-01 : On is false THEN Set IOT-LIGHT-01 : Status to Off | Hold Alt (Option on macOS) and move the mouse over IOT-MOTION-01 in the workspace |
| S2 | Temperature monitoring and HVAC control | IOT-TEMP-01 | IOT-AC-01 | Wired (SW-FL2 Fa0/10-11) | S2_AC_ON: IF IOT-TEMP-01 : Temperature > 26 (C) THEN Set IOT-AC-01 : On to true; S2_AC_OFF: IF IOT-TEMP-01 : Temperature < 24 (C) THEN Set IOT-AC-01 : On to false | Raise the ambient temperature of the container (Physical view > Environment settings) above 26 C; the running AC then lowers it (closed loop) |
| S3 | Smoke detection and alarm | IOT-SMOKE-01 | IOT-SIREN-01 | Wired (SW-FL2 Fa0/12-13) | S3_SIREN_ON: IF IOT-SMOKE-01 : Alarm is true THEN Set IOT-SIREN-01 : On to true; S3_SIREN_OFF: IF IOT-SMOKE-01 : Alarm is false THEN Set IOT-SIREN-01 : On to false | Increase the smoke level in the environment (Environment settings, or place a smoke-emitting object such as Old Car near the detector and turn it on) |


The rules engine is deliberately placed in the server VLAN rather than inside the IoT VLAN so that every sensor report and every actuator command crosses R-EDGE. This makes the IoT integration part of the network design and allows the ACLs to prove that the IoT segment can reach only what the automation needs.

Several IoT features are version-dependent in Packet Tracer (wireless IoT adapter, trigger gestures, environment editing, registration port). Each has a documented fallback:


| ID | Fallback if the trigger is unavailable in the installed PT version |
|---|---|
| S1 | If the motion gesture is unavailable in the installed PT version, toggle the motion state from the SRV-IOT dashboard and state this in the report |
| S2 | If the environment cannot be edited, temporarily lower the S2_AC_ON threshold below current ambient to demonstrate actuation, and document the change |
| S3 | If smoke cannot be generated, use the dashboard to show live detector state and actuate the siren manually; record as a limitation |


### 4.8 Evaluation methodology

1. **Baseline:** the same physical network configured as one flat subnet (192.168.1.0/24) without VLANs or ACLs.
2. **Tests:** 34 tests (14 connectivity, 14 security, 6 IoT), each with source, destination, operation, expected outcome and required evidence.
3. **Metrics:** reachability rate, isolation rate (final and baseline), IoT functional success, policy errors, ACL hit counts, simulated delay and hop count per path, Realtime ping RTT and loss.
4. **Delay paths** (device sequences derived from the design):


| Path | Source → Destination | Final design path (design) | Hops | Baseline path (design) | Hops | Note |
|---|---|---|---|---|---|---|
| P1 | PC-ADM-01 → PC-ADM-02 | PC-ADM-01 › SW-FL1 › PC-ADM-02 | 1 | PC-ADM-01 › SW-FL1 › PC-ADM-02 | 1 | Intra-VLAN, same switch |
| P2 | PC-ADM-01 → PC-FIN-01 | PC-ADM-01 › SW-FL1 › SW-CORE › R-EDGE › SW-CORE › SW-FL1 › PC-FIN-01 | 5 | PC-ADM-01 › SW-FL1 › PC-FIN-01 | 1 | Inter-VLAN hairpin through router-on-a-stick |
| P3 | PC-ADM-01 → PC-ENG-01 | PC-ADM-01 › SW-FL1 › SW-CORE › R-EDGE › SW-CORE › SW-FL2 › PC-ENG-01 | 5 | PC-ADM-01 › SW-FL1 › SW-CORE › SW-FL2 › PC-ENG-01 | 3 | Cross-floor |
| P4 | IOT-TEMP-01 → SRV-IOT | IOT-TEMP-01 › SW-FL2 › SW-CORE › R-EDGE › SW-CORE › SRV-IOT | 4 | IOT-TEMP-01 › SW-FL2 › SW-CORE › SRV-IOT | 2 | IoT telemetry path |
| P5 | LT-GUEST-01 → SRV-INTERNET | LT-GUEST-01 › AP-GUEST › SW-FL1 › SW-CORE › R-EDGE › SRV-INTERNET | 4 | LT-GUEST-01 › AP-GUEST › SW-FL1 › SW-CORE › R-EDGE › SRV-INTERNET | 4 | Wireless guest to Internet |


5. **Procedure:** warm-up ping, Simulation mode with ICMP filter, Event List timing, screenshot, then 100-ping Realtime statistics. Full steps: `06_Testing/G6_Test_Procedures.pdf`.

<div class="pb"></div>

## 5. Implementation

### 5.1 Single source of truth

All design data (devices, VLANs, links, switchports, ACLs, IoT rules, tests and paths) is encoded in one specification file. Generator scripts produce the IOS configurations, spreadsheets, diagrams and the tables in this report from it. This removes copy errors between documents and makes design changes repeatable.

### 5.2 Configuration artefacts (completed)

| Artefact | Content |
|---|---|
| `02_Configs/final/R-EDGE.txt` | Subinterfaces, DHCP pools, Internet link, 5 extended ACLs, ACL application, SSH/VTY hardening |
| `02_Configs/final/SW-CORE.txt`, `SW-FL1.txt`, `SW-FL2.txt` | VLANs, trunks, access ports, parking, VLAN 99 SVI, SSH |
| `02_Configs/final/ACLs_R-EDGE.txt` | ACLs alone, with per-line explanations, for incremental application |
| `02_Configs/baseline/*.txt` | Flat comparison network |
| `02_Configs/End_Device_IP_Settings.txt` | Static hosts, DNS records, Wi-Fi and IoT account settings |
| GUI and IoT guides | Step-by-step Packet Tracer construction |

Excerpt (R-EDGE subinterface and IoT ACL):

```
interface GigabitEthernet0/0.40
 description GW-VLAN40-IOT
 encapsulation dot1Q 40
 ip address 192.168.40.1 255.255.255.0
 ip access-group ACL_IOT_IN in
!
ip access-list extended ACL_IOT_IN
 permit udp any any eq 67
 permit ip 192.168.40.0 0.0.0.255 host 192.168.60.10
 permit icmp 192.168.40.0 0.0.0.255 host 192.168.30.10 echo-reply
 deny ip any any
```

### 5.3 Build phases

| Phase | Work | Status |
|---|---|---|
| P0 | Install Packet Tracer; feasibility spike (IoT registration across VLANs, wireless IoT, triggers, CLI syntax) | Done — `P0_Feasibility_Log.md` |
| P1 | Place 21 devices and cable; configure flat baseline; run baseline tests | Done — `G6_baseline_flat.pkt` |
| P2 | VLANs, trunks, parking | Done |
| P3 | Router-on-a-stick, DHCP | Done — `versions/G6_v4_vlans_routing.pkt` |
| P4 | DNS, intranet, simulated Internet | Done |
| P5 | Guest and IoT Wi-Fi | Done — `versions/G6_v6_services_wifi.pkt` |
| P6 | IoT registration and conditions | Done — `versions/G6_v8_iot.pkt` |
| P7 | SSH management hardening | Done |
| P8 | ACLs applied one at a time with regression tests | Done — `versions/G6_v9_acls.pkt`, `show_outputs/ACLSTEP_*` |
| P9 | Tests, measurements, screenshots | Done — `G6_final_segmented.pkt`, workbook, `07_Screenshots/` |

### 5.4 Static verification of the ACL design (completed)

A verification program models R-EDGE's interfaces and evaluates every request and its reply against the ACLs with IOS semantics (top-down first match, implicit deny, `established` for TCP replies, VTY access-class for SSH). This is a design-verification step, not a simulation.

**Static ACL verification (analysis of the configuration, not a Packet Tracer run):** 99/99 policy-matrix cells agree with intent; 26/26 modelled test flows agree with their expected outcome; DHCP permitted through every inbound ACL: yes; shadowed ACL lines: 0.

The checker was itself validated by mutation testing: deliberately removing `ACL_INTERNET_IN`, removing the IT-admin echo-reply line or removing the guest DHCP line each produced the expected detected failure. During development the analysis exposed a real gap: with no NAT and no inbound filter, SRV-INTERNET could initiate traffic to every internal host. `ACL_INTERNET_IN` was added, and test S-13 verifies it.

<div class="pb"></div>

## 6. Experimental Evaluation

All results in this section were observed in Cisco Packet Tracer 9.0.1 (macOS) on 2026-12-09 and are copied from `06_Testing/Test_Plan_and_Results.xlsx`. Every value is backed by a screenshot in `07_Screenshots/` or a CLI/console capture in `06_Testing/show_outputs/`. The baseline (`G6_baseline_flat.pkt`, one flat 192.168.1.0/24 network, no VLANs or ACLs) and the final design (`G6_final_segmented.pkt`) were both saved by Packet Tracer and re-opened successfully. In the final file the saved scenario SCN-REACH replays 7/7 *Successful*; two PDUs needed a second fire right after loading while ARP caches filled.

The five ACLs were applied one at a time. After each one a 12-path regression was re-run (`show_outputs/ACLSTEP_*`): each ACL blocked exactly its intended flow and every allowed path kept working.

### 6.1 Connectivity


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


### 6.2 Security and isolation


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


Each blocked flow fails because of the ACL line named in the workbook notes. For S-09 and S-10 the request is delivered, but the reply is dropped on its way back (`ACL_IOT_IN`, `ACL_GUEST_IN`), so the ping fails as intended. In the flat baseline the same 13 source/destination pairs were measured, and **none was isolated**.

### 6.3 IoT functionality


| ID | Source → Destination | Operation | Description | Expected | Static check | PT result |
|---|---|---|---|---|---|---|
| I-01 | IOT-MOTION-01 → IOT-LIGHT-01 | Trigger motion (Alt/Option + mouse over sensor) | Light turns On; Off after motion stops | Success | not modelled | **PASS** — SUCCESS - motion state 0->1, IOT-LIGHT-01 state 0->2 (On); light Off again ~5 s after motion stopped (S1_LIGHT_OFF) |
| I-02 | IOT-TEMP-01 → IOT-AC-01 | Raise ambient temperature > 26 C | AC turns On; Off below 24 C | Success | not modelled | **PASS** — SUCCESS - ambient raised to ~42 C: dashboard AC On=green at 41.2 C; at 23.2 C (<24) AC On=red (Off) |
| I-03 | IOT-SMOKE-01 → IOT-SIREN-01 | Raise smoke level | Siren turns On; Off when smoke clears | Success | not modelled | **PASS** — SUCCESS - smoke 52 %: detector Alarm=true and IOT-SIREN-01 On; at 37.7 % Alarm=false and siren Off |
| I-04 | PC-IT-ADMIN → SRV-IOT | Toggle IOT-LIGHT-01 from dashboard | Remote control works through ACLs | Success | not modelled | **PASS** — SUCCESS - dashboard Status=On changed IOT-LIGHT-01 state 0->2 and canvas lamp lit |
| I-05 | IOT-MOTION-01 → SRV-IOT | Simulation mode: capture events while triggering S1 | Packets cross VLAN 40 -> R-EDGE -> VLAN 60 -> back to VLAN 40; note protocol/port | Success | not modelled | **PASS** — SUCCESS - IoT TCP path IOT-MOTION-01 > AP-IOT > SW-FL2 > SW-CORE > R-EDGE > SW-CORE > SRV-IOT, then SRV-IOT > ... > R-EDGE > ... > AP-IOT > IOT-LIGHT-01 (0.000-0.017 s); TCP dst port 31000 |
| I-06 | R-EDGE → - | Negative control: remove ACL_IOT_IN line 20, re-test, then restore | Devices lose server connection -> proves line 20 is the only IoT permit | Blocked | not modelled | **PASS** — BLOCKED as expected - with line 20 removed motion detected but light stayed Off, deny counter 32->127, dashboard device list empty; after restoring the ACL all 6 devices green and S1 works again |


**IoT observations.**

- I-05 shows the registration and control traffic is **TCP, server port 31000**. The traffic crosses R-EDGE twice (VLAN 40 → VLAN 60 → VLAN 40), so it passes `ACL_IOT_IN` line 20 and `ACL_SERVERS_OUT` line 30.
- In I-06, line 20 was removed. The motion sensor still detected motion but the light stayed off, the deny counter rose from 32 to 127, and the dashboard device list became empty. This proves line 20 is the only permit that IoT traffic uses.
- Restoring the ACL brought all six devices back.

**Deviations, recorded in the workbook:**

1. **I-02/I-03 triggers.** Temperature and smoke were raised through Packet Tracer's scripting interface (`Environment.setManualAdjustment` on the room container), not by clicking the *Environment* window. The effect on the sensors is the same.
2. **Smoke threshold.** The smoke detector alarmed at about 50 % smoke. A first attempt at 40 % did not trigger it.
3. **I-04 and rule S1_LIGHT_OFF.** While motion = false, rule S1_LIGHT_OFF immediately overrides a manual dashboard command. I-04 was therefore run with that rule disabled, and the rule was re-enabled afterwards.

### 6.4 Summary metrics


| Metric | Baseline (flat) | Final (segmented) | Evidence |
|---|---|---|---|
| Reachability rate (C-tests) | not measured (only the S-pairs were re-run on the baseline) | 14/14 (100%) | Final Design Tests sheet |
| Isolation rate (S-01…S-13) | 0/13 isolated (0%) | 13/13 (100%) | Baseline Isolation Tests / Final Design Tests |
| IoT functional success (I-tests) | n/a | 6/6 (100%) | Final Design Tests sheet |
| Simulated one-way delay P1–P5 | P1 0.002 s, P2 0.002 s, P3 0.004 s, P4 0.003 s, P5 0.005 s | P1 0.002 s, P2 0.006 s, P3 0.006 s, P4 0.005 s, P5 0.005 s | Delay & RTT sheet, Q-Px-*.png |
| Ping RTT min/avg/max, loss (100 pings) | P1 0/0/29 ms, 0%; P2 0/3/66 ms, 0%; P3 0/1/26 ms, 0%; P5 6/161/587 ms, 0% | P1 0/1/25 ms, 0%; P2 0/1/27 ms, 0%; P3 0/0/19 ms, 0%; P5 13/27/105 ms, 0% | show_outputs/BASE_Px_ping100.txt, FINAL_Px_ping100.txt |
| ACL deny-line hit counts | n/a | GUEST 43, SERVERS 21, MGMT 18, INTERNET 7, IOT 127 (before I-06 restore) | FINAL_S-14_R-EDGE_show_access-lists.txt, FINAL_I-06_2_retest.txt |


### 6.5 Simulated delay

Simulation mode used *Constant Delay* (Packet Tracer default, about 1 ms per hop) with an ICMP-only filter. The time is read from the Event List (*Time(sec)*) when the echo request reaches the destination (one-way) and when the reply returns (round trip). ARP caches were warm. RTT is from 100 Realtime pings (`ping -n 100`), with 0 % loss on every path.

| Path | Hops baseline → final (design) | Baseline one-way / RTT (sim.) | Final one-way / RTT (sim.) | Baseline ping avg (min/max) | Final ping avg (min/max) |
|---|---|---|---|---|---|
| P1 ADM-01 → ADM-02 | 1 → 1 | 0.002 / 0.004 s | 0.002 / 0.004 s | 0 ms (0/29) | 1 ms (0/25) |
| P2 ADM-01 → FIN-01 | 1 → 5 | 0.002 / 0.004 s | 0.006 / 0.012 s | 3 ms (0/66) | 1 ms (0/27) |
| P3 ADM-01 → ENG-01 | 3 → 5 | 0.004 / 0.008 s | 0.006 / 0.012 s | 1 ms (0/26) | 0 ms (0/19) |
| P4 IOT-TEMP-01 → SRV-IOT | 2 → 4 | 0.003 / 0.006 s | 0.005 / 0.010 s | n/a (no IoT prompt) | n/a |
| P5 LT-GUEST-01 → SRV-INTERNET | 4 → 4 | 0.005 / 0.010 s | 0.005 / 0.010 s | 161 ms (6/587) | 27 ms (13/105) |

The observed device paths match the design paths. The simulated time grows by exactly 1 ms for each extra hop: the inter-VLAN hairpin through R-EDGE adds 4 ms one-way to P2 (+2 ms to P3 and P4), while P1 and P5 are unchanged.

Realtime ping averages stay at the noise level of the simulator (0–3 ms) on wired paths, so segmentation adds no measurable RTT there. The wireless guest path (P5) varies most; its lower average in the final file reflects run-to-run variation of the wireless model, not an effect of the design.

### 6.6 Evidence checklist

| Evidence | File |
|---|---|
| Topology screenshot (final; the baseline uses the same devices and cabling) | `07_Screenshots/topology_final.png`, `REOPEN_G6_baseline_flat.png` |
| `show vlan brief`, `show interfaces trunk`, `show ip interface brief`, `show ip dhcp binding`, `show access-lists` | `06_Testing/show_outputs/` |
| Test screenshots C-xx, S-xx, I-xx, Q-xx | `07_Screenshots/` |
| SCN-REACH and SCN-ISOLATE PDU lists; replay after re-opening | `07_Screenshots/SCN-REACH.png`, `SCN-ISOLATE.png`, `SCN-ISOLATE_b.png`, `REOPEN_SCN-REACH_refire.png` |
| Delay captures, IoT and ACL-step evidence | `07_Screenshots/Q-P*-base*.png`, `Q-P*-final*.png`, `I-0*.png`; `06_Testing/show_outputs/ACLSTEP_*`, `FINAL_*`, `BASE_*` |

## 7. Discussion

**Expected trade-offs.** Router-on-a-stick sends all inter-VLAN traffic over one router link twice (in and out), so it adds hops and would limit throughput on real hardware; a Layer-3 switch would remove this hairpin. The design accepts this cost because the policy is concentrated in one inspectable device and because the simulation does not model link saturation in a meaningful way.

**Stateless filtering.** Extended ACLs are not a stateful firewall. The `established` keyword trusts TCP flags, and ICMP replies are allowed by type, so a crafted packet could pass. A production network would use a stateful firewall or zone-based policy; ACLs are appropriate here because they are supported by Packet Tracer and make every decision visible.

**Intra-VLAN traffic.** Router ACLs do not filter traffic between two devices in the same VLAN (for example IoT to IoT). Private VLANs or port-based ACLs would be needed to isolate devices from each other.

**Limitations.**

- Packet Tracer's timing is a model; delay results can only support relative comparisons.
- Several IoT features depend on the Packet Tracer version. No documented fallback was needed; the deviations that were made are listed in Section 6.3.
- `ACL_IOT_IN` line 20 still permits all IP to SRV-IOT. Simulation mode showed that registration and control use TCP 31000, so the line could be tightened to `eq 31000` (not done in the submitted file).
- Temperature and smoke were triggered through Packet Tracer's scripting interface rather than its GUI (Section 6.3).

**Threats to validity.** The static analysis used representative IP addresses for DHCP clients. The leases actually issued in Packet Tracer are recorded under test C-05. Results from a simulator may differ from real devices.

## 8. Conclusion and Future Work

The project delivers a complete segmented smart-office design whose IoT integration is a genuine network pipeline rather than decoration. All configurations, diagrams, guides and test instruments are complete and consistent. A static analysis confirmed that the ACL configuration implements the intended policy in all 99 matrix cells, and the Packet Tracer runs confirmed it in practice. The objectives were met:

- **O1:** 14/14 connectivity tests succeeded.
- **O2:** 13/13 isolation tests were blocked, with no false allow or false block. The same flows were 0/13 isolated in the flat baseline.
- **O3:** all three IoT scenarios worked end to end across VLANs. The negative control (I-06) showed that one ACL line carries all IoT traffic.
- **O4:** segmentation costs exactly one simulated hop delay (1 ms) per additional router traversal on the inter-VLAN paths. Ping RTT showed no measurable change.

Future work: Layer-3 switching to remove the router hairpin; NAT for realistic Internet access; 802.1X or MUD-based per-device policies [11]; a stateful firewall; an MQTT broker and dashboard on real hardware.

## 9. Team Contributions


| Student ID | Presentation role | Main responsibility |
|---|---|---|
| 22050911039 | Presenter 1 | Problem, objectives, scenario, architecture |
| 22050911032 | Presenter 2 | VLANs, addressing, services, IoT, ACL security |
| 22050951007 | Presenter 3 | Testing, results, demonstration, limitations, conclusion |


All three members review the configurations, run the tests on at least one shared machine and sign off the final results workbook.

## References

[1] IEEE, *IEEE Standard for Local and Metropolitan Area Networks — Bridges and Bridged Networks*, IEEE Std 802.1Q-2022, 2022.

[2] R. Droms, "Dynamic Host Configuration Protocol," RFC 2131, IETF, Mar. 1997.

[3] P. Mockapetris, "Domain Names — Implementation and Specification," RFC 1035, IETF, Nov. 1987.

[4] Y. Rekhter, B. Moskowitz, D. Karrenberg, G. J. de Groot and E. Lear, "Address Allocation for Private Internets," RFC 1918, IETF, Feb. 1996.

[5] J. Arkko, M. Cotton and L. Vegoda, "IPv4 Address Blocks Reserved for Documentation," RFC 5737, IETF, Jan. 2010.

[6] K. Scarfone and P. Hoffman, *Guidelines on Firewalls and Firewall Policy*, NIST SP 800-41 Rev. 1, Sep. 2009, doi:10.6028/NIST.SP.800-41r1.

[7] K. Boeckl et al., *Considerations for Managing Internet of Things (IoT) Cybersecurity and Privacy Risks*, NISTIR 8228, Jun. 2019, doi:10.6028/NIST.IR.8228.

[8] M. Fagan et al., *IoT Device Cybersecurity Guidance for the Federal Government: Establishing IoT Device Cybersecurity Requirements*, NIST SP 800-213, Nov. 2021.

[9] S. Rose, O. Borchert, S. Mitchell and S. Connelly, *Zero Trust Architecture*, NIST SP 800-207, Aug. 2020, doi:10.6028/NIST.SP.800-207.

[10] ENISA, *Baseline Security Recommendations for IoT in the Context of Critical Information Infrastructures*, European Union Agency for Cybersecurity, Nov. 2017.

[11] E. Lear, R. Droms and D. Romascanu, "Manufacturer Usage Description Specification," RFC 8520, IETF, Mar. 2019.

[12] M. Antonakakis et al., "Understanding the Mirai Botnet," in *Proc. 26th USENIX Security Symposium*, Vancouver, BC, Aug. 2017, pp. 1093–1110.

[13] C. Kolias, G. Kambourakis, A. Stavrou and J. Voas, "DDoS in the IoT: Mirai and Other Botnets," *Computer*, vol. 50, no. 7, pp. 80–84, 2017, doi:10.1109/MC.2017.201.

[14] Cisco Networking Academy, *Cisco Packet Tracer* (network simulation software), netacad.com.

## Appendix A — Full configurations

See `02_Configs/final/` (R-EDGE.txt, SW-CORE.txt, SW-FL1.txt, SW-FL2.txt) and `02_Configs/baseline/`.

## Appendix B — Cabling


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

