// Generates pasteable Cisco IOS configurations for Packet Tracer from spec.js
const fs = require("fs");
const path = require("path");
const S = require("./spec");
const OUT = path.join(__dirname, "..", "02_Configs");

function aclLine(l) {
  let s = ` ${l.act} ${l.proto} ${l.src} ${l.dst}`;
  if (l.dport) s += ` eq ${l.dport}`;
  if (l.icmp) s += ` ${l.icmp}`;
  if (l.established) s += " established";
  return s;
}

function header(name, desc) {
  return [
    "! =====================================================================",
    `! SENG423 Group 6 - ${name}`,
    `! ${desc}`,
    "! Generated from tools/spec.js (single source of truth). Paste into the",
    "! device CLI tab in Cisco Packet Tracer starting at the 'User Exec' prompt.",
    "! Lines beginning with '!' are comments and are ignored by IOS.",
    "! Credentials below are PROJECT TEST VALUES for the simulation only.",
    "! =====================================================================",
  ];
}

function commonBase(host) {
  return [
    "enable",
    "configure terminal",
    `hostname ${host}`,
    "no ip domain-lookup",
    `ip domain-name ${S.PROJECT.domain}`,
    `enable secret ${S.CREDS.enableSecret}`,
    "service password-encryption",
    `username ${S.CREDS.adminUser} privilege 15 secret ${S.CREDS.adminSecret}`,
    "banner motd #Authorized access only - SENG423 Group 6 Smart Office#",
  ];
}

function mgmtTail() {
  return [
    "!",
    "! ---- SSH-only management, restricted to PC-IT-ADMIN (192.168.30.10)",
    `access-list ${S.VTY_ACL.number} remark ${S.VTY_ACL.name}`,
    `access-list ${S.VTY_ACL.number} permit ${S.VTY_ACL.permit}`,
    "! If PT asks for the key size interactively, answer 1024",
    "crypto key generate rsa general-keys modulus 1024",
    "ip ssh version 2",
    "line console 0",
    " login local",
    " logging synchronous",
    " exit",
    "! If 'line vty 0 15' is rejected on this model, use 'line vty 0 4'",
    "line vty 0 15",
    ` access-class ${S.VTY_ACL.number} in`,
    " transport input ssh",
    " login local",
    " exit",
    "end",
    "write memory",
  ];
}

// ------------------------------------------------------------------ R-EDGE final
function rEdgeFinal() {
  const L = [...header("R-EDGE (Cisco ISR 2911) - FINAL SEGMENTED DESIGN", "Router-on-a-stick, DHCP server, ACL enforcement, Internet edge"), ...commonBase("R-EDGE")];
  L.push("!", "! ---- DHCP: exclude .1-.20 in every client VLAN (gateway + static range)");
  const dhcpV = S.VLANS.filter((v) => v.dhcp);
  dhcpV.forEach((v) => {
    const p = v.net.split(".").slice(0, 3).join(".");
    L.push(`ip dhcp excluded-address ${p}.1 ${p}.20`);
  });
  dhcpV.forEach((v) => {
    L.push(`ip dhcp pool POOL_V${v.id}_${v.name.replace(/-/g, "_")}`, ` network ${v.net} ${S.MASK}`, ` default-router ${v.gw}`, ` dns-server ${S.DNS_RECORDS[0].ip}`, " exit");
  });
  L.push("!", "! ---- Physical trunk interface to SW-CORE (no IP on the parent)");
  L.push("interface GigabitEthernet0/0", " description TRUNK-TO-SW-CORE-G0/1", " no ip address", " no shutdown", " exit");
  S.VLANS.filter((v) => v.gw).forEach((v) => {
    L.push(`interface GigabitEthernet0/0.${v.id}`, ` description GW-VLAN${v.id}-${v.name}`, ` encapsulation dot1Q ${v.id}`, ` ip address ${v.gw} ${S.MASK}`, " exit");
  });
  L.push("!", "! ---- Simulated Internet (directly connected public web server)");
  L.push(`interface ${S.INTERNET.iface}`, " description LINK-TO-SRV-INTERNET", ` ip address ${S.INTERNET.gw} ${S.MASK}`, " no shutdown", " exit");
  L.push("!", "! ---- Access Control Lists (named extended; implicit 'deny any' after last line)");
  S.ACLS.forEach((a) => {
    L.push(`! ${a.name}: ${a.purpose}`);
    L.push(`ip access-list extended ${a.name}`);
    a.lines.forEach((l) => L.push(aclLine(l)));
    L.push(" exit");
  });
  L.push("!", "! ---- Apply ACLs (apply ONE at a time during build and re-test after each)");
  S.ACLS.forEach((a) => L.push(`interface ${a.iface}`, ` ip access-group ${a.name} ${a.dir}`, " exit"));
  L.push(...mgmtTail());
  return L.join("\n") + "\n";
}

