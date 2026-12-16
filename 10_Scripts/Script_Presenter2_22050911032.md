# Presenter 2 Script — Addressing, Services, IoT, Security

**Student 22050911032 · Slides 6–9 · 5:00 total** (about 130 words per minute)

| Slide | Time | Cumulative |
|---|---|---|
| 6 VLAN and IP plan | 1:15 | 6:15 |
| 7 Routing and services | 1:00 | 7:15 |
| 8 IoT integration | 1:30 | 8:45 |
| 9 Security policy | 1:15 | 10:00 |

---

### [Slide 6 — VLAN and IP plan] · 1:15

Thank you. I will start with the addressing plan.

Each VLAN has its own subnet: 192.168, then the VLAN number, then zero, with a slash twenty-four mask. So VLAN 10 is 192.168.10.0, VLAN 20 is 192.168.20.0, and so on. This makes every address easy to read.

The **gateway is always dot one**, on the router.

Users and IoT devices get their addresses from **DHCP**. Addresses one to twenty are reserved, so DHCP gives out twenty-one and higher.

Servers and switches use **static** addresses.

There is one important exception in VLAN 30. The IT administrator's PC has a static address: **192.168.30.10**. This lets our access lists tell the administrator apart from ordinary engineers.

At the bottom: VLAN 999 is the native VLAN on the trunks, and it holds every unused port, which is shut down. The Internet uses 198.51.100.0, which is a documentation range, so no real public address appears in the design.

### [Slide 7 — Routing and services] · 1:00

This slide shows how routing works inside R-EDGE.

The router's G0/0 interface has **seven sub-interfaces**, one per VLAN, from G0/0.10 to G0/0.99. Each one is the gateway of its VLAN.

Below them you can see the **802.1Q trunk**. It carries all seven VLANs to the switches, with native VLAN 999.

Notice the small red and orange labels. These show where the **access lists** are applied. I will come back to them in a moment.

On the right are the services. **DHCP** runs on the router, so we need no relay configuration. **DNS and the intranet** run on SRV-DNS. There are **two Wi-Fi networks**, both WPA2: OFFICE-GUEST and OFFICE-IOT. And device management uses **SSH only**, on VLAN 99.

### [Slide 8 — IoT integration] · 1:30

Now the most important part for this course: the IoT integration.

Read this slide from left to right. Each row is one scenario.

**Scenario one:** the motion sensor detects movement and the smart light turns on. **Scenario two:** if the temperature goes above twenty-six degrees, the air conditioner turns on, and below twenty-four it turns off. **Scenario three:** if the smoke detector raises an alarm, the siren turns on.

The key design choice is in the middle. The automation rules do **not** run inside the IoT VLAN. They run on the **IoT server in VLAN 60**.

So every sensor report and every actuator command **crosses the router**, and passes through two access lists. They permit traffic to the IoT server, and they block every other destination.

This means the IoT system is part of the network design, not just decoration. And the access lists can prove that the IoT segment reaches only what the automation needs.

At the bottom, the fifth step: visualization. Only the IT administrator can open the IoT dashboard.

One honest note: some IoT triggers depend on the Packet Tracer version. We documented a fallback for each one.

### [Slide 9 — Security policy] · 1:15

Finally, the security policy. We use **five extended access lists**, all on R-EDGE.

The **inbound** lists, in red, limit what risky segments may send. Guests may go to the Internet only. IoT devices may reach the IoT server only. And from the Internet, only replies are allowed in.

The **outbound** lists, in orange, protect sensitive destinations. Only IoT devices and the IT admin may reach the IoT server. Only the IT admin may reach the management VLAN.

On top of that, every device's SSH login accepts connections only from the IT admin's address.

The matrix on the right shows the intended policy for every pair of zones. Green is allowed, red is blocked.

One technical point: Cisco access lists are **stateless**. A reply is a new packet, and it must also be allowed. We checked every request and every reply. That is why, for example, an office PC cannot ping a guest: the guest's reply is blocked. This is intended.

These are the rules on paper. Now **[Presenter 3]** will show how we verify that they actually hold.

---

**Delivery notes**

- On slide 8, trace one row with your hand from left to right.
- On slide 9, point at one red cell (IOT → FINANCE) and one green cell (IOT → SRV-IOT).
- Do not say that the scenarios "worked" — they have not been run in Packet Tracer yet.
