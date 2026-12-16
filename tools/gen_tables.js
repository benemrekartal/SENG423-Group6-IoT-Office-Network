// Generates the addressing workbook, test-plan workbook and CSV companions from spec.js
const fs = require("fs");
const path = require("path");
const ExcelJS = require("exceljs");
const S = require("./spec");
const ROOT = path.join(__dirname, "..");
const staticRes = JSON.parse(fs.readFileSync(path.join(ROOT, "05_Security", "acl_static_verification.json")));

const NAVY = "FF14213D", BLUE = "FF1F6FB2", GRAY = "FFF2F4F7", PEND = "FFFFF4D6";
function styleSheet(ws, widths) {
  ws.columns.forEach((c, i) => (c.width = widths[i] || 18));
  const h = ws.getRow(1);
  h.font = { bold: true, color: { argb: "FFFFFFFF" } };
  h.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
  h.alignment = { vertical: "middle", wrapText: true };
  h.height = 30;
  ws.views = [{ state: "frozen", ySplit: 1 }];
  ws.eachRow((r, n) => {
    r.alignment = { vertical: "top", wrapText: true };
    if (n > 1 && n % 2 === 0) r.eachCell((c) => { if (!c.fill || c.fill.type !== "pattern") c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: GRAY } }; });
  });
}
function toCsv(rows) {
  return rows.map((r) => r.map((v) => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(",")).join("\n") + "\n";
}

async function addressing() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "SENG423 Group 6";
  // VLANs
  const vRows = [["VLAN ID", "Name", "Subnet", "Mask / Prefix", "Default gateway (R-EDGE)", "Router subinterface", "Members", "Addressing", "DHCP pool range", "Allowed communication", "Restricted communication"]];
  S.VLANS.forEach((v) => {
    const p = v.net ? v.net.split(".").slice(0, 3).join(".") : null;
    vRows.push([v.id, v.name, v.net || "-", v.net ? "255.255.255.0 (/24)" : "-", v.gw || "-", v.gw ? `G0/0.${v.id}` : "-", v.members, v.dhcp ? "DHCP (R-EDGE pool)" : v.net ? "Static" : "-", v.dhcp ? `${p}.21 - ${p}.254 (excl. .1-.20)` : "-", v.allowed, v.blocked]);
  });
  vRows.push(["-", "INTERNET (simulated)", "198.51.100.0", "255.255.255.0 (/24)", "198.51.100.1", "G0/1", "SRV-INTERNET .10", "Static", "-", "Return traffic to office", "No inbound sessions (ACL_INTERNET_IN)"]);
  const ws1 = wb.addWorksheet("VLAN & IP Plan");
  vRows.forEach((r) => ws1.addRow(r));
  styleSheet(ws1, [8, 14, 14, 18, 18, 14, 30, 16, 24, 40, 40]);
  // Devices
  const dRows = [["#", "Hostname", "Type", "Packet Tracer model", "VLAN", "IP address", "Addressing", "Location", "Role"]];
  S.DEVICES.forEach((d, i) => dRows.push([i + 1, d.name, d.type, d.model, d.vlan, d.ip, d.addr, d.location, d.role]));
  const ws2 = wb.addWorksheet("Device Inventory (21)");
  dRows.forEach((r) => ws2.addRow(r));
  styleSheet(ws2, [5, 16, 14, 28, 8, 24, 10, 26, 40]);
  ws2.addRow([]);
  ws2.addRow(["", "OPTIONAL (not part of the mandatory 21)"]).font = { bold: true };
  S.OPTIONAL_DEVICES.forEach((o) => ws2.addRow(["", o.name, "IoT (optional)", o.model, 40, "DHCP", "DHCP", o.port, o.note]));
  // Cabling
  const cRows = [["Link", "Device A", "Port A", "Device B", "Port B", "Cable / medium", "Mode"]];
  S.LINKS.forEach((l) => cRows.push([l.id, l.a, l.ap, l.b, l.bp, l.cable, l.mode]));
  const ws3 = wb.addWorksheet("Cabling & Ports");
  cRows.forEach((r) => ws3.addRow(r));
  styleSheet(ws3, [6, 14, 22, 16, 26, 24, 30]);
  // Switchports
  const pRows = [["Switch", "Port(s)", "Mode", "VLAN", "Description", "State"]];
  Object.entries(S.SWITCHES).forEach(([sw, d]) => {
    d.trunks.forEach((t) => pRows.push([sw, t.port, "Trunk (native 999, allowed " + S.TRUNK_ALLOWED + ")", "-", t.desc, "up"]));
    d.access.forEach((a) => pRows.push([sw, a.port, "Access", a.vlan, a.desc, "up"]));
    (d.optional || []).forEach((a) => pRows.push([sw, a.port, "Access", a.vlan, a.desc, "shutdown (enable if optional IoT added)"]));
    d.unused.forEach((u) => pRows.push([sw, u, "Access", 999, "UNUSED", "shutdown"]));
    pRows.push([sw, "Vlan99 SVI", "Management", 99, d.mgmt + " /24, default-gateway 192.168.99.1", "up"]);
  });
  const ws4 = wb.addWorksheet("Switchport Plan");
  pRows.forEach((r) => ws4.addRow(r));
  styleSheet(ws4, [10, 22, 36, 8, 36, 30]);
  // Services
  const sRows = [["Service", "Host", "Setting", "Value"]];
  S.DNS_RECORDS.forEach((r) => sRows.push(["DNS A record", "SRV-DNS 192.168.60.11", r.name, r.ip]));
  sRows.push(["HTTP intranet", "SRV-DNS", "index.html", "Intranet home page"]);
  sRows.push(["HTTP public", "SRV-INTERNET", "index.html", "Public Internet page"]);
  sRows.push(["IoT service", "SRV-IOT 192.168.60.10", "Services > IoT", "On; account " + S.CREDS.iotServerUser]);
  sRows.push(["Wireless", "AP-GUEST", "SSID / security", `${S.CREDS.guestSsid} / WPA2-PSK AES`]);
  sRows.push(["Wireless", "AP-IOT", "SSID / security", `${S.CREDS.iotSsid} / WPA2-PSK AES`]);
  sRows.push(["DHCP", "R-EDGE", "Pools", "VLAN 10, 20, 30, 40, 50; DNS 192.168.60.11"]);
  sRows.push(["Management", "All IOS devices", "Access", "SSH v2 only, user " + S.CREDS.adminUser + ", VTY ACL 10 (host 192.168.30.10)"]);
  const ws5 = wb.addWorksheet("Services");
  sRows.forEach((r) => ws5.addRow(r));
  styleSheet(ws5, [16, 24, 22, 50]);
  // ACL summary
  const aRows = [["ACL", "Applied on", "Direction", "Line", "Action", "Rule (IOS syntax)", "Purpose of line"]];
  S.ACLS.forEach((a) => a.lines.forEach((l, i) => {
    let rule = `${l.act} ${l.proto} ${l.src} ${l.dst}` + (l.dport ? ` eq ${l.dport}` : "") + (l.icmp ? ` ${l.icmp}` : "") + (l.established ? " established" : "");
    aRows.push([a.name, "R-EDGE " + a.iface, a.dir, (i + 1) * 10, l.act, rule, l.note]);
  }));
  aRows.push([`Standard ${S.VTY_ACL.number} (${S.VTY_ACL.name})`, S.VTY_ACL.appliedTo, "in (access-class)", 10, "permit", "permit " + S.VTY_ACL.permit, "SSH only from PC-IT-ADMIN"]);
  const ws6 = wb.addWorksheet("ACL Summary");
  aRows.forEach((r) => ws6.addRow(r));
  styleSheet(ws6, [20, 30, 10, 6, 8, 60, 50]);
  await wb.xlsx.writeFile(path.join(ROOT, "04_Addressing", "VLAN_IP_Plan.xlsx"));
  fs.writeFileSync(path.join(ROOT, "04_Addressing", "VLAN_IP_Plan.csv"), toCsv(vRows));
  fs.writeFileSync(path.join(ROOT, "04_Addressing", "Device_Inventory.csv"), toCsv(dRows));
  fs.writeFileSync(path.join(ROOT, "04_Addressing", "Cabling.csv"), toCsv(cRows));
  fs.writeFileSync(path.join(ROOT, "04_Addressing", "Switchport_Plan.csv"), toCsv(pRows));
  console.log("addressing workbook done");
}