// ------------------------------------------------------------------ switches final
function switchFinal(name) {
  const sw = S.SWITCHES[name];
  const L = [...header(`${name} (Cisco 2960-24TT) - FINAL SEGMENTED DESIGN`, "VLANs, 802.1Q trunks, access ports, port parking, VLAN 99 management"), ...commonBase(name)];
  L.push("!", "! ---- VLAN database (VTP transparent: each switch keeps its own VLANs)", "vtp mode transparent");
  S.VLANS.forEach((v) => L.push(`vlan ${v.id}`, ` name ${v.name}`, " exit"));
  L.push("!", "! ---- Trunks: native VLAN 999 (unused), only required VLANs allowed");
  sw.trunks.forEach((t) => {
    L.push(`interface ${t.port}`, ` description ${t.desc}`, " switchport mode trunk", ` switchport trunk native vlan ${S.NATIVE_VLAN}`, ` switchport trunk allowed vlan ${S.TRUNK_ALLOWED}`, " no shutdown", " exit");
  });
  L.push("!", "! ---- Access ports");
  sw.access.forEach((a) => {
    L.push(`interface ${a.port}`, ` description ${a.desc}`, " switchport mode access", ` switchport access vlan ${a.vlan}`, " spanning-tree portfast", " no shutdown", " exit");
  });
  (sw.optional || []).forEach((a) => {
    L.push("! Optional IoT ports: configured but shut down; 'no shutdown' only if optional devices are added");
    L.push(`interface range ${a.port}`, ` description ${a.desc}`, " switchport mode access", ` switchport access vlan ${a.vlan}`, " spanning-tree portfast", " shutdown", " exit");
  });
  L.push("!", "! ---- Unused ports: parked in VLAN 999 and shut down");
  sw.unused.forEach((r) => {
    L.push(`interface range ${r}`, " description UNUSED", " switchport mode access", ` switchport access vlan ${S.NATIVE_VLAN}`, " shutdown", " exit");
  });
  L.push("!", "! ---- Management SVI (VLAN 99)");
  L.push("interface vlan 99", " description MGMT", ` ip address ${sw.mgmt} ${S.MASK}`, " no shutdown", " exit");
  L.push("interface vlan 1", " shutdown", " exit");
  L.push("ip default-gateway 192.168.99.1");
  L.push(...mgmtTail());
  return L.join("\n") + "\n";
}

// ------------------------------------------------------------------ baseline (flat)
function rEdgeBaseline() {
  const B = S.BASELINE;
  const L = [...header("R-EDGE - BASELINE FLAT NETWORK (comparison only)", "Single subnet 192.168.1.0/24, VLAN 1, NO ACLs, NO segmentation"), ...commonBase("R-EDGE")];
  L.push(`ip dhcp excluded-address ${B.dhcpExclude[0]} ${B.dhcpExclude[1]}`);
  L.push("ip dhcp pool POOL_FLAT", ` network ${B.net} ${S.MASK}`, ` default-router ${B.gw}`, ` dns-server ${B.dns}`, " exit");
  L.push("interface GigabitEthernet0/0", " description FLAT-LAN-TO-SW-CORE", ` ip address ${B.gw} ${S.MASK}`, " no shutdown", " exit");
  L.push(`interface ${S.INTERNET.iface}`, " description LINK-TO-SRV-INTERNET", ` ip address ${S.INTERNET.gw} ${S.MASK}`, " no shutdown", " exit");
  L.push("end", "write memory");
  return L.join("\n") + "\n";
}
function switchBaseline(name, ip) {
  const L = [...header(`${name} - BASELINE FLAT NETWORK (comparison only)`, "All ports in default VLAN 1; no trunks; no restrictions"), ...commonBase(name)];
  L.push("interface vlan 1", ` ip address ${ip} ${S.MASK}`, " no shutdown", " exit", `ip default-gateway ${S.BASELINE.gw}`, "end", "write memory");
  return L.join("\n") + "\n";
}

