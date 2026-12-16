# Presenter 1 Script — Problem, Objectives, Scenario, Architecture

**Student 22050911039 · Slides 1–5 · 5:00 total** (about 130 words per minute)

| Slide | Time | Cumulative |
|---|---|---|
| 1 Title | 0:30 | 0:30 |
| 2 Problem | 1:00 | 1:30 |
| 3 Objectives | 1:00 | 2:30 |
| 4 Scenario | 1:00 | 3:30 |
| 5 Architecture | 1:30 | 5:00 |

---

### [Slide 1 — Title] · 0:30

Good morning. We are Group 6. Our project is *Office Network Design Using Cisco Packet Tracer*.

We took a normal office network and redesigned it as a **smart office**. It has separate network segments, Internet of Things devices, and security rules that control who can talk to whom.

As you can see on the right, the design has twenty-one devices, seven VLANs, five access lists and three IoT scenarios. I will explain the problem and the architecture. Then my teammates will explain the design and the evaluation.

### [Slide 2 — Problem] · 1:00

Let's start with the problem.

Many small offices use a **flat network**. That means one subnet. Every device can reach every other device. This is simple, but it has no internal walls.

Now we add IoT devices: motion sensors, temperature sensors, smoke detectors. These devices are often weak. They have default passwords, and they are rarely updated.

So in a flat network, if one sensor is hacked, the attacker can reach the Finance computers or try to log in to the switches.

This is not only theory. The Mirai botnet, studied in a USENIX Security paper in 2017, infected around six hundred thousand IoT devices at its peak.

On the right is our answer: a **segmented smart office**. Each function has its own VLAN. IoT devices can reach only the IoT server. Guests get Internet only. And only the IT administrator can manage network devices.

### [Slide 3 — Objectives] · 1:00

We defined four objectives, and each one is measurable.

**First, reachability.** Every legitimate flow must work. We have fourteen connectivity tests, and the target is one hundred percent.

**Second, isolation.** The guest, IoT, management and Internet boundaries must hold. We have fourteen security tests, and every one must be blocked.

**Third, working IoT.** The course asks for a full IoT chain: sensing, connectivity, processing, actuation and visualization. We test this with three scenarios and six IoT tests.

**Fourth, the cost of segmentation.** Segmentation is not free. So we measure delay and hop count on five paths and compare them with a flat baseline network.

These match the three metrics in the course catalog: reachability, isolation and simulated link delay.

### [Slide 4 — Scenario] · 1:00

This is our office. It has two floors and six functions.

**Administration** is VLAN 10. **Finance and HR** is VLAN 20 — this is the sensitive data. **Engineering and IT** is VLAN 30, and it includes the IT administrator's computer.

**VLAN 40 is for IoT.** It holds six devices: a motion sensor and a smart light, a temperature sensor and an air conditioner, and a smoke detector and a siren.

**VLAN 50 is guest Wi-Fi** for visitors. **VLAN 60 holds the servers**: the IoT server, which runs the automation rules, and the DNS and intranet server.

There is also VLAN 99 for switch management, and a simulated Internet web server.

We kept the device count small on purpose. Every device has a clear role in a test.

### [Slide 5 — Architecture] · 1:30

Here is the physical architecture. It is a simple tree with no loops.

At the top is **R-EDGE**, a Cisco 2911 router. It connects to the Internet server on one side and to the core switch on the other.

**SW-CORE** connects the two servers and two floor switches. **SW-FL1** serves Floor 1: Administration, Finance and the guest access point. **SW-FL2** serves Floor 2: Engineering, the IoT access point and the wired IoT devices.

Our key design decision is **router-on-a-stick**. The router has one physical link to the core switch. On that link it has one virtual sub-interface per VLAN. So every packet that moves between VLANs passes through the router.

Why did we choose this? Because it gives us **one policy point**. Routing, DHCP and all access lists sit in one device, which is easy to configure, inspect and test in Packet Tracer.

The trade-off is that inter-VLAN traffic makes a detour through the router. A Layer-3 switch would be faster. We measured this cost: about one millisecond of simulated time per extra router hop.

Finally, the Internet server is connected directly to the router, and an inbound access list blocks any session that starts from the Internet.

That is the physical design. Now **[Presenter 2]** will explain how we divided it logically and how we secured it.

---

**Delivery notes**

- Do not read the slide. Point to the diagram on slide 5 as you name each device.
- If time is short, shorten slide 4 (skip the device list for VLAN 40).
- The Mirai figure must be attributed to the USENIX paper, reference [12] in the report.
