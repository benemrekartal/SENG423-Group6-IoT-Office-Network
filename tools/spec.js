// =====================================================================
// SENG423 Group 6 - Office Network Design Using Cisco Packet Tracer
// SINGLE SOURCE OF TRUTH (Final Specification, Revision 1)
// Every config, table, diagram, test sheet and document is generated
// from (or checked against) this file. Edit here, then re-run tools/build_all.sh
// =====================================================================

const PROJECT = {
  course: "SENG423 Internet of Things",
  university: "Ankara Yildirim Beyazit University",
  group: 6,
  title: "Office Network Design Using Cisco Packet Tracer",
  subtitle: "A Segmented Smart-Office Network with IoT Isolation, ACL Enforcement and Measurable Validation",
  track: "Implementation",
  topicArea: "IoT Network Design",
  catalogId: "O06",
  students: [
    { id: "22050911039", role: "Presenter 1", part: "Problem, objectives, scenario, architecture" },
    { id: "22050911032", role: "Presenter 2", part: "VLANs, addressing, services, IoT, ACL security" },
    { id: "22050951007", role: "Presenter 3", part: "Testing, results, demonstration, limitations, conclusion" },
  ],
  domain: "office.local",
};

// Project TEST credentials (simulation only - not real passwords)
const CREDS = {
  enableSecret: "G6enable",
  adminUser: "netadmin",
  adminSecret: "G6admin",
  guestSsid: "OFFICE-GUEST",
  guestPsk: "Guest2026!",
  iotSsid: "OFFICE-IOT",
  iotPsk: "IoTsecure26",
  iotServerUser: "iotadmin",
  iotServerPass: "G6iot2026",
};

const VLANS = [
  { id: 10, name: "ADMIN", net: "192.168.10.0", gw: "192.168.10.1", dhcp: true, members: "PC-ADM-01, PC-ADM-02",
    allowed: "FINANCE-HR, ENG-IT, SRV-DNS (DNS/intranet), Internet", blocked: "IoT VLAN, SRV-IOT, MGMT, GUEST" },
  { id: 20, name: "FINANCE-HR", net: "192.168.20.0", gw: "192.168.20.1", dhcp: true, members: "PC-FIN-01",
    allowed: "ADMIN, ENG-IT, SRV-DNS, Internet", blocked: "IoT VLAN, SRV-IOT, MGMT, GUEST" },
  { id: 30, name: "ENG-IT", net: "192.168.30.0", gw: "192.168.30.1", dhcp: true, members: "PC-ENG-01 (DHCP), PC-IT-ADMIN (static .10)",
    allowed: "ADMIN, FINANCE-HR, SRV-DNS, Internet; PC-IT-ADMIN only: MGMT, SRV-IOT, IoT ping", blocked: "Non-admin hosts: MGMT, SRV-IOT, IoT; all: GUEST" },
  { id: 40, name: "IOT", net: "192.168.40.0", gw: "192.168.40.1", dhcp: true, members: "6 IoT devices (wired + wireless)",
    allowed: "DHCP, SRV-IOT only; ICMP echo-replies to PC-IT-ADMIN", blocked: "ADMIN, FINANCE-HR, ENG-IT, GUEST, MGMT, SRV-DNS, Internet" },
  { id: 50, name: "GUEST", net: "192.168.50.0", gw: "192.168.50.1", dhcp: true, members: "LT-GUEST-01 (wireless)",
    allowed: "DHCP, gateway ping, DNS on SRV-DNS, Internet", blocked: "All internal 192.168.0.0/16" },
  { id: 60, name: "SERVERS", net: "192.168.60.0", gw: "192.168.60.1", dhcp: false, members: "SRV-IOT .10, SRV-DNS .11",
    allowed: "Replies; SRV-IOT to IoT devices", blocked: "SRV-IOT reachable only by IoT VLAN + PC-IT-ADMIN" },
  { id: 99, name: "MGMT", net: "192.168.99.0", gw: "192.168.99.1", dhcp: false, members: "SW-CORE .11, SW-FL1 .12, SW-FL2 .13 (SVIs)",
    allowed: "Replies to PC-IT-ADMIN", blocked: "Everyone except PC-IT-ADMIN" },
  { id: 999, name: "NATIVE-PARK", net: null, gw: null, dhcp: false, members: "Trunk native VLAN; all unused ports (shutdown)",
    allowed: "-", blocked: "Carries no user traffic" },
];
const MASK = "255.255.255.0";
const INTERNET = { net: "198.51.100.0", gw: "198.51.100.1", server: "198.51.100.10", iface: "GigabitEthernet0/1" };

