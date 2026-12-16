// Generates SVG + PNG diagrams from spec.js (physical, logical, IoT data flow, ACL matrix)
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const S = require("./spec");
const OUT = path.join(__dirname, "..", "03_Diagrams");
const st = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "05_Security", "acl_static_verification.json")));

const FONT = "Helvetica, Arial, sans-serif";
const C = { navy: "#14213D", blue: "#1F6FB2", ink: "#1E293B", mute: "#64748B", line: "#94A3B8", bg: "#FFFFFF", ok: "#1E8E5A", bad: "#C0392B" };
const VC = { // fill, stroke per VLAN
  10: ["#E8F1FB", "#1F6FB2"], 20: ["#FDEDEC", "#B03A2E"], 30: ["#EAF6EF", "#1E8E5A"], 40: ["#FFF4E0", "#C77700"],
  50: ["#F1ECF9", "#6C3FB5"], 60: ["#E6F4F6", "#0E7C86"], 99: ["#EEF0F3", "#475569"], net: ["#F8FAFC", "#14213D"], inet: ["#F1F5F9", "#334155"],
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function txt(x, y, s, o = {}) {
  return `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${o.size || 13}" font-weight="${o.bold ? 700 : 400}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || "middle"}"${o.italic ? ' font-style="italic"' : ""}>${esc(s)}</text>`;
}
function box(x, y, w, h, fill, stroke, r = 8, extra = "") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.6" ${extra}/>`;
}
async function save(name, w, h, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${C.bg}"/>${body}</svg>`;
  fs.writeFileSync(path.join(OUT, name + ".svg"), svg);
  await sharp(Buffer.from(svg), { density: 144 }).png().toFile(path.join(OUT, name + ".png"));
  console.log("diagram", name);
}

