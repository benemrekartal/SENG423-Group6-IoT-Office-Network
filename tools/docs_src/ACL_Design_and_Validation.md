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

![Logical design](ROOT/03_Diagrams/logical_vlan_design.png)

{{acl_placement}}

**Placement rules used.** Extended ACLs that restrict what a *risky segment may send* (Guest, IoT, Internet) are applied **inbound on that segment's interface**, so forbidden packets are dropped before they are routed. ACLs that protect a *sensitive destination* (SRV-IOT, management) are applied **outbound on the destination's subinterface**, so one short list covers traffic from every source.

## 3. Rules (line by line)

{{acl_table}}

Exact IOS commands (as in `02_Configs/final/R-EDGE.txt`):

{{acl_cli}}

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

{{static_summary}}

Policy matrix computed by the analysis (✔ = request and reply both pass):

{{matrix}}

![ACL matrix](ROOT/03_Diagrams/acl_matrix.png)

Per-test analysis (deciding rule for each modelled test):

{{static_tests}}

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
