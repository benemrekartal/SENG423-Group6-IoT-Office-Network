# IoT Implementation Guide

**SENG423 Group 6 · Smart-office IoT integration in Cisco Packet Tracer**

> **Status:** design-complete; **not yet executed in Packet Tracer**. Steps marked **[VERIFY]** depend on the installed Packet Tracer version and must be confirmed during the P0 spike. Do not claim any scenario works until it has been run and a screenshot exists in `07_Screenshots/`.

## 1. Why the IoT part is a real pipeline (not decoration)

The catalog flags this topic with *"Scope needs explicit IoT integration"*. Our design makes every automation cross the network and its security policy:

![IoT pipeline](../03_Diagrams/iot_dataflow.png)

1. **Sense** — a sensor in VLAN 40 detects motion, temperature or smoke.
2. **Connect** — it reports to SRV-IOT (192.168.60.10, VLAN 60). The packet is routed by R-EDGE and must pass `ACL_IOT_IN` (G0/0.40 in, line 20) and `ACL_SERVERS_OUT` (G0/0.60 out, line 30).
3. **Process** — SRV-IOT evaluates a condition (rule).
4. **Actuate** — SRV-IOT commands the actuator in VLAN 40 (light, air conditioner, siren).
5. **Visualize** — only PC-IT-ADMIN (192.168.30.10) may open the dashboard at `http://iot.office.local` (`ACL_SERVERS_OUT` line 10).

## 2. Scenarios


| ID | Scenario | Sensor | Actuator | Link | Rules on SRV-IOT | Trigger |
|---|---|---|---|---|---|---|
| S1 | Motion-based smart lighting | IOT-MOTION-01 | IOT-LIGHT-01 | Wireless (AP-IOT, OFFICE-IOT) | S1_LIGHT_ON: IF IOT-MOTION-01 : On is true THEN Set IOT-LIGHT-01 : Status to On; S1_LIGHT_OFF: IF IOT-MOTION-01 : On is false THEN Set IOT-LIGHT-01 : Status to Off | Hold Alt (Option on macOS) and move the mouse over IOT-MOTION-01 in the workspace |
| S2 | Temperature monitoring and HVAC control | IOT-TEMP-01 | IOT-AC-01 | Wired (SW-FL2 Fa0/10-11) | S2_AC_ON: IF IOT-TEMP-01 : Temperature > 26 (C) THEN Set IOT-AC-01 : On to true; S2_AC_OFF: IF IOT-TEMP-01 : Temperature < 24 (C) THEN Set IOT-AC-01 : On to false | Raise the ambient temperature of the container (Physical view > Environment settings) above 26 C; the running AC then lowers it (closed loop) |
| S3 | Smoke detection and alarm | IOT-SMOKE-01 | IOT-SIREN-01 | Wired (SW-FL2 Fa0/12-13) | S3_SIREN_ON: IF IOT-SMOKE-01 : Alarm is true THEN Set IOT-SIREN-01 : On to true; S3_SIREN_OFF: IF IOT-SMOKE-01 : Alarm is false THEN Set IOT-SIREN-01 : On to false | Increase the smoke level in the environment (Environment settings, or place a smoke-emitting object such as Old Car near the detector and turn it on) |


## 3. Configure SRV-IOT (registration server)

1. SRV-IOT must already have IP 192.168.60.10/24, gateway 192.168.60.1, DNS 192.168.60.11.
2. *Services → IoT* → **On**. Keep *HTTP* **On** (the dashboard is served over HTTP).
3. From **PC-IT-ADMIN** → *Desktop → Web Browser* → `http://192.168.60.10` (or `http://iot.office.local`).
4. Click **Sign up now** and create the account `iotadmin` / `G6iot2026` (simulation test values). Log in.
   - Account creation must be done from PC-IT-ADMIN: once `ACL_SERVERS_OUT` is applied, no other user host can reach SRV-IOT on port 80.

## 4. Register the six IoT devices

For each IoT device:

1. Confirm it has a VLAN 40 address: *Config → (FastEthernet0 or Wireless0) → DHCP*. Expected: 192.168.40.21 or higher, gateway 192.168.40.1.
2. *Config → Settings* → **IoT Server: Remote Server** → Server Address `192.168.60.10`, User Name `iotadmin`, Password `G6iot2026` → **Connect**. **[VERIFY: some versions label it "Remote Server" under *Settings*; the button changes to *Refresh* when connected.]**
3. Rename the display name exactly: IOT-MOTION-01, IOT-LIGHT-01, IOT-TEMP-01, IOT-AC-01, IOT-SMOKE-01, IOT-SIREN-01.
4. Refresh the dashboard on PC-IT-ADMIN — all six devices must be listed (test **C-09**, screenshot `C-09.png`).