// ------------------------------------------------------------------ physical topology
async function physical() {
  const W = 1920, H = 1010;
  const N = {}; // node centers
  const dev = Object.fromEntries(S.DEVICES.map((d) => [d.name, d]));
  const place = (name, x, y, w = 128, h = 62) => (N[name] = { x, y, w, h });
  place("SRV-INTERNET", 910, 70, 170); place("R-EDGE", 910, 205, 190, 66); place("SW-CORE", 910, 345, 170);
  place("SRV-IOT", 1330, 255, 160); place("SRV-DNS", 1330, 360, 160);
  place("SW-FL1", 420, 515, 160); place("SW-FL2", 1400, 515, 200);
  place("PC-ADM-01", 130, 705); place("PC-ADM-02", 290, 705); place("PC-FIN-01", 450, 705); place("AP-GUEST", 640, 705);
  place("LT-GUEST-01", 640, 895);
  place("PC-ENG-01", 920, 705); place("PC-IT-ADMIN", 1070, 705); place("AP-IOT", 1220, 705);
  place("IOT-MOTION-01", 1100, 895, 136); place("IOT-LIGHT-01", 1260, 895, 136);
  place("IOT-TEMP-01", 1390, 760); place("IOT-AC-01", 1530, 760); place("IOT-SMOKE-01", 1670, 760, 132); place("IOT-SIREN-01", 1810, 760, 132);
  let body = "";
  // floor zones
  body += box(40, 440, 720, 520, "#FBFCFE", "#CBD5E1", 14, 'stroke-dasharray="6 5"') + txt(60, 468, "FLOOR 1 - Administration, Finance/HR, Guest Wi-Fi", { anchor: "start", bold: true, fill: C.mute, size: 14 });
  body += box(800, 440, 1080, 520, "#FBFCFE", "#CBD5E1", 14, 'stroke-dasharray="6 5"') + txt(820, 468, "FLOOR 2 - Engineering/IT, Smart-office IoT", { anchor: "start", bold: true, fill: C.mute, size: 14 });
  body += box(1220, 215, 220, 190, "#FBFCFE", "#CBD5E1", 14, 'stroke-dasharray="6 5"') + txt(1330, 236, "SERVER ROOM", { bold: true, fill: C.mute, size: 12 });
  // links
  const edge = (a, b, t) => {
    const A = N[a], B = N[b];
    // clip to box borders (approx: from box center move toward other by half-height ratio)
    const pt = (P, Q) => { const dx = Q.x - P.x, dy = Q.y - P.y; const sx = (P.w / 2) / Math.abs(dx || 1e-6), sy = (P.h / 2) / Math.abs(dy || 1e-6); const s = Math.min(sx, sy); return { x: P.x + dx * s, y: P.y + dy * s }; };
    return { A: pt(A, B), B: pt(B, A) };
  };
  const shortPort = (p) => p.replace("GigabitEthernet", "G").replace("FastEthernet", "Fa").replace("Wireless0 ", "").replace(/ \(.*\)/, "");
  S.LINKS.forEach((l) => {
    const e = edge(l.a, l.b);
    const wl = l.cable === "Wireless";
    const trunk = /trunk/.test(l.mode);
    body += `<line x1="${e.A.x}" y1="${e.A.y}" x2="${e.B.x}" y2="${e.B.y}" stroke="${trunk ? C.navy : wl ? C.blue : C.line}" stroke-width="${trunk ? 3.4 : 1.8}" ${wl ? 'stroke-dasharray="7 6"' : ""}/>`;
    if (!wl) {
      const lab = (P, Q, s) => {
        const t = 0.2, x = P.x + (Q.x - P.x) * t, y = P.y + (Q.y - P.y) * t;
        const w = s.length * 6.6 + 8;
        return `<rect x="${x - w / 2}" y="${y - 9}" width="${w}" height="16" rx="3" fill="#FFFFFF" stroke="#E2E8F0"/>` + txt(x, y + 3.5, s, { size: 10.5, fill: C.mute });
      };
      body += lab(e.A, e.B, shortPort(l.ap)) + lab(e.B, e.A, shortPort(l.bp));
    }
  });
  // nodes
  Object.entries(N).forEach(([name, n]) => {
    const d = dev[name];
    const v = typeof d.vlan === "number" && d.type !== "Switch" ? d.vlan : d.name === "SRV-INTERNET" ? "inet" : "net";
    const [f, s] = VC[v];
    body += box(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h, f, s, 9);
    body += txt(n.x, n.y - 10, name, { bold: true, size: 13 });
    body += txt(n.x, n.y + 6, d.model.replace(" + PT-IOT-NM-1W", " (wireless)").replace("Laptop-PT + WPC300N", "Laptop (wireless)").replace("Cisco ", ""), { size: 10.5, fill: C.mute });
    const ipl = d.type === "Switch" ? `MGMT ${d.ip}` : d.addr === "DHCP" ? `VLAN ${d.vlan} - DHCP` : d.type === "Access Point" ? `VLAN ${d.vlan} bridge` : d.name === "R-EDGE" ? "G0/0 trunk | G0/1 198.51.100.1" : d.ip;
    body += txt(n.x, n.y + 21, ipl, { size: 10.5, fill: s });
  });
  // title + legend
  body += txt(40, 40, "Physical Topology - 21 mandatory devices", { anchor: "start", bold: true, size: 22, fill: C.navy });
  body += txt(40, 64, "SENG423 Group 6 | Cisco Packet Tracer design (tree, no Layer-2 loops)", { anchor: "start", size: 13, fill: C.mute });
  let lx = 40, ly = 985;
  const leg = [[10, "VLAN 10 ADMIN"], [20, "VLAN 20 FINANCE-HR"], [30, "VLAN 30 ENG-IT"], [40, "VLAN 40 IOT"], [50, "VLAN 50 GUEST"], [60, "VLAN 60 SERVERS"], [99, "VLAN 99 MGMT"]];
  leg.forEach(([v, l]) => { body += box(lx, ly - 12, 16, 14, VC[v][0], VC[v][1], 3) + txt(lx + 22, ly, l, { anchor: "start", size: 12 }); lx += 175; });
  body += `<line x1="${lx + 10}" y1="${ly - 5}" x2="${lx + 50}" y2="${ly - 5}" stroke="${C.navy}" stroke-width="3.4"/>` + txt(lx + 56, ly, "802.1Q trunk", { anchor: "start", size: 12 });
  body += `<line x1="${lx + 170}" y1="${ly - 5}" x2="${lx + 210}" y2="${ly - 5}" stroke="${C.blue}" stroke-width="1.8" stroke-dasharray="7 6"/>` + txt(lx + 216, ly, "Wi-Fi (WPA2)", { anchor: "start", size: 12 });
  await save("physical_topology", W, H, body);
}