// ---------------------------------------------------------------------
// 21 mandatory devices
// ---------------------------------------------------------------------
const DEVICES = [
  // Infrastructure (6)
  { name: "R-EDGE", type: "Router", model: "Cisco ISR 2911", vlan: "-", ip: "Subinterfaces .1 + 198.51.100.1", addr: "static", location: "Core rack", role: "Router-on-a-stick, DHCP, ACLs, Internet edge" },
  { name: "SW-CORE", type: "Switch", model: "Cisco 2960-24TT", vlan: 99, ip: "192.168.99.11", addr: "static", location: "Core rack", role: "Aggregation; servers" },
  { name: "SW-FL1", type: "Switch", model: "Cisco 2960-24TT", vlan: 99, ip: "192.168.99.12", addr: "static", location: "Floor 1", role: "Access: Admin, Finance, Guest AP" },
  { name: "SW-FL2", type: "Switch", model: "Cisco 2960-24TT", vlan: 99, ip: "192.168.99.13", addr: "static", location: "Floor 2", role: "Access: Eng/IT, IoT" },
  { name: "AP-GUEST", type: "Access Point", model: "AccessPoint-PT", vlan: 50, ip: "- (L2 bridge)", addr: "-", location: "Floor 1", role: "SSID OFFICE-GUEST, WPA2-PSK" },
  { name: "AP-IOT", type: "Access Point", model: "AccessPoint-PT", vlan: 40, ip: "- (L2 bridge)", addr: "-", location: "Floor 2", role: "SSID OFFICE-IOT, WPA2-PSK" },
  // Servers (3)
  { name: "SRV-IOT", type: "Server", model: "Server-PT", vlan: 60, ip: "192.168.60.10", addr: "static", location: "Core rack", role: "IoT registration server, automation rules, dashboard" },
  { name: "SRV-DNS", type: "Server", model: "Server-PT", vlan: 60, ip: "192.168.60.11", addr: "static", location: "Core rack", role: "DNS + intranet HTTP" },
  { name: "SRV-INTERNET", type: "Server", model: "Server-PT", vlan: "-", ip: "198.51.100.10", addr: "static", location: "Simulated Internet", role: "Public web server" },
  // End users (6)
  { name: "PC-ADM-01", type: "PC", model: "PC-PT", vlan: 10, ip: "DHCP 192.168.10.21-254", addr: "DHCP", location: "Floor 1", role: "Administration user" },
  { name: "PC-ADM-02", type: "PC", model: "PC-PT", vlan: 10, ip: "DHCP 192.168.10.21-254", addr: "DHCP", location: "Floor 1", role: "Administration user" },
  { name: "PC-FIN-01", type: "PC", model: "PC-PT", vlan: 20, ip: "DHCP 192.168.20.21-254", addr: "DHCP", location: "Floor 1", role: "Finance/HR user (sensitive)" },
  { name: "PC-ENG-01", type: "PC", model: "PC-PT", vlan: 30, ip: "DHCP 192.168.30.21-254", addr: "DHCP", location: "Floor 2", role: "Engineer (non-admin)" },
  { name: "PC-IT-ADMIN", type: "PC", model: "PC-PT", vlan: 30, ip: "192.168.30.10", addr: "static", location: "Floor 2", role: "IT administrator workstation" },
  { name: "LT-GUEST-01", type: "Laptop", model: "Laptop-PT + WPC300N", vlan: 50, ip: "DHCP 192.168.50.21-254", addr: "DHCP", location: "Floor 1 (wireless)", role: "Visitor" },
  // IoT (6)
  { name: "IOT-MOTION-01", type: "IoT sensor", model: "Motion Detector + PT-IOT-NM-1W", vlan: 40, ip: "DHCP 192.168.40.21-254", addr: "DHCP", location: "Floor 2 meeting room (wireless)", role: "S1 sensor" },
  { name: "IOT-LIGHT-01", type: "IoT actuator", model: "Light + PT-IOT-NM-1W", vlan: 40, ip: "DHCP 192.168.40.21-254", addr: "DHCP", location: "Floor 2 meeting room (wireless)", role: "S1 actuator" },
  { name: "IOT-TEMP-01", type: "IoT sensor", model: "Temperature Monitor", vlan: 40, ip: "DHCP 192.168.40.21-254", addr: "DHCP", location: "Floor 2", role: "S2 sensor" },
  { name: "IOT-AC-01", type: "IoT actuator", model: "Air Conditioner", vlan: 40, ip: "DHCP 192.168.40.21-254", addr: "DHCP", location: "Floor 2", role: "S2 actuator" },
  { name: "IOT-SMOKE-01", type: "IoT sensor", model: "Smoke Detector", vlan: 40, ip: "DHCP 192.168.40.21-254", addr: "DHCP", location: "Floor 2", role: "S3 sensor" },
  { name: "IOT-SIREN-01", type: "IoT actuator", model: "Siren", vlan: 40, ip: "DHCP 192.168.40.21-254", addr: "DHCP", location: "Floor 2", role: "S3 actuator" },
];

const OPTIONAL_DEVICES = [
  { name: "IOT-HEAT-01", model: "Heating Element / Furnace", port: "SW-FL2 Fa0/14", note: "S2 extension: heat when Temp < 18 C" },
  { name: "IOT-SPRINK-01", model: "Fire Sprinkler", port: "SW-FL2 Fa0/15", note: "S3 extension: sprinkler with siren" },
  { name: "IOT-RFID-01 + IOT-DOOR-01", model: "RFID Reader + Door", port: "SW-FL2 Fa0/16-17", note: "S4 smart door access" },
];