Wireless devices (IOT-MOTION-01, IOT-LIGHT-01) need the PT-IOT-NM-1W adapter and the `OFFICE-IOT` Wi-Fi settings first (GUI guide §1.1 and §7). **Fallback:** if the wireless adapter is not available, cable them to SW-FL2 Fa0/14 and Fa0/15 and run `interface range fa0/14 - 15` → `no shutdown` on SW-FL2. This changes only the access medium, not the VLAN or the ACL logic.

## 5. Create the automation conditions

On the dashboard: **Conditions → Add**. Create the six rules below. Choose the device and property from the drop-down lists; the property names shown here are the expected ones and may be worded slightly differently in your version **[VERIFY]**.

| Rule name | IF (condition) | THEN (action) |
|---|---|---|
| S1_LIGHT_ON | IOT-MOTION-01 · On · is true | Set IOT-LIGHT-01 · Status · On |
| S1_LIGHT_OFF | IOT-MOTION-01 · On · is false | Set IOT-LIGHT-01 · Status · Off |
| S2_AC_ON | IOT-TEMP-01 · Temperature · > 26 | Set IOT-AC-01 · On · true |
| S2_AC_OFF | IOT-TEMP-01 · Temperature · < 24 | Set IOT-AC-01 · On · false |
| S3_SIREN_ON | IOT-SMOKE-01 · Alarm · is true | Set IOT-SIREN-01 · On · true |
| S3_SIREN_OFF | IOT-SMOKE-01 · Alarm · is false | Set IOT-SIREN-01 · On · false |

S2 uses a 2 °C gap (hysteresis) between 26 °C (on) and 24 °C (off) so the AC does not flap around one threshold.

## 6. Trigger and observe each scenario

| Test | How to trigger | What must happen | Evidence |
|---|---|---|---|
| I-01 (S1) | Hold **Alt** (Option ⌥ on macOS) and move the mouse over IOT-MOTION-01 **[VERIFY]** | IOT-LIGHT-01 turns on; after motion stops it turns off | `I-01_before.png`, `I-01_after.png` |
| I-02 (S2) | Raise the ambient temperature above 26 °C (*Physical* view → *Environment* settings) **[VERIFY]** | IOT-AC-01 turns on; the running AC lowers the temperature and below 24 °C the AC turns off (closed loop) | screenshots + dashboard value |
| I-03 (S3) | Increase the smoke level (Environment settings, or a smoke-emitting object such as *Old Car* placed near the detector and switched on) **[VERIFY]** | IOT-SIREN-01 turns on; off when smoke clears | screenshots |
| I-04 | From PC-IT-ADMIN dashboard, click IOT-LIGHT-01 and toggle it | The light changes state | screenshot |
| I-05 | Switch to **Simulation** mode, filter for TCP/HTTP (and "IoT"/"IoE" if listed), trigger S1 | Event list shows sensor → R-EDGE → SRV-IOT → R-EDGE → light. Click a packet and note the **protocol and destination port** | `I-05.png` + note the port in the P0 log |
| I-06 | Negative control: `ip access-list extended ACL_IOT_IN` → `no permit ip 192.168.40.0 0.0.0.255 host 192.168.60.10`; re-trigger S1; then re-add the line **in its original position** (re-paste the whole ACL after `no ip access-list extended ACL_IOT_IN`) | Devices lose the server connection / rules stop, proving line 20 is the only IoT permit | before/after screenshots |

Version-dependent fallbacks (record any use in the report):


| ID | Fallback if the trigger is unavailable in the installed PT version |
|---|---|
| S1 | If the motion gesture is unavailable in the installed PT version, toggle the motion state from the SRV-IOT dashboard and state this in the report |
| S2 | If the environment cannot be edited, temporarily lower the S2_AC_ON threshold below current ambient to demonstrate actuation, and document the change |
| S3 | If smoke cannot be generated, use the dashboard to show live detector state and actuate the siren manually; record as a limitation |


## 7. Tightening ACL line 20 after observation (optional, recommended)

`ACL_IOT_IN` line 20 currently permits **all IP** from VLAN 40 to SRV-IOT because the registration protocol and port are not documented for every Packet Tracer version. After test I-05 reveals the port (for example TCP 80 — to be confirmed), you may replace line 20 with a port-specific rule, e.g. `permit tcp 192.168.40.0 0.0.0.255 host 192.168.60.10 eq <port>`, and re-run C-09, C-14, I-01…I-04. Keep the broad rule if anything stops working, and state which version you submitted.

## 8. What each IoT test proves

| Requirement (catalog) | Proven by |
|---|---|
| Sensing | I-01…I-03 sensor state changes on the dashboard |
| Connectivity across segments | C-09, C-14, I-05 (VLAN 40 ↔ VLAN 60 through R-EDGE) |
| Processing | Conditions firing on SRV-IOT (I-01…I-03) |
| Actuation | Light, AC and siren state changes |
| Visualization / control | C-11, I-04 from PC-IT-ADMIN |
| Isolation of IoT | S-04, S-05, S-06, S-12 (compromised-device scenario) |
