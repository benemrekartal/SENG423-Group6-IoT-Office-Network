# Packet Tracer installation log (verified)

| Item | Value |
|---|---|
| Date | 2026-12-09 |
| Machine | Apple Silicon (M2), macOS 27.2.1 (build 26B131), 30 GB free |
| Source | Official Cisco Networking Academy Resource Hub (netacad.com/resources/lab-downloads), downloaded by the user while signed in |
| Installer | CiscoPacketTracer_901_macOS_64bit.dmg (455 MB), SHA-256 ab2438f03920456d501bf0eb5a64501dd1c4711da3d316d26188615613d23784 |
| Installer signature | Developer ID Application: Cisco Systems, Inc (9X38D433RE); Apple notarized; Gatekeeper accepted |
| Installed version | **Cisco Packet Tracer 9.0.1, build 858** (bundle id com.netacad.PacketTracer9.0.1) |
| Location | /Applications/Cisco Packet Tracer 9.0.1/Cisco Packet Tracer 9.0.1.app (1.2 GB) |
| Architecture | Universal binary (arm64 + x86_64): runs natively on Apple Silicon; Rosetta 2 also present |
| Launch test | App started and displayed its main window and the "Cisco Packet Tracer Login" window |
| Licence | Accepted by the user in the official installer |

Note: `codesign` reports the installed app bundle as not fully sealed (an unsigned qt.conf written by the installer); the main executable carries Cisco's Team ID 9X38D433RE and the app launches normally.

**Target version for the instructor:** files saved in 9.0.1 may not open in older Packet Tracer versions — confirm the instructor's version.