async function testplan() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "SENG423 Group 6";
  const head = ["Test ID", "Category", "Source", "Destination", "Operation / command", "Description", "Expected outcome", "Static ACL analysis (design check)", "ACTUAL RESULT (PT)", "PASS/FAIL", "Evidence file name", "Tester (student ID)", "Date", "Notes"];
  const rows = [head];
  S.TESTS.forEach((t) => {
    const st = staticRes.tests.find((x) => x.id === t.id);
    const expTxt = t.expect === "allow" ? "SUCCESS (delivered / works)" : t.expect === "block" ? "BLOCKED (fails / timeout)" : "Information capture";
    const stTxt = st.computed === "n/a" ? "Not modelled - verify in PT" : `${st.computed.toUpperCase()} (${st.agree ? "agrees" : "DISAGREES"})`;
    rows.push([t.id, t.cat, t.src, t.dst, t.op, t.desc, expTxt, stTxt, "", "", `${t.id}.png`, "", "", ""]);
  });
  const ws = wb.addWorksheet("Final Design Tests");
  rows.forEach((r) => ws.addRow(r));
  styleSheet(ws, [8, 12, 14, 14, 40, 44, 22, 24, 22, 10, 16, 14, 12, 24]);
  const n = rows.length;
  for (let r = 2; r <= n; r++) {
    ["I", "J"].forEach((c) => (ws.getCell(`${c}${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: PEND } }));
    ws.getCell(`I${r}`).value = "PENDING - requires Packet Tracer";
    ws.getCell(`J${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ['"PASS,FAIL,PENDING"'] };
    ws.getCell(`J${r}`).value = "PENDING";
  }
  // Baseline tests: same security probes on the flat network
  const bh = ["Test ID", "Flat-network equivalent", "Expected in baseline (no isolation)", "ACTUAL RESULT (PT)", "Isolated? (Y/N)", "Evidence file name", "Notes"];
  const brows = [bh];
  S.TESTS.filter((t) => t.cat === "Security" && t.expect === "block").forEach((t) => {
    brows.push([`B-${t.id}`, `${t.src} -> ${t.dst} (${t.op.replace(/<.*?>/g, "dest IP")}) on 192.168.1.0/24`, "Traffic expected to SUCCEED (no VLANs/ACLs) - must be measured", "PENDING - requires Packet Tracer", "", `B-${t.id}.png`, ""]);
  });
  const wb2 = wb.addWorksheet("Baseline Isolation Tests");
  brows.forEach((r) => wb2.addRow(r));
  styleSheet(wb2, [10, 60, 34, 26, 14, 16, 30]);
  for (let r = 2; r <= brows.length; r++) wb2.getCell(`D${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: PEND } };
  // Measurements
  const mh = ["Path", "Source", "Destination", "Network", "Expected device path (design)", "Expected device hops", "Sim-mode one-way time (s) - ACTUAL", "Sim-mode round-trip time (s) - ACTUAL", "Realtime ping x100: min (ms)", "avg (ms)", "max (ms)", "Loss % (excluding warm-up)", "Warm-up failures", "Evidence file", "Notes"];
  const mrows = [mh];
  S.PATHS.forEach((p) => {
    ["Baseline (flat)", "Final (segmented)"].forEach((net) => {
      const route = net.startsWith("Base") ? p.baseline : p.final;
      mrows.push([p.id, p.src, p.dst, net, route.join(" > "), route.length - 2, "", "", "", "", "", "", "", `Q-${p.id}-${net.startsWith("Base") ? "base" : "final"}.png`, p.note]);
    });
  });
  const ws3 = wb.addWorksheet("Delay & RTT Measurements");
  mrows.forEach((r) => ws3.addRow(r));
  styleSheet(ws3, [6, 14, 14, 16, 60, 10, 16, 16, 12, 10, 10, 12, 10, 18, 30]);
  for (let r = 2; r <= mrows.length; r++) "GHIJKLM".split("").forEach((c) => (ws3.getCell(`${c}${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: PEND } }));
  // Metrics with live formulas
  const ws4 = wb.addWorksheet("Metrics (auto)");
  ws4.addRow(["Metric", "Formula basis", "Value (computes when results are entered)", "Target"]);
  const T = `'Final Design Tests'`;
  ws4.addRow(["Reachability rate (final)", "PASS among Connectivity tests / Connectivity tests marked PASS or FAIL", { formula: `IFERROR(COUNTIFS(${T}!B:B,"Connectivity",${T}!J:J,"PASS")/(COUNTIFS(${T}!B:B,"Connectivity",${T}!J:J,"PASS")+COUNTIFS(${T}!B:B,"Connectivity",${T}!J:J,"FAIL")),"PENDING")` }, "100%"]);
  ws4.addRow(["Isolation rate (final)", "PASS among Security block tests / tested block tests", { formula: `IFERROR(COUNTIFS(${T}!B:B,"Security",${T}!G:G,"BLOCKED*",${T}!J:J,"PASS")/(COUNTIFS(${T}!B:B,"Security",${T}!G:G,"BLOCKED*",${T}!J:J,"PASS")+COUNTIFS(${T}!B:B,"Security",${T}!G:G,"BLOCKED*",${T}!J:J,"FAIL")),"PENDING")` }, "100%"]);
  ws4.addRow(["IoT functional success", "PASS among IoT tests / tested IoT tests", { formula: `IFERROR(COUNTIFS(${T}!B:B,"IoT",${T}!J:J,"PASS")/(COUNTIFS(${T}!B:B,"IoT",${T}!J:J,"PASS")+COUNTIFS(${T}!B:B,"IoT",${T}!J:J,"FAIL")),"PENDING")` }, "100%"]);
  ws4.addRow(["Isolation rate (baseline)", "'Y' in Baseline sheet column E / filled rows", { formula: `IFERROR(COUNTIF('Baseline Isolation Tests'!E:E,"Y")/(COUNTIF('Baseline Isolation Tests'!E:E,"Y")+COUNTIF('Baseline Isolation Tests'!E:E,"N")),"PENDING")` }, "measured (expected low)"]);
  ws4.addRow(["Tests still pending", "Rows with PENDING", { formula: `COUNTIF(${T}!J:J,"PENDING")` }, "0"]);
  styleSheet(ws4, [30, 60, 34, 22]);
  [2, 3, 4, 5].forEach((r) => (ws4.getCell(`C${r}`).numFmt = "0.0%"));
  await wb.xlsx.writeFile(path.join(ROOT, "06_Testing", "Test_Plan_and_Results.xlsx"));
  fs.writeFileSync(path.join(ROOT, "06_Testing", "Test_Plan.csv"), toCsv(rows));
  fs.writeFileSync(path.join(ROOT, "06_Testing", "measurements_template.csv"), toCsv(mrows));
  console.log("test workbook done");
}
(async () => { await addressing(); await testplan(); })();
