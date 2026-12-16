# Presenter 3 Script — Evaluation, Demonstration, Conclusion

**Student 22050951007 · Slides 10–14 · 5:00 total** (about 130 words per minute)

| Slide | Time | Cumulative |
|---|---|---|
| 10 Test methodology | 1:00 | 11:00 |
| 11 Results so far | 1:15 | 12:15 |
| 12 Path length and delay | 1:00 | 13:15 |
| 13 Demonstration | 1:15 | 14:30 |
| 14 Conclusion | 0:30 | 15:00 |

> **Note:** slides 11–13 quote the measured values from `06_Testing/Test_Plan_and_Results.xlsx` (Packet Tracer 9.0.1, 2026-12-09). Never say a number that is not in that file.

---

### [Slide 10 — Test methodology] · 1:00

Thank you. My part is the evaluation: how we test the design and what we know so far.

Our method is a **comparison**. We build two Packet Tracer files with the same twenty-one devices.

The **baseline** is a flat network: one subnet, no VLANs and no access lists. The **segmented** file is our final design.

We run the same tests on both. There are **fourteen connectivity tests**, like ping, web browsing, SSH and DHCP. There are **fourteen security tests**, which try to cross the guest, IoT, management and Internet boundaries. There are **six IoT tests**, from sensing to visualization. And there are **five delay paths**.

Every test has a source, a destination, a command, an expected result and a required screenshot. The test packets are also saved inside the Packet Tracer file, so they can be replayed.

### [Slide 11 — Results so far] · 1:15

Here I want to be precise about what is finished and what is not.

**On the left is completed work.** We wrote a program that checks our access-list configuration. It takes every request and every reply and runs it through the rules, the same way the router does: top to bottom, first match wins, and an implicit deny at the end.

The result: **all ninety-nine cells** of the policy matrix match our intended policy, and **all twenty-six modelled test flows** give the expected result.

The check also found a real problem early. Without an inbound filter, the Internet server could start connections to internal hosts. We added the INTERNET_IN access list to fix it.

But please note: this is an analysis of the configuration. **It is not a Packet Tracer run.**

**On the right are the Packet Tracer measurements.** In the final design all fourteen connectivity tests passed, all thirteen attack flows were blocked and all six IoT tests worked. In the flat baseline the same thirteen attack flows all got through: zero out of thirteen isolated. Packet loss over one hundred pings was zero percent in both files, and every access list shows hits on its deny line, for example forty-three on the guest list.

One more proof: when we removed line twenty of the IoT access list, every IoT device lost its server and the light stopped responding. When we put the line back, everything worked again. So the automation really depends on the router and its access lists.

### [Slide 12 — Measured cost of segmentation] · 1:00

This chart shows the measured cost of segmentation. We read the one-way time from the Simulation-mode Event List, in both files.

P1, inside one VLAN, takes two milliseconds in both networks, because it never reaches the router.

Look at P2: Admin to Finance. In the flat network it stays on one switch: two milliseconds. In our design it goes up to the router and back down: six milliseconds. P3 goes from four to six, and the IoT path P4 from three to five.

P5, guest to Internet, stays at five milliseconds, because it crossed the router in both designs.

So the extra time matches the extra router hops exactly: about one millisecond per hop. Realtime pings showed no measurable difference on wired paths, with zero loss. This is Packet Tracer's simulated time, so we use it only as a relative comparison.

### [Slide 13 — Live demonstration] · 1:15

The picture is the real topology of our final Packet Tracer file. The saved scenarios replay as designed: seven of seven reach their target, ten of ten attacks are blocked. Now the live demonstration. It has four steps.

**One:** the guest laptop opens the public website — that works — but it cannot ping the Finance PC.

**Two:** we play the attacker. The temperature sensor tries to reach the Finance PC, and it fails. But it can still reach the IoT server, so the automation keeps working.

**Three:** holding the Option key, I move the mouse over the motion sensor, and the smart light turns on.

**Four:** we show the proof on the router. The `show access-lists` command shows the deny counters going up.

*(Live: follow the demonstration guide. If Packet Tracer has a problem, switch immediately to the backup screenshots.)*

### [Slide 14 — Conclusion] · 0:30

To conclude.

We **delivered** a complete twenty-one-device segmented design, full IOS configurations, three IoT scenarios and a verified access-control policy.

We **built** both Packet Tracer files. All thirty-four tests passed, and isolation went from zero of thirteen in the flat network to thirteen of thirteen. The cost is about one millisecond of simulated time per extra router hop.

Our **limitations** are stateless access lists, simulated timing, and that two IoT triggers were applied through Packet Tracer's scripting interface. Future work includes a Layer-3 switch, NAT, a stateful firewall and per-device policies.

Thank you. We are happy to take your questions.

---

**Delivery notes**

- Slide 11 is where trust is won or lost. Say clearly what is analysis and what is measurement.
- During the demo, narrate what the audience should look for before you click.
- Keep slide 14 under 30 seconds to leave time for questions.
