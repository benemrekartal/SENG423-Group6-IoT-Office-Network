# P0 Feasibility Log — SENG423 Group 6

**Date:** 2026-12-09 · **Scratch file:** `01_PacketTracer/versions/G6_P0_spike.pkt`. Packet Tracer saved it and the window title confirmed the path.
**Spike topology:** R-SPIKE (2911) → SW-SPIKE (2960-24TT) trunk. On the switch:
- SRV-SPIKE (Server-PT, VLAN 60, 192.168.60.10)
- PC-SPIKE (VLAN 30, 192.168.30.10)
- AP-SPIKE (VLAN 40)
- IOT-TEMP-SPIKE and IOT-SMOKE-SPIKE (wired, VLAN 40, DHCP)
- IOT-MOTION-SPIKE (wireless adapter, not yet associated)

Screenshot: `07_Screenshots/P0-00_spike_topology.png`.

## How the build is driven (deviation from the GUI guide)

Computer use was not available in this Claude session, so the user approved an AppleScript fallback. The build runs as follows:

- **Packet Tracer's own Scripting interface** (*Extensions → Scripting → Edit File Script Module*, Script Engine, JavaScript IPC API) does the bulk work:
  - adding devices (`LogicalWorkspace.addDevice`)
  - cabling (`createLink`)
  - swapping IoT network adapters (`addModule`/`removeModule`)
  - typing IOS commands into each device's console (`CommandLine.enterCommand`)
  - running PC command-prompt pings
  - reading frames in Simulation mode
- **GUI clicks** (macOS CGEvent and System Events) handle settings the API does not expose:
  - IoT service on/off
  - DHCP selection on IoT devices
  - IoT server registration
  - browser sign-up
  - AP and wireless settings
  - IoT rules
- **All outputs are Packet Tracer's own outputs**: console text, ping results and frames are written to `06_Testing/show_outputs/` straight from Packet Tracer's buffers.

The file script module (JavaScript loader) is stored inside the .pkt. It needs script privileges, so Packet Tracer may ask about them when the file opens. See the final cleanup note in `01_PacketTracer/README` / the QA report.

## Results

| ID | Check | Result | Evidence |
|---|---|---|---|
| P0-1 | Packet Tracer version and OS | **Y** — Cisco Packet Tracer **9.0.1.0858** (from `AppWindow.getVersion()`), macOS 27.2.1, Apple Silicon | `INSTALL_LOG.md` |
| P0-2 | `line vty 0 15` on 2960 / 2911 | **Y** — both accept it. The 2960 stores it as `line vty 0 4` + `line vty 5 15` with the same settings | `06_Testing/show_outputs/P0_SW-SPIKE_vty_rsa.txt` |
| P0-3 | `crypto key generate rsa general-keys modulus 1024` non-interactive | **Y** — `[OK]`, SSH 1.99 enabled; `ip ssh version 2` accepted | same file |
| P0-4 | Named extended ACL with `established`, `echo`, `echo-reply`, `unreachable` | **Y** — accepted; `eq 53` shown as `eq domain` | `P0_R-SPIKE_acl_syntax.txt` |
| P0-5 | Server-PT IoT service, web sign-up, Conditions page | **Y** — *Services → IoT* ("Registration Server", off by default). Turned on, then the PC browser at `http://192.168.60.10`: login, *Sign up now*, account created; "IoT Server – Devices" page with *Conditions* and *Editor* links | GUI, observed |
| P0-6 | IoT device registers to a Remote Server on another subnet | **Y** — IOT-TEMP-SPIKE (VLAN 40, DHCP 192.168.40.21) registered to 192.168.60.10 (VLAN 60) through the router; the button changed Connect → Connecting → **Refresh** | `07_Screenshots/P0-06_IoT_remote_server_registered.png` |
| P0-7 | PT-IOT-NM-1W available for Motion Detector and Light | **Y (adapter)** — in 9.0.1 every IoT "thing" is created with **PT-IOT-NM-1W** (Wireless0) by default. For wired devices it was swapped to **PT-IOT-NM-1CFE** (FastEthernet0) with power off. WPA2 association: **Y** — IOT-MOTION-01, IOT-LIGHT-01 (SSID OFFICE-IOT) and LT-GUEST-01 (SSID OFFICE-GUEST) associated with WPA2-PSK and got DHCP leases (192.168.40.25/.26, 192.168.50.21) | API port list; `06_Testing/show_outputs/FINAL_C-05_*.txt` |
| P0-8 | Motion / temperature / smoke triggers | **Y** — motion: hold Option and move the mouse over the sensor. Temperature/smoke: container environment *Ambient Temperature* / *Smoke* raised (done through the JS API `Environment.setManualAdjustment`, the scripted equivalent of *Physical → Environment*). The adjustment decays back toward baseline within ~1–2 min; the smoke detector alarms at roughly 50 % (40 % did not alarm) | `06_Testing/show_outputs/FINAL_I-01/02/03_*.txt` |
| P0-9 | IoT devices answer ICMP | **Y** — PC-SPIKE → 192.168.40.21: 4/4 replies, TTL 254 (routed) | `P0_ping_IoT_and_acl_counters.txt` |
| P0-10 | Simulation event list has a time column | **Y** — each event has a *Time (sec)* value (API `FrameInstance.getTime()`; Event List column "Time(sec)" visible in the GUI). The API frame time is a step counter, so delay values were read from the GUI Event List with *Constant Delay* ON (1 ms per hop) | `P0_simulation_IoT_registration_frames.txt` |
| P0-11 | Protocol/port used by IoT registration | **Y — TCP, server port 31000** (IoePdu payload; device side ephemeral 1026), observed in Simulation mode. The ACL design permits all IP from 192.168.40.0/24 to host 192.168.60.10, so no ACL change is needed | `P0_simulation_IoT_registration_frames.txt` |
| extra | ACL hit counters | **Y** — `show access-lists` shows `(n match(es))`: echo-reply 4, TCP established 32 (IoT TCP sessions) | `P0_ping_IoT_and_acl_counters.txt` |

## Findings that change the procedure

1. **IoT DHCP must be selected in the GUI** (*Config → Global Settings → Gateway/DNS IPv4 → DHCP*). Setting the port DHCP flag through the API did not start a request.
2. The router console times out to user mode. Every CLI batch must start with `enable`, and `no ip domain-lookup` avoids typo lookups. Both are already in the final R-EDGE file? → checked when pasting.
3. IoT devices come wireless by default in 9.0.1. The four wired IoT devices need the PT-IOT-NM-1CFE adapter.
4. **Static PC DNS needs a GUI commit.** Setting the DNS server through the port API updates the field shown in the GUI, but the resolver keeps the old server until the field is edited in the GUI (type another value, then the right one).
5. **Console `login local`.** Once the final config is applied, the console asks for Username/Password; every scripted CLI batch must log in first (netadmin, then `enable`).
6. **IoT dashboard actions vs. rules.** A manual dashboard change is overridden at once when a rule's condition is already true (for example S1_LIGHT_OFF while motion = false). I-04 was run with S1_LIGHT_OFF disabled for the duration of the test.
7. **Adding IoT devices auto-creates "Power Distribution Device" objects** in 9.0.1; they were removed.