// ---------------------------------------------------------------------
// Physical links (single source for cabling + diagrams)
// ---------------------------------------------------------------------
const LINKS = [
  { id: "L1", a: "R-EDGE", ap: "GigabitEthernet0/0", b: "SW-CORE", bp: "GigabitEthernet0/1", cable: "Copper Straight-Through", mode: "802.1Q trunk" },
  { id: "L2", a: "R-EDGE", ap: "GigabitEthernet0/1", b: "SRV-INTERNET", bp: "FastEthernet0", cable: "Copper Cross-Over", mode: "Routed 198.51.100.0/24" },
  { id: "L3", a: "SW-CORE", ap: "FastEthernet0/23", b: "SW-FL1", bp: "GigabitEthernet0/1", cable: "Copper Cross-Over", mode: "802.1Q trunk" },
  { id: "L4", a: "SW-CORE", ap: "FastEthernet0/24", b: "SW-FL2", bp: "GigabitEthernet0/1", cable: "Copper Cross-Over", mode: "802.1Q trunk" },
  { id: "L5", a: "SW-CORE", ap: "FastEthernet0/1", b: "SRV-IOT", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 60" },
  { id: "L6", a: "SW-CORE", ap: "FastEthernet0/2", b: "SRV-DNS", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 60" },
  { id: "L7", a: "SW-FL1", ap: "FastEthernet0/1", b: "PC-ADM-01", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 10" },
  { id: "L8", a: "SW-FL1", ap: "FastEthernet0/2", b: "PC-ADM-02", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 10" },
  { id: "L9", a: "SW-FL1", ap: "FastEthernet0/5", b: "PC-FIN-01", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 20" },
  { id: "L10", a: "SW-FL1", ap: "FastEthernet0/10", b: "AP-GUEST", bp: "Port 0", cable: "Copper Straight-Through", mode: "Access VLAN 50" },
  { id: "L11", a: "SW-FL2", ap: "FastEthernet0/1", b: "PC-ENG-01", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 30" },
  { id: "L12", a: "SW-FL2", ap: "FastEthernet0/2", b: "PC-IT-ADMIN", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 30" },
  { id: "L13", a: "SW-FL2", ap: "FastEthernet0/5", b: "AP-IOT", bp: "Port 0", cable: "Copper Straight-Through", mode: "Access VLAN 40" },
  { id: "L14", a: "SW-FL2", ap: "FastEthernet0/10", b: "IOT-TEMP-01", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 40" },
  { id: "L15", a: "SW-FL2", ap: "FastEthernet0/11", b: "IOT-AC-01", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 40" },
  { id: "L16", a: "SW-FL2", ap: "FastEthernet0/12", b: "IOT-SMOKE-01", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 40" },
  { id: "L17", a: "SW-FL2", ap: "FastEthernet0/13", b: "IOT-SIREN-01", bp: "FastEthernet0", cable: "Copper Straight-Through", mode: "Access VLAN 40" },
  { id: "W1", a: "AP-GUEST", ap: "Port 1 (radio)", b: "LT-GUEST-01", bp: "Wireless0 (WPC300N)", cable: "Wireless", mode: "SSID OFFICE-GUEST, WPA2-PSK/AES" },
  { id: "W2", a: "AP-IOT", ap: "Port 1 (radio)", b: "IOT-MOTION-01", bp: "Wireless0 (PT-IOT-NM-1W)", cable: "Wireless", mode: "SSID OFFICE-IOT, WPA2-PSK/AES" },
  { id: "W3", a: "AP-IOT", ap: "Port 1 (radio)", b: "IOT-LIGHT-01", bp: "Wireless0 (PT-IOT-NM-1W)", cable: "Wireless", mode: "SSID OFFICE-IOT, WPA2-PSK/AES" },
];

// Switch access-port plan
const SWITCHES = {
  "SW-CORE": {
    mgmt: "192.168.99.11",
    trunks: [
      { port: "GigabitEthernet0/1", desc: "TRUNK-TO-R-EDGE-G0/0" },
      { port: "FastEthernet0/23", desc: "TRUNK-TO-SW-FL1-G0/1" },
      { port: "FastEthernet0/24", desc: "TRUNK-TO-SW-FL2-G0/1" },
    ],
    access: [
      { port: "FastEthernet0/1", vlan: 60, desc: "SRV-IOT" },
      { port: "FastEthernet0/2", vlan: 60, desc: "SRV-DNS" },
    ],
    unused: ["FastEthernet0/3 - 22", "GigabitEthernet0/2"],
  },
  "SW-FL1": {
    mgmt: "192.168.99.12",
    trunks: [{ port: "GigabitEthernet0/1", desc: "TRUNK-TO-SW-CORE-FA0/23" }],
    access: [
      { port: "FastEthernet0/1", vlan: 10, desc: "PC-ADM-01" },
      { port: "FastEthernet0/2", vlan: 10, desc: "PC-ADM-02" },
      { port: "FastEthernet0/5", vlan: 20, desc: "PC-FIN-01" },
      { port: "FastEthernet0/10", vlan: 50, desc: "AP-GUEST" },
    ],
    unused: ["FastEthernet0/3 - 4", "FastEthernet0/6 - 9", "FastEthernet0/11 - 24", "GigabitEthernet0/2"],
  },
  "SW-FL2": {
    mgmt: "192.168.99.13",
    trunks: [{ port: "GigabitEthernet0/1", desc: "TRUNK-TO-SW-CORE-FA0/24" }],
    access: [
      { port: "FastEthernet0/1", vlan: 30, desc: "PC-ENG-01" },
      { port: "FastEthernet0/2", vlan: 30, desc: "PC-IT-ADMIN" },
      { port: "FastEthernet0/5", vlan: 40, desc: "AP-IOT" },
      { port: "FastEthernet0/10", vlan: 40, desc: "IOT-TEMP-01" },
      { port: "FastEthernet0/11", vlan: 40, desc: "IOT-AC-01" },
      { port: "FastEthernet0/12", vlan: 40, desc: "IOT-SMOKE-01" },
      { port: "FastEthernet0/13", vlan: 40, desc: "IOT-SIREN-01" },
    ],
    optional: [{ port: "FastEthernet0/14 - 17", vlan: 40, desc: "OPTIONAL-IOT" }],
    unused: ["FastEthernet0/3 - 4", "FastEthernet0/6 - 9", "FastEthernet0/18 - 24", "GigabitEthernet0/2"],
  },
};

const TRUNK_ALLOWED = "10,20,30,40,50,60,99";
const NATIVE_VLAN = 999;

const DNS_RECORDS = [
  { name: "intranet.office.local", ip: "192.168.60.11" },
  { name: "iot.office.local", ip: "192.168.60.10" },
  { name: "www.publicweb.test", ip: "198.51.100.10" },
];

// ---------------------------------------------------------------------
// ACLs (R-EDGE). Lines are in evaluation order; implicit deny at end.
// proto: ip|icmp|udp|tcp ; src/dst: "any" | "host a.b.c.d" | "a.b.c.d w.w.w.w"
// ---------------------------------------------------------------------
const ACLS = [
  {
    name: "ACL_GUEST_IN", type: "extended", iface: "GigabitEthernet0/0.50", dir: "in",
    purpose: "Guests reach the Internet only (plus DHCP, gateway ping and DNS)",
    lines: [
      { act: "permit", proto: "udp", src: "any", dst: "any", dport: 67, note: "DHCP requests must survive" },
      { act: "permit", proto: "icmp", src: "192.168.50.0 0.0.0.255", dst: "host 192.168.50.1", icmp: "echo", note: "Gateway ping (troubleshooting)" },
      { act: "permit", proto: "udp", src: "192.168.50.0 0.0.0.255", dst: "host 192.168.60.11", dport: 53, note: "DNS lookups only" },
      { act: "deny", proto: "ip", src: "192.168.50.0 0.0.0.255", dst: "192.168.0.0 0.0.255.255", note: "No internal access" },
      { act: "permit", proto: "ip", src: "192.168.50.0 0.0.0.255", dst: "any", note: "Internet access" },
    ],
  },
  {
    name: "ACL_IOT_IN", type: "extended", iface: "GigabitEthernet0/0.40", dir: "in",
    purpose: "IoT devices may only talk to the IoT server (least privilege; contains a compromised device)",
    lines: [
      { act: "permit", proto: "udp", src: "any", dst: "any", dport: 67, note: "DHCP" },
      { act: "permit", proto: "ip", src: "192.168.40.0 0.0.0.255", dst: "host 192.168.60.10", note: "IoT registration/telemetry/control (tighten to observed ports after PT verification)" },
      { act: "permit", proto: "icmp", src: "192.168.40.0 0.0.0.255", dst: "host 192.168.30.10", icmp: "echo-reply", note: "Replies to IT admin monitoring pings" },
      { act: "deny", proto: "ip", src: "any", dst: "any", note: "Everything else (explicit, shows hit counter)" },
    ],
  },
  {
    name: "ACL_SERVERS_OUT", type: "extended", iface: "GigabitEthernet0/0.60", dir: "out",
    purpose: "Only IoT devices and the IT admin may reach SRV-IOT; DNS/intranet stay open",
    lines: [
      { act: "permit", proto: "tcp", src: "host 192.168.30.10", dst: "host 192.168.60.10", dport: 80, note: "IT admin -> IoT dashboard" },
      { act: "permit", proto: "icmp", src: "host 192.168.30.10", dst: "host 192.168.60.10", note: "IT admin ping to IoT server" },
      { act: "permit", proto: "ip", src: "192.168.40.0 0.0.0.255", dst: "host 192.168.60.10", note: "IoT devices -> IoT server" },
      { act: "deny", proto: "ip", src: "any", dst: "host 192.168.60.10", note: "Nobody else reaches SRV-IOT" },
      { act: "permit", proto: "ip", src: "any", dst: "any", note: "DNS + intranet on SRV-DNS" },
    ],
  },
  {
    name: "ACL_MGMT_OUT", type: "extended", iface: "GigabitEthernet0/0.99", dir: "out",
    purpose: "Only the IT admin workstation reaches switch management addresses",
    lines: [
      { act: "permit", proto: "ip", src: "host 192.168.30.10", dst: "192.168.99.0 0.0.0.255", note: "IT admin management" },
      { act: "deny", proto: "ip", src: "any", dst: "any", note: "Everyone else" },
    ],
  },
];
// Added during static ACL verification (Revision 1 QA): without NAT and without an inbound
// filter on G0/1, Internet hosts could initiate connections to internal hosts. This ACL admits
// only return traffic (TCP established, ICMP replies), acting like a firewall's default deny.
ACLS.push({
  name: "ACL_INTERNET_IN", type: "extended", iface: "GigabitEthernet0/1", dir: "in",
  purpose: "Internet may only send return traffic to the office (no inbound sessions)",
  lines: [
    { act: "permit", proto: "tcp", src: "any", dst: "192.168.0.0 0.0.255.255", established: true, note: "Return TCP traffic (web replies)" },
    { act: "permit", proto: "icmp", src: "any", dst: "192.168.0.0 0.0.255.255", icmp: "echo-reply", note: "Ping replies" },
    { act: "permit", proto: "icmp", src: "any", dst: "192.168.0.0 0.0.255.255", icmp: "unreachable", note: "Error messages" },
    { act: "permit", proto: "icmp", src: "any", dst: "host 198.51.100.1", icmp: "echo-reply", note: "Replies to pings from R-EDGE itself" },
    { act: "deny", proto: "ip", src: "any", dst: "any", note: "No unsolicited inbound traffic" },
  ],
});

// Zones used for the policy matrix (representative host per zone)
const ZONES = [
  { key: "ADMIN", label: "ADMIN (V10)", host: "PC-ADM-01" },
  { key: "FIN", label: "FINANCE-HR (V20)", host: "PC-FIN-01" },
  { key: "ENG", label: "ENG (V30, non-admin)", host: "PC-ENG-01" },
  { key: "ITADM", label: "PC-IT-ADMIN (30.10)", host: "PC-IT-ADMIN" },
  { key: "IOT", label: "IOT (V40)", host: "IOT-TEMP-01" },
  { key: "GUEST", label: "GUEST (V50)", host: "LT-GUEST-01" },
  { key: "DNS", label: "SRV-DNS (V60)", host: "SRV-DNS" },
  { key: "IOTSRV", label: "SRV-IOT (V60)", host: "SRV-IOT" },
  { key: "MGMT", label: "MGMT (V99)", host: "SW-CORE" },
  { key: "INET", label: "Internet", host: "SRV-INTERNET" },
];
// Intended ICMP (ping round-trip) policy: rows = source, columns = destination, Y = allowed, N = blocked, - = n/a
const POLICY = {
  //        ADMIN FIN ENG ITADM IOT GUEST DNS IOTSRV MGMT INET
  ADMIN:  "Y Y Y Y N N Y N N Y",
  FIN:    "Y Y Y Y N N Y N N Y",
  ENG:    "Y Y Y Y N N Y N N Y",
  ITADM:  "Y Y Y Y Y N Y Y Y Y",
  IOT:    "N N N N Y N N Y N N",
  GUEST:  "N N N N N Y N N N Y",
  DNS:    "Y Y Y Y N N Y Y N Y",
  IOTSRV: "N N N Y Y N Y Y N N",
  MGMT:   "N N N Y N N N N Y N",
  INET:   "N N N N N N N N N -",
};

const VTY_ACL = { number: 10, name: "VTY-IT-ONLY", permit: "host 192.168.30.10", appliedTo: "line vty 0 15 (R-EDGE, SW-CORE, SW-FL1, SW-FL2)" };

// ---------------------------------------------------------------------
// IoT scenarios
// ---------------------------------------------------------------------
const IOT_SCENARIOS = [
  {
    id: "S1", name: "Motion-based smart lighting", sensor: "IOT-MOTION-01", actuator: "IOT-LIGHT-01", link: "Wireless (AP-IOT, OFFICE-IOT)",
    rules: [
      { name: "S1_LIGHT_ON", ifs: "IOT-MOTION-01 : On is true", then: "Set IOT-LIGHT-01 : Status to On" },
      { name: "S1_LIGHT_OFF", ifs: "IOT-MOTION-01 : On is false", then: "Set IOT-LIGHT-01 : Status to Off" },
    ],
    trigger: "Hold Alt (Option on macOS) and move the mouse over IOT-MOTION-01 in the workspace",
    fallback: "If the motion gesture is unavailable in the installed PT version, toggle the motion state from the SRV-IOT dashboard and state this in the report",
  },
  {
    id: "S2", name: "Temperature monitoring and HVAC control", sensor: "IOT-TEMP-01", actuator: "IOT-AC-01", link: "Wired (SW-FL2 Fa0/10-11)",
    rules: [
      { name: "S2_AC_ON", ifs: "IOT-TEMP-01 : Temperature > 26 (C)", then: "Set IOT-AC-01 : On to true" },
      { name: "S2_AC_OFF", ifs: "IOT-TEMP-01 : Temperature < 24 (C)", then: "Set IOT-AC-01 : On to false" },
    ],
    trigger: "Raise the ambient temperature of the container (Physical view > Environment settings) above 26 C; the running AC then lowers it (closed loop)",
    fallback: "If the environment cannot be edited, temporarily lower the S2_AC_ON threshold below current ambient to demonstrate actuation, and document the change",
  },
  {
    id: "S3", name: "Smoke detection and alarm", sensor: "IOT-SMOKE-01", actuator: "IOT-SIREN-01", link: "Wired (SW-FL2 Fa0/12-13)",
    rules: [
      { name: "S3_SIREN_ON", ifs: "IOT-SMOKE-01 : Alarm is true", then: "Set IOT-SIREN-01 : On to true" },
      { name: "S3_SIREN_OFF", ifs: "IOT-SMOKE-01 : Alarm is false", then: "Set IOT-SIREN-01 : On to false" },
    ],
    trigger: "Increase the smoke level in the environment (Environment settings, or place a smoke-emitting object such as Old Car near the detector and turn it on)",
    fallback: "If smoke cannot be generated, use the dashboard to show live detector state and actuate the siren manually; record as a limitation",
  },
];

// ---------------------------------------------------------------------
// Test catalogue (expected outcomes). Flows are used by the static ACL checker.
// ip placeholders: DHCP hosts get representative addresses for static analysis
// ---------------------------------------------------------------------
const REP_IP = {
  "PC-ADM-01": "192.168.10.21", "PC-ADM-02": "192.168.10.22", "PC-FIN-01": "192.168.20.21",
  "PC-ENG-01": "192.168.30.21", "PC-IT-ADMIN": "192.168.30.10", "LT-GUEST-01": "192.168.50.21",
  "IOT-MOTION-01": "192.168.40.21", "IOT-LIGHT-01": "192.168.40.22", "IOT-TEMP-01": "192.168.40.23",
  "IOT-AC-01": "192.168.40.24", "IOT-SMOKE-01": "192.168.40.25", "IOT-SIREN-01": "192.168.40.26",
  "SRV-IOT": "192.168.60.10", "SRV-DNS": "192.168.60.11", "SRV-INTERNET": "198.51.100.10",
  "SW-CORE": "192.168.99.11", "SW-FL1": "192.168.99.12", "SW-FL2": "192.168.99.13",
  "GW-50": "192.168.50.1",
};

const TESTS = [
  // ---- Connectivity (expect PASS = traffic delivered)
  { id: "C-01", cat: "Connectivity", src: "PC-ADM-01", dst: "PC-ADM-02", proto: "icmp", op: "ping <PC-ADM-02 IP> (Desktop > Command Prompt)", expect: "allow", desc: "Same-VLAN (VLAN 10), same switch", evidence: "Command Prompt screenshot" },
  { id: "C-02", cat: "Connectivity", src: "PC-ENG-01", dst: "PC-IT-ADMIN", proto: "icmp", op: "ping 192.168.30.10", expect: "allow", desc: "Same-VLAN (VLAN 30), same switch", evidence: "Screenshot" },
  { id: "C-03", cat: "Connectivity", src: "PC-ADM-01", dst: "PC-FIN-01", proto: "icmp", op: "ping + tracert <PC-FIN-01 IP>", expect: "allow", desc: "Inter-VLAN 10->20 via router-on-a-stick; first hop 192.168.10.1", evidence: "tracert screenshot" },
  { id: "C-04", cat: "Connectivity", src: "PC-FIN-01", dst: "PC-ENG-01", proto: "icmp", op: "ping <PC-ENG-01 IP>", expect: "allow", desc: "Inter-VLAN 20->30, cross-floor", evidence: "Screenshot" },
  { id: "C-05", cat: "Connectivity", src: "All DHCP clients", dst: "R-EDGE", proto: "dhcp", op: "ipconfig /all on each client; show ip dhcp binding on R-EDGE", expect: "allow", desc: "Each client receives address in its VLAN, GW .1, DNS 192.168.60.11", evidence: "ipconfig screenshots + binding output" },
  { id: "C-06", cat: "Connectivity", src: "PC-ADM-01", dst: "SRV-DNS", proto: "tcp", dport: 80, op: "Web Browser: http://intranet.office.local", expect: "allow", desc: "DNS resolution + intranet HTTP", evidence: "Browser screenshot" },
  { id: "C-07", cat: "Connectivity", src: "PC-FIN-01", dst: "SRV-INTERNET", proto: "tcp", dport: 80, op: "Web Browser: http://www.publicweb.test", expect: "allow", desc: "Corporate user Internet access", evidence: "Browser screenshot" },
  { id: "C-08", cat: "Connectivity", src: "LT-GUEST-01", dst: "SRV-INTERNET", proto: "tcp", dport: 80, op: "Web Browser: http://www.publicweb.test", expect: "allow", desc: "Guest Internet access (DNS + HTTP through ACL_GUEST_IN)", evidence: "Browser screenshot" },
  { id: "C-09", cat: "Connectivity", src: "IOT-TEMP-01", dst: "SRV-IOT", proto: "tcp", dport: 80, op: "Register all 6 devices; check SRV-IOT dashboard device list", expect: "allow", desc: "IoT registration across VLAN 40 -> 60", evidence: "Dashboard screenshot listing 6 devices" },
  { id: "C-10", cat: "Connectivity", src: "PC-IT-ADMIN", dst: "SW-FL1", proto: "tcp", dport: 22, op: "ssh -l netadmin 192.168.99.12", expect: "allow", desc: "Authorized SSH management", evidence: "SSH prompt screenshot" },
  { id: "C-11", cat: "Connectivity", src: "PC-IT-ADMIN", dst: "SRV-IOT", proto: "tcp", dport: 80, op: "Web Browser: http://iot.office.local", expect: "allow", desc: "IT admin opens IoT dashboard", evidence: "Dashboard screenshot" },
  { id: "C-12", cat: "Connectivity", src: "PC-IT-ADMIN", dst: "IOT-TEMP-01", proto: "icmp", op: "ping <IOT-TEMP-01 IP>", expect: "allow", desc: "Authorized IT-to-IoT monitoring", evidence: "Screenshot" },
  { id: "C-13", cat: "Connectivity", src: "LT-GUEST-01", dst: "GW-50", proto: "icmp", op: "ping 192.168.50.1", expect: "allow", desc: "Guest gateway reachability", evidence: "Screenshot" },
  { id: "C-14", cat: "Connectivity", src: "IOT-TEMP-01", dst: "SRV-IOT", proto: "icmp", op: "Simple PDU IOT-TEMP-01 -> SRV-IOT", expect: "allow", desc: "IoT to IoT server path", evidence: "PDU list Successful" },
  // ---- Security (expect BLOCK)
  { id: "S-01", cat: "Security", src: "LT-GUEST-01", dst: "PC-FIN-01", proto: "icmp", op: "ping <PC-FIN-01 IP>", expect: "block", desc: "Guest -> Finance denied", evidence: "Screenshot + ACL_GUEST_IN deny counter" },
  { id: "S-02", cat: "Security", src: "LT-GUEST-01", dst: "SRV-IOT", proto: "icmp", op: "ping 192.168.60.10", expect: "block", desc: "Guest -> IoT server denied", evidence: "Screenshot" },
  { id: "S-03", cat: "Security", src: "LT-GUEST-01", dst: "SW-CORE", proto: "icmp", op: "ping 192.168.99.11", expect: "block", desc: "Guest -> management denied", evidence: "Screenshot" },
  { id: "S-04", cat: "Security", src: "IOT-TEMP-01", dst: "PC-FIN-01", proto: "icmp", op: "Simple PDU from IOT-TEMP-01 to PC-FIN-01 (compromised-device scenario)", expect: "block", desc: "IoT -> Finance denied", evidence: "PDU list Failed + ACL_IOT_IN deny counter" },
  { id: "S-05", cat: "Security", src: "IOT-TEMP-01", dst: "SRV-INTERNET", proto: "icmp", op: "Simple PDU IOT-TEMP-01 -> 198.51.100.10", expect: "block", desc: "IoT -> Internet denied (no exfiltration)", evidence: "PDU list Failed" },
  { id: "S-06", cat: "Security", src: "IOT-TEMP-01", dst: "PC-ADM-01", proto: "icmp", op: "Simple PDU IOT-TEMP-01 -> PC-ADM-01", expect: "block", desc: "IoT -> Admin denied (lateral movement)", evidence: "PDU list Failed" },
  { id: "S-07", cat: "Security", src: "PC-ENG-01", dst: "SW-FL1", proto: "tcp", dport: 22, op: "ssh -l netadmin 192.168.99.12", expect: "block", desc: "Non-admin engineer -> management denied", evidence: "Screenshot + ACL_MGMT_OUT counter" },
  { id: "S-08", cat: "Security", src: "PC-FIN-01", dst: "SRV-IOT", proto: "tcp", dport: 80, op: "Web Browser: http://iot.office.local", expect: "block", desc: "Finance -> IoT dashboard denied", evidence: "Browser timeout + ACL_SERVERS_OUT counter" },
  { id: "S-09", cat: "Security", src: "PC-ADM-01", dst: "IOT-TEMP-01", proto: "icmp", op: "ping <IOT-TEMP-01 IP>", expect: "block", desc: "Admin -> IoT denied (reply dropped by ACL_IOT_IN, stateless)", evidence: "Screenshot" },
  { id: "S-10", cat: "Security", src: "PC-ADM-01", dst: "LT-GUEST-01", proto: "icmp", op: "ping <LT-GUEST-01 IP>", expect: "block", desc: "Admin -> Guest fails (reply dropped by ACL_GUEST_IN: bidirectional isolation)", evidence: "Screenshot" },
  { id: "S-11", cat: "Security", src: "LT-GUEST-01", dst: "SRV-DNS", proto: "tcp", dport: 80, op: "Web Browser: http://intranet.office.local", expect: "block", desc: "Guest resolves DNS but intranet HTTP is denied", evidence: "Browser timeout" },
  { id: "S-12", cat: "Security", src: "IOT-TEMP-01", dst: "SW-FL2", proto: "icmp", op: "Simple PDU IOT-TEMP-01 -> 192.168.99.13", expect: "block", desc: "IoT -> management denied", evidence: "PDU list Failed" },
  { id: "S-13", cat: "Security", src: "SRV-INTERNET", dst: "PC-ADM-01", proto: "icmp", op: "SRV-INTERNET Command Prompt: ping <PC-ADM-01 IP>", expect: "block", desc: "Internet cannot initiate traffic to the office (ACL_INTERNET_IN)", evidence: "Screenshot + ACL_INTERNET_IN deny counter" },
  { id: "S-14", cat: "Security", src: "R-EDGE", dst: "-", proto: "show", op: "show access-lists (after running all tests)", expect: "info", desc: "Each deny line used by S-tests shows non-zero matches", evidence: "Text capture in 06_Testing/show_outputs" },
  // ---- IoT functionality
  { id: "I-01", cat: "IoT", src: "IOT-MOTION-01", dst: "IOT-LIGHT-01", proto: "iot", op: "Trigger motion (Alt/Option + mouse over sensor)", expect: "allow", desc: "Light turns On; Off after motion stops", evidence: "Before/after screenshots" },
  { id: "I-02", cat: "IoT", src: "IOT-TEMP-01", dst: "IOT-AC-01", proto: "iot", op: "Raise ambient temperature > 26 C", expect: "allow", desc: "AC turns On; Off below 24 C", evidence: "Screenshots + dashboard value" },
  { id: "I-03", cat: "IoT", src: "IOT-SMOKE-01", dst: "IOT-SIREN-01", proto: "iot", op: "Raise smoke level", expect: "allow", desc: "Siren turns On; Off when smoke clears", evidence: "Screenshots" },
  { id: "I-04", cat: "IoT", src: "PC-IT-ADMIN", dst: "SRV-IOT", proto: "iot", op: "Toggle IOT-LIGHT-01 from dashboard", expect: "allow", desc: "Remote control works through ACLs", evidence: "Screenshot" },
  { id: "I-05", cat: "IoT", src: "IOT-MOTION-01", dst: "SRV-IOT", proto: "iot", op: "Simulation mode: capture events while triggering S1", expect: "allow", desc: "Packets cross VLAN 40 -> R-EDGE -> VLAN 60 -> back to VLAN 40; note protocol/port", evidence: "Event List screenshot" },
  { id: "I-06", cat: "IoT", src: "R-EDGE", dst: "-", proto: "iot", op: "Negative control: remove ACL_IOT_IN line 20, re-test, then restore", expect: "block", desc: "Devices lose server connection -> proves line 20 is the only IoT permit", evidence: "Screenshots before/after" },
];

// Expected paths for delay measurement (design-derived; delays measured in PT)
const PATHS = [
  { id: "P1", src: "PC-ADM-01", dst: "PC-ADM-02", final: ["PC-ADM-01", "SW-FL1", "PC-ADM-02"], baseline: ["PC-ADM-01", "SW-FL1", "PC-ADM-02"], note: "Intra-VLAN, same switch" },
  { id: "P2", src: "PC-ADM-01", dst: "PC-FIN-01", final: ["PC-ADM-01", "SW-FL1", "SW-CORE", "R-EDGE", "SW-CORE", "SW-FL1", "PC-FIN-01"], baseline: ["PC-ADM-01", "SW-FL1", "PC-FIN-01"], note: "Inter-VLAN hairpin through router-on-a-stick" },
  { id: "P3", src: "PC-ADM-01", dst: "PC-ENG-01", final: ["PC-ADM-01", "SW-FL1", "SW-CORE", "R-EDGE", "SW-CORE", "SW-FL2", "PC-ENG-01"], baseline: ["PC-ADM-01", "SW-FL1", "SW-CORE", "SW-FL2", "PC-ENG-01"], note: "Cross-floor" },
  { id: "P4", src: "IOT-TEMP-01", dst: "SRV-IOT", final: ["IOT-TEMP-01", "SW-FL2", "SW-CORE", "R-EDGE", "SW-CORE", "SRV-IOT"], baseline: ["IOT-TEMP-01", "SW-FL2", "SW-CORE", "SRV-IOT"], note: "IoT telemetry path" },
  { id: "P5", src: "LT-GUEST-01", dst: "SRV-INTERNET", final: ["LT-GUEST-01", "AP-GUEST", "SW-FL1", "SW-CORE", "R-EDGE", "SRV-INTERNET"], baseline: ["LT-GUEST-01", "AP-GUEST", "SW-FL1", "SW-CORE", "R-EDGE", "SRV-INTERNET"], note: "Wireless guest to Internet" },
];

// Baseline flat network (for comparison)
const BASELINE = {
  net: "192.168.1.0", gw: "192.168.1.1", dhcpExclude: ["192.168.1.1", "192.168.1.20"],
  static: { "SRV-IOT": "192.168.1.10", "SRV-DNS": "192.168.1.11", "PC-IT-ADMIN": "192.168.1.12", "SW-CORE": "192.168.1.2", "SW-FL1": "192.168.1.3", "SW-FL2": "192.168.1.4" },
  dns: "192.168.1.11",
};

module.exports = { ZONES, POLICY, PROJECT, CREDS, VLANS, MASK, INTERNET, DEVICES, OPTIONAL_DEVICES, LINKS, SWITCHES, TRUNK_ALLOWED, NATIVE_VLAN, DNS_RECORDS, ACLS, VTY_ACL, IOT_SCENARIOS, REP_IP, TESTS, PATHS, BASELINE };
