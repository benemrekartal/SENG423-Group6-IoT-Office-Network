# ACL Design and Validation

**SENG423 Group 6 · Network security architecture**

## 1. Security goals

| Goal | Enforced by |
|---|---|
| Guests reach the Internet only | `ACL_GUEST_IN` on G0/0.50 in |
| IoT devices reach only the IoT server (contain a compromised device) | `ACL_IOT_IN` on G0/0.40 in |
| Only IoT devices and the IT admin reach SRV-IOT | `ACL_SERVERS_OUT` on G0/0.60 out |
| Only the IT admin reaches switch management | `ACL_MGMT_OUT` on G0/0.99 out + standard ACL 10 on all VTY lines |
| The Internet cannot open sessions into the office | `ACL_INTERNET_IN` on G0/1 in |
| Legitimate departmental traffic keeps working | No ACL on G0/0.10, .20, .30 |

## 2. Placement

![Logical design](../03_Diagrams/logical_vlan_design.png)


| ACL | Applied on R-EDGE | Direction | Purpose |
|---|---|---|---|
| ACL_GUEST_IN | GigabitEthernet0/0.50 | in | Guests reach the Internet only (plus DHCP, gateway ping and DNS) |
| ACL_IOT_IN | GigabitEthernet0/0.40 | in | IoT devices may only talk to the IoT server (least privilege; contains a compromised device) |
| ACL_SERVERS_OUT | GigabitEthernet0/0.60 | out | Only IoT devices and the IT admin may reach SRV-IOT; DNS/intranet stay open |
| ACL_MGMT_OUT | GigabitEthernet0/0.99 | out | Only the IT admin workstation reaches switch management addresses |
| ACL_INTERNET_IN | GigabitEthernet0/1 | in | Internet may only send return traffic to the office (no inbound sessions) |
| Standard ACL 10 (VTY-IT-ONLY) | line vty 0 15 (R-EDGE, SW-CORE, SW-FL1, SW-FL2) | in (access-class) | SSH management only from 192.168.30.10 |


**Placement rules used.** Extended ACLs that restrict what a *risky segment may send* (Guest, IoT, Internet) are applied **inbound on that segment's interface**, so forbidden packets are dropped before they are routed. ACLs that protect a *sensitive destination* (SRV-IOT, management) are applied **outbound on the destination's subinterface**, so one short list covers traffic from every source.

## 3. Rules (line by line)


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


Exact IOS commands (as in `02_Configs/final/R-EDGE.txt`):


```
ip access-list extended ACL_GUEST_IN
 permit udp any any eq 67
 permit icmp 192.168.50.0 0.0.0.255 host 192.168.50.1 echo
 permit udp 192.168.50.0 0.0.0.255 host 192.168.60.11 eq 53
 deny ip 192.168.50.0 0.0.0.255 192.168.0.0 0.0.255.255
 permit ip 192.168.50.0 0.0.0.255 any
 exit
interface GigabitEthernet0/0.50
 ip access-group ACL_GUEST_IN in
!
ip access-list extended ACL_IOT_IN
 permit udp any any eq 67
 permit ip 192.168.40.0 0.0.0.255 host 192.168.60.10
 permit icmp 192.168.40.0 0.0.0.255 host 192.168.30.10 echo-reply
 deny ip any any
 exit
interface GigabitEthernet0/0.40
 ip access-group ACL_IOT_IN in
!
ip access-list extended ACL_SERVERS_OUT
 permit tcp host 192.168.30.10 host 192.168.60.10 eq 80
 permit icmp host 192.168.30.10 host 192.168.60.10
 permit ip 192.168.40.0 0.0.0.255 host 192.168.60.10
 deny ip any host 192.168.60.10
 permit ip any any
 exit
interface GigabitEthernet0/0.60
 ip access-group ACL_SERVERS_OUT out
!
ip access-list extended ACL_MGMT_OUT
 permit ip host 192.168.30.10 192.168.99.0 0.0.0.255
 deny ip any any
 exit
interface GigabitEthernet0/0.99
 ip access-group ACL_MGMT_OUT out
!
ip access-list extended ACL_INTERNET_IN
 permit tcp any 192.168.0.0 0.0.255.255 established
 permit icmp any 192.168.0.0 0.0.255.255 echo-reply
 permit icmp any 192.168.0.0 0.0.255.255 unreachable
 permit icmp any host 198.51.100.1 echo-reply
 deny ip any any
 exit
interface GigabitEthernet0/1
 ip access-group ACL_INTERNET_IN in
!
access-list 10 permit host 192.168.30.10
line vty 0 15
 access-class 10 in
 transport input ssh
 login local
```