// ------------------------------------------------------------------ ACL-only file
function aclFile() {
  const L = [...header("ACLs for R-EDGE (extract)", "Use for incremental application in phase P8 or for review")];
  S.ACLS.forEach((a, i) => {
    L.push("!", `! [${i + 1}] ${a.name}  ->  ${a.iface} ${a.dir.toUpperCase()}`, `! Purpose: ${a.purpose}`);
    a.lines.forEach((l, j) => L.push(`!   line ${(j + 1) * 10}: ${l.note}`));
    L.push("configure terminal", `ip access-list extended ${a.name}`);
    a.lines.forEach((l) => L.push(aclLine(l)));
    L.push(" exit", `interface ${a.iface}`, ` ip access-group ${a.name} ${a.dir}`, " end");
    L.push("! Verify: show access-lists " + a.name + "   |   show ip interface " + a.iface);
  });
  L.push("!", `! [5] Standard ACL ${S.VTY_ACL.number} (${S.VTY_ACL.name}) -> ${S.VTY_ACL.appliedTo}`, "! (already contained in every device file)");
  L.push("!", "! ROLLBACK (if something breaks): interface <subif> / no ip access-group <ACL> <dir>");
  return L.join("\n") + "\n";
}

// ------------------------------------------------------------------ end-device static settings
function endDeviceSheet() {
  const L = ["SENG423 Group 6 - End-device IP settings (enter in PT GUI: Desktop > IP Configuration or Config tab)", ""];
  L.push("FINAL SEGMENTED DESIGN");
  L.push("Device         | Mode   | IP address     | Mask           | Gateway       | DNS");
  L.push("SRV-IOT        | Static | 192.168.60.10  | 255.255.255.0  | 192.168.60.1  | 192.168.60.11");
  L.push("SRV-DNS        | Static | 192.168.60.11  | 255.255.255.0  | 192.168.60.1  | 192.168.60.11");
  L.push("SRV-INTERNET   | Static | 198.51.100.10  | 255.255.255.0  | 198.51.100.1  | 192.168.60.11");
  L.push("PC-IT-ADMIN    | Static | 192.168.30.10  | 255.255.255.0  | 192.168.30.1  | 192.168.60.11");
  L.push("All other PCs, LT-GUEST-01 and all 6 IoT devices: DHCP");
  L.push("");
  L.push("BASELINE FLAT NETWORK");
  L.push("SRV-IOT        | Static | 192.168.1.10   | 255.255.255.0  | 192.168.1.1   | 192.168.1.11");
  L.push("SRV-DNS        | Static | 192.168.1.11   | 255.255.255.0  | 192.168.1.1   | 192.168.1.11");
  L.push("SRV-INTERNET   | Static | 198.51.100.10  | 255.255.255.0  | 198.51.100.1  | 192.168.1.11");
  L.push("PC-IT-ADMIN    | Static | 192.168.1.12   | 255.255.255.0  | 192.168.1.1   | 192.168.1.11");
  L.push("All others: DHCP (pool 192.168.1.21-254)");
  L.push("");
  L.push("DNS records on SRV-DNS (Services > DNS, type A record):");
  S.DNS_RECORDS.forEach((r) => L.push(`  ${r.name.padEnd(24)} -> final ${r.ip}   | baseline ${r.ip.startsWith("192.168.60.") ? "192.168.1." + r.ip.split(".")[3] : r.ip}`));
  L.push("");
  L.push("Wireless (WPA2-PSK, AES):");
  L.push(`  AP-GUEST  SSID ${S.CREDS.guestSsid}  passphrase ${S.CREDS.guestPsk}`);
  L.push(`  AP-IOT    SSID ${S.CREDS.iotSsid}    passphrase ${S.CREDS.iotPsk}`);
  L.push(`IoT server account (SRV-IOT web sign-up): ${S.CREDS.iotServerUser} / ${S.CREDS.iotServerPass}`);
  L.push(`Device login (SSH/console): ${S.CREDS.adminUser} / ${S.CREDS.adminSecret}; enable secret ${S.CREDS.enableSecret}`);
  return L.join("\n") + "\n";
}

const files = {
  "final/R-EDGE.txt": rEdgeFinal(),
  "final/SW-CORE.txt": switchFinal("SW-CORE"),
  "final/SW-FL1.txt": switchFinal("SW-FL1"),
  "final/SW-FL2.txt": switchFinal("SW-FL2"),
  "final/ACLs_R-EDGE.txt": aclFile(),
  "End_Device_IP_Settings.txt": endDeviceSheet(),
  "baseline/R-EDGE_baseline.txt": rEdgeBaseline(),
  "baseline/SW-CORE_baseline.txt": switchBaseline("SW-CORE", S.BASELINE.static["SW-CORE"]),
  "baseline/SW-FL1_baseline.txt": switchBaseline("SW-FL1", S.BASELINE.static["SW-FL1"]),
  "baseline/SW-FL2_baseline.txt": switchBaseline("SW-FL2", S.BASELINE.static["SW-FL2"]),
};
if (require.main === module) {
  for (const [f, c] of Object.entries(files)) {
    fs.writeFileSync(path.join(OUT, f), c);
    console.log("wrote", f, c.split("\n").length, "lines");
  }
}
module.exports = { aclLine };