// ------------------------------------------------------------------ logical diagram
async function logical() {
  const W = 1820, H = 900;
  let b = txt(40, 44, "Logical Design - Router-on-a-Stick, VLANs and ACL Placement", { anchor: "start", bold: true, size: 22, fill: C.navy });
  b += txt(40, 68, "All inter-VLAN traffic is routed (and filtered) by R-EDGE subinterfaces on one 802.1Q trunk", { anchor: "start", size: 13, fill: C.mute });
  // router
  b += box(560, 100, 700, 210, "#F8FAFC", C.navy, 12);
  b += txt(910, 132, "R-EDGE  (ISR 2911)  -  inter-VLAN routing | DHCP pools | ACLs", { bold: true, size: 16, fill: C.navy });
  const subs = S.VLANS.filter((v) => v.gw);
  subs.forEach((v, i) => {
    const x = 590 + i * 95;
    const acl = S.ACLS.find((a) => a.iface.endsWith("." + v.id));
    b += box(x, 152, 85, 66, VC[v.id][0], VC[v.id][1], 6);
    b += txt(x + 42, 174, `G0/0.${v.id}`, { bold: true, size: 13 });
    b += txt(x + 42, 192, v.gw, { size: 10.5 });
    b += txt(x + 42, 208, `dot1Q ${v.id}`, { size: 10.5, fill: C.mute });
    if (acl) {
      b += box(x - 2, 228, 89, 38, acl.dir === "in" ? "#FDEDEC" : "#FFF4E0", acl.dir === "in" ? C.bad : "#C77700", 5);
      b += txt(x + 42, 243, acl.name.replace("ACL_", ""), { bold: true, size: 10.5 });
      b += txt(x + 42, 258, acl.dir === "in" ? "inbound" : "outbound", { size: 10, fill: C.mute });
    }
  });
  b += txt(910, 292, "Standard ACL 10 on all VTY lines: SSH only from PC-IT-ADMIN 192.168.30.10", { size: 12, fill: C.mute });
  // internet
  b += box(1380, 140, 380, 130, VC.inet[0], VC.inet[1], 12);
  b += txt(1570, 170, "Simulated Internet", { bold: true, size: 15 });
  b += txt(1570, 192, "G0/1 198.51.100.1/24  ->  SRV-INTERNET .10", { size: 12 });
  b += txt(1570, 212, "www.publicweb.test", { size: 12, fill: C.mute });
  b += box(1450, 226, 240, 32, "#FDEDEC", C.bad, 5) + txt(1570, 247, "INTERNET_IN inbound: replies only", { bold: true, size: 11.5 });
  b += `<line x1="1260" y1="205" x2="1380" y2="205" stroke="${C.navy}" stroke-width="2.5"/>`;
  // trunk
  b += `<line x1="910" y1="310" x2="910" y2="360" stroke="${C.navy}" stroke-width="4"/>`;
  b += box(120, 360, 1580, 40, C.navy, C.navy, 8) + txt(910, 386, "802.1Q TRUNKS  (native VLAN 999, allowed 10,20,30,40,50,60,99)  -  SW-CORE  <->  SW-FL1 / SW-FL2", { bold: true, size: 14, fill: "#FFFFFF" });
  // VLAN cards
  const cards = S.VLANS.filter((v) => v.net);
  const cw = 220, gap = 20, x0 = (W - (cards.length * cw + (cards.length - 1) * gap)) / 2;
  cards.forEach((v, i) => {
    const x = x0 + i * (cw + gap), y = 440;
    b += `<line x1="${x + cw / 2}" y1="400" x2="${x + cw / 2}" y2="${y}" stroke="${VC[v.id][1]}" stroke-width="2.5"/>`;
    b += box(x, y, cw, 380, VC[v.id][0], VC[v.id][1], 12);
    b += txt(x + cw / 2, y + 30, `VLAN ${v.id}`, { bold: true, size: 18, fill: VC[v.id][1] });
    b += txt(x + cw / 2, y + 52, v.name, { bold: true, size: 14 });
    b += txt(x + cw / 2, y + 80, `${v.net}/24`, { size: 13 });
    b += txt(x + cw / 2, y + 98, `GW ${v.gw}`, { size: 12, fill: C.mute });
    b += txt(x + cw / 2, y + 116, v.dhcp ? "DHCP .21-.254" : "Static", { size: 12, fill: C.mute });
    const mem = S.DEVICES.filter((d) => d.vlan === v.id).map((d) => d.name + (d.addr === "static" ? " " + d.ip.split(".").slice(-1)[0].replace(/^/, ".") : ""));
    mem.forEach((m, k) => (b += txt(x + cw / 2, y + 150 + k * 20, m, { size: 12 })));
    const wrap = (s, n) => { const w = s.split(" "); const out = []; let cur = ""; w.forEach((t) => { if ((cur + " " + t).trim().length > n) { out.push(cur.trim()); cur = t; } else cur += " " + t; }); out.push(cur.trim()); return out; };
    b += txt(x + cw / 2, y + 290, "Blocked from:", { bold: true, size: 11.5, fill: C.bad });
    wrap(v.blocked, 30).slice(0, 4).forEach((ln, k) => (b += txt(x + cw / 2, y + 307 + k * 16, ln, { size: 11, fill: C.ink })));
  });
  b += txt(40, 870, "VLAN 999 NATIVE-PARK: trunk native VLAN and all unused (shut down) switch ports. No IP, no users.", { anchor: "start", size: 13, fill: C.mute });
  await save("logical_vlan_design", W, H, b);
}