## 4. Why nothing legitimate breaks (stateless review)

Cisco ACLs are stateless: a reply is a new packet and is checked again on whatever interface it enters or leaves. Every allowed conversation was checked in **both directions**:

| Flow | Request path | Reply path | Result |
|---|---|---|---|
| DHCP in VLAN 40 / 50 | Broadcast to R-EDGE, `permit udp any any eq 67` (line 10) | Router-generated reply (outbound ACLs never filter router-originated traffic; no outbound ACL on .40/.50 anyway) | Works |
| Guest DNS | .50 in line 30 → .60 out line 50 | .60 in (no ACL) → .50 out (no ACL) | Works |
| Guest web (Internet) | .50 in line 50 → G0/1 out (no ACL) | G0/1 in `ACL_INTERNET_IN` line 10 (`established`) → .50 out | Works |
| IoT ↔ SRV-IOT | .40 in line 20 → .60 out line 30 | .60 in (no ACL) → .40 out (no ACL) | Works both ways (device- or server-initiated) |
| IT admin → IoT dashboard | .30 in (no ACL) → .60 out line 10 | .60 in → .30 out (no ACL) | Works |
| IT admin ping → IoT device | .30 in → .40 out (no ACL) | .40 in line 30 (`echo-reply` to 30.10) | Works |
| IT admin SSH → switch | .30 in → .99 out line 10; switch VTY ACL 10 permits 30.10 | .99 in (no ACL) → .30 out | Works |
| Corporate web (Internet) | .10/.20/.30 in (no ACL) → G0/1 out | G0/1 in line 10 (`established`) | Works |
| Admin ping → guest | .10 in → .50 out (no ACL) | .50 in line 40 **deny** | Blocked (intended bidirectional isolation) |
| Non-admin ping → IoT | .x in → .40 out | .40 in line 40 **deny** (echo-reply only allowed to 30.10) | Blocked (intended) |

## 5. Static verification (completed)

Before Packet Tracer is available, the ACL design was verified by a small analysis program (`tools/acl_check.js`). It models R-EDGE's interfaces and evaluates every request **and** reply against the ACLs exactly as IOS would (first match wins, implicit deny, `established` matches only TCP replies, VTY access-class for SSH). It is **design verification, not a simulation result**: it proves the rules are logically consistent with the intended policy; Packet Tracer tests must still confirm the configuration behaves the same way.

**Static ACL verification (analysis of the configuration, not a Packet Tracer run):** 99/99 policy-matrix cells agree with intent; 26/26 modelled test flows agree with their expected outcome; DHCP permitted through every inbound ACL: yes; shadowed ACL lines: 0.

Policy matrix computed by the analysis (✔ = request and reply both pass):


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


![ACL matrix](../03_Diagrams/acl_matrix.png)

Per-test analysis (deciding rule for each modelled test):


