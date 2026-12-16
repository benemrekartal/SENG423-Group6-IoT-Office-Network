# Instructor Q&A Preparation — Group 6

Short model answers. Any member should be able to answer any question; the suggested owner is the presenter who covered the topic.

## A. Problem and design choices (Presenter 1)

**Q1. Why segment an office network at all?**
A flat network has no internal boundaries. Segmentation creates separate broadcast domains and forces traffic between segments through a Layer-3 device where policy can be enforced. It limits the damage one compromised device can do.

**Q2. Why router-on-a-stick and not a Layer-3 switch?**
It puts routing, DHCP and every ACL on one device, which is easy to configure, inspect and test in Packet Tracer, and named ACLs and DHCP pools behave predictably on the ISR 2911. The cost is the hairpin: inter-VLAN traffic crosses the router link twice. A Layer-3 switch would remove that and is listed as future work.

**Q3. Isn't the router a single point of failure?**
Yes. Redundancy (HSRP, dual links) is out of scope for a 21-device course project; we state it as a limitation.

**Q4. Why no NAT?**
To keep the design minimal. The simulated Internet is directly connected to R-EDGE, so routing works without NAT. Because there is no NAT, internal hosts are directly addressable from outside, so we added `ACL_INTERNET_IN`, which accepts only replies.

**Q5. Why exactly these 21 devices?**
Each device is used by at least one test or scenario: two Admin PCs for the intra-VLAN path, one Finance PC as the protected target, Engineering plus IT-Admin to show role-based access, six IoT devices for three scenarios, one guest laptop and the servers.

## B. VLANs, addressing and services (Presenter 2)

**Q6. Why is the native VLAN 999 instead of 1?**
Untagged traffic on a trunk belongs to the native VLAN. Moving it to an unused VLAN with no hosts reduces VLAN-hopping risk and keeps user traffic tagged.

**Q7. Why VTP transparent?**
A switch in VTP server/client mode can overwrite the VLAN database of others. With three switches, creating VLANs manually is simple and safe.

**Q8. Why exclude .1–.20 from DHCP?**
.1 is the gateway; the rest is a static range (for example PC-IT-ADMIN at .10 and servers at .10/.11 in VLAN 60).

**Q9. How do guests resolve names if they cannot reach internal networks?**
`ACL_GUEST_IN` line 30 permits UDP 53 to SRV-DNS only, placed before the deny of 192.168.0.0/16.

**Q10. What does the 802.1Q tag contain?**
A 4-byte header inserted in the Ethernet frame, including the 12-bit VLAN ID (and a 3-bit priority field).

**Q11. Why are the access points on access ports and not trunks?**
Each AccessPoint-PT has one SSID, which maps to one VLAN, so the AP simply bridges that VLAN.

## C. ACLs and security (Presenter 2)

**Q12. Standard vs extended ACL?**
Standard ACLs match only the source address. Extended ACLs match protocol, source, destination and ports. We use extended ACLs on the router and a standard ACL (ACL 10) on the VTY lines, where only the source matters.

**Q13. Why are some ACLs inbound and some outbound?**
Inbound ACLs on the guest and IoT subinterfaces restrict what those risky segments can *send*, close to the source. Outbound ACLs on the server and management subinterfaces protect sensitive *destinations* from every source at once.

**Q14. Why is `permit udp any any eq 67` the first line?**
DHCP Discover is sent from 0.0.0.0 to 255.255.255.255. Without this line, the implicit deny would stop clients getting addresses.

**Q15. Why can an Admin PC not ping a guest laptop?**
ACLs are stateless. The echo request reaches the guest, but the reply enters G0/0.50 and is denied by `ACL_GUEST_IN` line 40. This bidirectional isolation is intended.

**Q16. What does `established` do and is it secure?**
It matches TCP packets with ACK or RST set, i.e. replies. A crafted packet could set those flags, so it is weaker than a stateful firewall. It is acceptable for this simulation; a stateful firewall is future work.

**Q17. How do you know the ACLs are correct?**
Two ways. Completed: a static analysis evaluates every request and reply against the configuration: 99/99 matrix cells and 26/26 modelled tests match. We validated the checker itself by deliberately breaking ACL lines and confirming it detected the errors. Measured: in Packet Tracer all 34 tests passed (14 connectivity, 13 isolation plus S-14, 6 IoT), and `show access-lists` shows hits on every deny line (GUEST 43, SERVERS 21, MGMT 18, INTERNET 7).

**Q18. Can two IoT devices talk to each other?**
Yes, inside VLAN 40 traffic is switched and never reaches the router ACLs. Private VLANs or port ACLs would be needed to stop that; we list it as a limitation.

## D. IoT (Presenter 2 / 3)

**Q19. Where is the IoT "processing" happening?**
On SRV-IOT (Server-PT, IoT service) in VLAN 60. Devices register to it as a Remote Server; the Conditions page holds the IF/THEN rules.

**Q20. Why put the IoT server in VLAN 60 and not VLAN 40?**
So that all IoT traffic crosses R-EDGE and its ACLs. It makes the IoT integration part of the network design and lets the ACLs prove least privilege.

**Q21. What happens if a sensor is compromised?**
It can reach only DHCP and SRV-IOT. Test S-04 sends traffic from IOT-TEMP-01 to PC-FIN-01 and expects it to be blocked by `ACL_IOT_IN` line 40.

**Q22. What if a trigger (for example Alt-click motion) doesn't work in your Packet Tracer version?**
Each scenario has a documented fallback (for example wiring the device, or changing the sensor value from the dashboard). If a fallback is used, the report will say so.

**Q23. Which port does IoT registration use?**
We will observe it in Simulation mode during phase P0. Until then `ACL_IOT_IN` permits all IP to SRV-IOT only; we tighten it only if the tests still pass.

## E. Evaluation and honesty (Presenter 3)

**Q24. Do you have results?**
Yes. Both .pkt files were built in Packet Tracer 9.0.1 and re-opened successfully. In the final design 34/34 tests passed; the same 13 attack flows were 0/13 isolated in the flat baseline and 13/13 in our design. Delay rose by about 1 ms of simulated time per extra router hop (P2 2 → 6 ms). Every result has a screenshot or CLI capture in 07_Screenshots and 06_Testing/show_outputs.

**Q25. What does "simulated delay" mean in Packet Tracer?**
The time values in Simulation mode come from Packet Tracer's model, not from real hardware. We use them only to compare the baseline and segmented designs on the same paths.

**Q26. Why a flat baseline?**
Without a baseline, "100 % isolation" means nothing. The baseline shows what the same office looks like without our design, so the improvement and the delay cost can both be measured.

**Q27. Why does the first ping sometimes fail?**
ARP resolution. Our procedure sends a warm-up ping first and records warm-up failures separately.

**Q28. What would you change on real hardware?**
A Layer-3 switch, NAT, a stateful firewall, 802.1X or MUD-based per-device policy, and an MQTT broker with a real dashboard.

## F. Teamwork

**Q29. How was the work divided?**
Presenter 1: problem, objectives, architecture. Presenter 2: VLANs, services, IoT, ACLs. Presenter 3: testing, results, demonstration. All three review configurations and sign off the results workbook.