// ------------------------------------------------------------------ IoT data flow
async function iotflow() {
  const W = 1820, H = 820;
  let b = txt(40, 44, "IoT Pipeline - Sensing > Connectivity > Processing > Actuation > Visualization", { anchor: "start", bold: true, size: 22, fill: C.navy });
  b += txt(40, 68, "Sensors and actuators live in VLAN 40; the rules engine lives on SRV-IOT in VLAN 60, so every automation crosses R-EDGE and its ACLs", { anchor: "start", size: 13, fill: C.mute });
  const col = [{ x: 60, t: "1  SENSE", s: "VLAN 40 sensors" }, { x: 470, t: "2  CONNECT", s: "R-EDGE + ACLs" }, { x: 880, t: "3  PROCESS", s: "SRV-IOT rules (VLAN 60)" }, { x: 1290, t: "4  ACTUATE", s: "VLAN 40 actuators" }];
  col.forEach((c) => { b += box(c.x, 100, 370, 58, C.navy, C.navy, 10) + txt(c.x + 185, 126, c.t, { bold: true, size: 17, fill: "#FFFFFF" }) + txt(c.x + 185, 146, c.s, { size: 12, fill: "#CBD5E1" }); });
  S.IOT_SCENARIOS.forEach((sc, i) => {
    const y = 190 + i * 160;
    const sd = S.DEVICES.find((d) => d.name === sc.sensor), ad = S.DEVICES.find((d) => d.name === sc.actuator);
    b += box(60, y, 370, 120, VC[40][0], VC[40][1], 10) + txt(245, y + 30, sc.sensor, { bold: true, size: 16 }) + txt(245, y + 52, sd.model.replace(" + PT-IOT-NM-1W", ""), { size: 12, fill: C.mute }) + txt(245, y + 74, sc.link, { size: 12 }) + txt(245, y + 98, `${sc.id}: ${sc.name}`, { size: 12, bold: true, fill: VC[40][1] });
    b += box(470, y, 370, 120, "#F8FAFC", C.navy, 10) + txt(655, y + 28, "G0/0.40 IN  ACL_IOT_IN  line 20: permit", { size: 12.5, bold: true }) + txt(655, y + 50, "-> routed ->", { size: 12, fill: C.mute }) + txt(655, y + 72, "G0/0.60 OUT  ACL_SERVERS_OUT  line 30: permit", { size: 12.5, bold: true }) + txt(655, y + 98, "all other IoT destinations: deny", { size: 12, fill: C.bad });
    b += box(880, y, 370, 120, VC[60][0], VC[60][1], 10) + txt(1065, y + 26, "SRV-IOT 192.168.60.10 condition", { bold: true, size: 13 });
    sc.rules.forEach((r, k) => { b += txt(1065, y + 52 + k * 36, "IF " + r.ifs, { size: 12 }) + txt(1065, y + 68 + k * 36, "THEN " + r.then.replace("Set ", ""), { size: 12, fill: VC[60][1] }); });
    b += box(1290, y, 370, 120, VC[40][0], VC[40][1], 10) + txt(1475, y + 30, sc.actuator, { bold: true, size: 16 }) + txt(1475, y + 52, ad.model.replace(" + PT-IOT-NM-1W", ""), { size: 12, fill: C.mute }) + txt(1475, y + 76, "server -> G0/0.60 IN -> G0/0.40 OUT", { size: 12 }) + txt(1475, y + 98, "(no ACL on these directions)", { size: 12, fill: C.mute });
    [430, 840, 1250].forEach((x) => (b += `<path d="M${x + 4} ${y + 60} L${x + 34} ${y + 60}" stroke="${C.blue}" stroke-width="3" marker-end="url(#ar)"/>`));
  });
  b += `<defs><marker id="ar" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${C.blue}"/></marker></defs>`;
  b += box(1700, 190, 90, 440, "#EAF6EF", C.ok, 10);
  b += `<text transform="translate(1752,410) rotate(-90)" font-family="${FONT}" font-size="15" font-weight="700" fill="${C.ok}" text-anchor="middle">5 VISUALIZE: PC-IT-ADMIN dashboard</text>`;
  b += txt(910, 700, "Visualization/monitoring: PC-IT-ADMIN (192.168.30.10) opens http://iot.office.local - permitted by ACL_SERVERS_OUT line 10; every other user is denied (line 40).", { size: 13.5 });
  b += txt(910, 726, "Trigger methods and some device properties are Packet Tracer version-dependent: verify during phase P0 before the demo.", { size: 13, fill: C.mute, italic: true });
  await save("iot_dataflow", W, H, b);
}