| Test | Expected | Static result | Deciding rule(s) |
|---|---|---|---|
| C-01 | allow | allow | request: same subnet (switched, router not involved) \| reply: same subnet (switched, router not involved) |
| C-02 | allow | allow | request: same subnet (switched, router not involved) \| reply: same subnet (switched, router not involved) |
| C-03 | allow | allow | request: no ACL; no ACL \| reply: no ACL; no ACL |
| C-04 | allow | allow | request: no ACL; no ACL \| reply: no ACL; no ACL |
| C-05 | allow | n/a | Not statically modelled (dhcp): verify in Packet Tracer |
| C-06 | allow | allow | request: no ACL; ACL_SERVERS_OUT line 50 permit \| reply: no ACL; no ACL |
| C-07 | allow | allow | request: no ACL; no ACL \| reply: ACL_INTERNET_IN line 10 permit; no ACL |
| C-08 | allow | allow | request: ACL_GUEST_IN line 50 permit; no ACL \| reply: ACL_INTERNET_IN line 10 permit; no ACL |
| C-09 | allow | allow | request: ACL_IOT_IN line 20 permit; ACL_SERVERS_OUT line 30 permit \| reply: no ACL; no ACL |
| C-10 | allow | allow | request: no ACL; ACL_MGMT_OUT line 10 permit \| reply: no ACL; no ACL |
| C-11 | allow | allow | request: no ACL; ACL_SERVERS_OUT line 10 permit \| reply: no ACL; no ACL |
| C-12 | allow | allow | request: no ACL; no ACL \| reply: ACL_IOT_IN line 30 permit; no ACL |
| C-13 | allow | allow | request: same subnet (switched, router not involved) \| reply: same subnet (switched, router not involved) |
| C-14 | allow | allow | request: ACL_IOT_IN line 20 permit; ACL_SERVERS_OUT line 30 permit \| reply: no ACL; no ACL |
| S-01 | block | block | request blocked - GigabitEthernet0/0.50 IN: ACL_GUEST_IN line 40 deny |
| S-02 | block | block | request blocked - GigabitEthernet0/0.50 IN: ACL_GUEST_IN line 40 deny |
| S-03 | block | block | request blocked - GigabitEthernet0/0.50 IN: ACL_GUEST_IN line 40 deny |
| S-04 | block | block | request blocked - GigabitEthernet0/0.40 IN: ACL_IOT_IN line 40 deny |
| S-05 | block | block | request blocked - GigabitEthernet0/0.40 IN: ACL_IOT_IN line 40 deny |
| S-06 | block | block | request blocked - GigabitEthernet0/0.40 IN: ACL_IOT_IN line 40 deny |
| S-07 | block | block | request blocked - GigabitEthernet0/0.99 OUT: ACL_MGMT_OUT line 20 deny |
| S-08 | block | block | request blocked - GigabitEthernet0/0.60 OUT: ACL_SERVERS_OUT line 40 deny |
| S-09 | block | block | reply blocked - GigabitEthernet0/0.40 IN: ACL_IOT_IN line 40 deny |
| S-10 | block | block | reply blocked - GigabitEthernet0/0.50 IN: ACL_GUEST_IN line 40 deny |
| S-11 | block | block | request blocked - GigabitEthernet0/0.50 IN: ACL_GUEST_IN line 40 deny |
| S-12 | block | block | request blocked - GigabitEthernet0/0.40 IN: ACL_IOT_IN line 40 deny |
| S-13 | block | block | request blocked - GigabitEthernet0/1 IN: ACL_INTERNET_IN line 50 deny |
| S-14 | info | n/a | Not statically modelled (show): verify in Packet Tracer |
| I-01 | allow | n/a | Not statically modelled (iot): verify in Packet Tracer |
| I-02 | allow | n/a | Not statically modelled (iot): verify in Packet Tracer |
| I-03 | allow | n/a | Not statically modelled (iot): verify in Packet Tracer |
| I-04 | allow | n/a | Not statically modelled (iot): verify in Packet Tracer |
| I-05 | allow | n/a | Not statically modelled (iot): verify in Packet Tracer |
| I-06 | block | n/a | Not statically modelled (iot): verify in Packet Tracer |


**Checker self-test (mutation testing).** To make sure the checker is not trivially passing, three faults were injected and each was detected: removing `ACL_INTERNET_IN` → 6 matrix mismatches; removing the IT-admin echo-reply line from `ACL_IOT_IN` → 1 mismatch (C-12); removing the DHCP line from `ACL_GUEST_IN` → DHCP check fails.

**Design correction found by this analysis.** The first ACL set had no filter on G0/1. Because the design uses no NAT, the analysis showed SRV-INTERNET could ping and open sessions to every internal host. `ACL_INTERNET_IN` (return traffic only) was added and test S-13 created to verify it.

## 6. Verification commands in Packet Tracer (used in test S-14; outputs in `06_Testing/show_outputs/`)

```
show access-lists                          ! per-line match counters
show ip interface g0/0.40                  ! confirms "Inbound access list is ACL_IOT_IN"
show ip interface g0/0.60                  ! "Outgoing access list is ACL_SERVERS_OUT"
show running-config | section access-list
```

Evidence to capture after the full test run: `show access-lists` output saved to `06_Testing/show_outputs/R-EDGE_show_access-lists.txt` (test S-14). Each deny line used by a security test must show a non-zero match count.

## 7. Known limitations

- Stateless ACLs are not a stateful firewall: `established` only checks the TCP ACK/RST flags, and ICMP replies are allowed by type. A production design would use a stateful firewall or zone-based policy.
- Line 20 of `ACL_IOT_IN` permits all IP to SRV-IOT until the registration port is observed (IoT guide §7).
- Security inside a VLAN (e.g. IoT device to IoT device) is not filtered by router ACLs; private VLANs or port ACLs would be needed in production.