// ------------------------------------------------------------------ ACL matrix
async function matrix() {
  const Z = S.ZONES, cell = 92, x0 = 300, y0 = 190;
  const W = x0 + Z.length * cell + 60, H = y0 + Z.length * cell + 130;
  let b = txt(40, 44, "Access-Control Matrix (ICMP round trip)", { anchor: "start", bold: true, size: 22, fill: C.navy });
  b += txt(40, 68, `Intended policy vs. static ACL analysis of R-EDGE: ${st.summary.matrixCells - st.summary.matrixMismatches}/${st.summary.matrixCells} cells agree (analysis, not a Packet Tracer measurement)`, { anchor: "start", size: 13, fill: C.mute });
  b += txt(x0 + (Z.length * cell) / 2, 110, "DESTINATION", { bold: true, size: 13, fill: C.mute });
  b += `<text transform="translate(40,${y0 + (Z.length * cell) / 2}) rotate(-90)" font-family="${FONT}" font-size="13" font-weight="700" fill="${C.mute}" text-anchor="middle">SOURCE</text>`;
  Z.forEach((z, j) => {
    const lines = z.label.split(" ");
    b += txt(x0 + j * cell + cell / 2, 150, lines[0], { bold: true, size: 12 }) + txt(x0 + j * cell + cell / 2, 168, lines.slice(1).join(" "), { size: 10.5, fill: C.mute });
  });
  Z.forEach((zs, i) => {
    b += txt(x0 - 14, y0 + i * cell + cell / 2 + 4, zs.label, { anchor: "end", bold: true, size: 13 });
    Z.forEach((zd, j) => {
      const m = st.matrix.find((r) => r.src === zs.key && r.dst === zd.key);
      const x = x0 + j * cell, y = y0 + i * cell;
      let f = "#F1F5F9", s = "#CBD5E1", t = "n/a", tc = C.mute;
      if (m) { const ok = m.computed === "Y"; f = ok ? "#E3F4EA" : "#FBE4E2"; s = ok ? C.ok : C.bad; t = ok ? "ALLOW" : "BLOCK"; tc = s; if (!m.match) { f = "#FFF200"; t = "MISMATCH"; } }
      b += box(x + 3, y + 3, cell - 6, cell - 6, f, s, 6) + txt(x + cell / 2, y + cell / 2 + 5, t, { bold: true, size: 13, fill: tc });
    });
  });
  b += txt(40, H - 50, "Rows: who starts the conversation. A cell is ALLOW only if the request AND the reply both pass every ACL (Cisco ACLs are stateless).", { anchor: "start", size: 13, fill: C.ink });
  b += txt(40, H - 26, "PC-IT-ADMIN is the only host allowed to manage switches, open the IoT dashboard and ping IoT devices. Internet hosts cannot open sessions inward.", { anchor: "start", size: 13, fill: C.ink });
  await save("acl_matrix", W, H, b);
}

(async () => { await physical(); await logical(); await iotflow(); await matrix(); })();
