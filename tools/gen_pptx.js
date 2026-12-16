// 15-minute presentation (14 slides, 3 presenters x 5:00) generated from spec.js
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const S = require("./spec");
const SKILL = process.env.PPTX_SKILL_DIR || ""; // local path removed for publication (unused)
const { applyTheme } = require("./apply_theme.js");
const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "09_Presentation", "G6_SENG423_Presentation.pptx");
const st = JSON.parse(fs.readFileSync(path.join(ROOT, "05_Security", "acl_static_verification.json")));

const THEME = {
  name: "G6 Navy",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: { dk1: "1E293B", lt1: "FFFFFF", dk2: "14213D", lt2: "F2F4F7", accent1: "1F6FB2", accent2: "1E8E5A", accent3: "C0392B", accent4: "C77700", accent5: "64748B", accent6: "0E7C86", hlink: "1F6FB2", folHlink: "6C3FB5" },
};
const H = { navy: "14213D", blue: "1F6FB2", ink: "1E293B", mute: "64748B", light: "F2F4F7", line: "D5DCE5", ok: "1E8E5A", bad: "C0392B", amber: "C77700", teal: "0E7C86", white: "FFFFFF", ice: "CADCFC" };
const VLANC = { 10: "1F6FB2", 20: "B03A2E", 30: "1E8E5A", 40: "C77700", 50: "6C3FB5", 60: "0E7C86", 99: "475569" };

async function icon(Comp, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: String(size) }));
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}
const img = (p) => path.join(ROOT, "03_Diagrams", p);

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
  pres.title = "Office Network Design Using Cisco Packet Tracer";
  pres.subject = "SENG423 Group 6 IoT project";
  pres.author = "SENG423 Group 6";
  pres.company = "Ankara Yildirim Beyazit University";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  // ---------------- layouts
  pres.defineSlideMaster({
    title: "TITLE_DARK",
    background: { color: H.navy },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 2.0, w: 7.6, h: 1.9, fontSize: 40, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.7, y: 4.05, w: 7.6, h: 0.9, fontSize: 18, color: H.ice, valign: "top", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: H.white },
    margin: [0.5, 0.6, 0.6, 0.6],
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 10.2, h: 0.85, fontSize: 32, bold: true, color: C.text2, valign: "middle", align: "left", margin: 0 }, text: "" } },
      { text: { text: "SENG423 IoT · Group 6 · Office Network Design Using Cisco Packet Tracer", options: { x: 0.6, y: 7.02, w: 9, h: 0.3, fontSize: 10, color: H.mute, margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.02, w: 0.6, h: 0.3, fontSize: 10, color: H.mute, align: "right" },
  });
  pres.defineSlideMaster({
    title: "CLOSING_DARK",
    background: { color: H.navy },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 10.2, h: 0.85, fontSize: 32, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: 12.2, y: 7.02, w: 0.6, h: 0.3, fontSize: 10, color: H.ice, align: "right" },
  });

  const presenter = (slide, n, dark = false) => {
    const s = S.PROJECT.students[n - 1];
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.95, y: 0.5, w: 1.8, h: 0.5, fill: { color: dark ? "22325A" : H.light }, line: { color: dark ? "22325A" : H.light }, rectRadius: 0.1, objectName: "presenter-chip" });
    slide.addText([{ text: `Presenter ${n}`, options: { bold: true, breakLine: true } }, { text: s.id, options: { fontSize: 10 } }], { x: 10.95, y: 0.5, w: 1.8, h: 0.5, fontSize: 11, color: dark ? H.ice : H.navy, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "presenter-text" });
  };
  const circleIcon = async (slide, Comp, x, y, d, bg, fg = H.white, name = "icon") => {
    slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg }, objectName: name + "-circle" });
    slide.addImage({ data: await icon(Comp, fg), x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52, objectName: name });
  };
  const card = (slide, x, y, w, h, fill = H.light, name = "card") =>
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.08, objectName: name });
  const T = (slide, text, o) => slide.addText(text, Object.assign({ isTextBox: true, margin: 0, color: H.ink, fontSize: 14, valign: "top" }, o));

  const line = (slide, x1, y1, x2, y2, color, width, name, dash) => {
    const o = { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(Math.abs(x2 - x1), 0.001), h: Math.max(Math.abs(y2 - y1), 0.001), line: { color, width }, objectName: name };
    if (dash) o.line.dashType = "dash";
    if ((x2 < x1) !== (y2 < y1)) o.flipH = true;
    slide.addShape(pres.shapes.LINE, o);
  };
  const node = (slide, cx, cy, w, h, lines, fill, txt, name, size = 12) => {
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx - w / 2, y: cy - h / 2, w, h, fill: { color: fill }, line: { color: fill === H.white ? H.line : fill }, rectRadius: 0.06, objectName: name });
    T(slide, lines.map((t, i) => ({ text: t, options: { bold: i === 0, fontSize: i === 0 ? size : size - 1.5, breakLine: i < lines.length - 1 } })), { x: cx - w / 2, y: cy - h / 2, w, h, color: txt, align: "center", valign: "middle", fontSize: size, objectName: name + "-text" });
  };
  const devCount = S.DEVICES.length, iotCount = S.DEVICES.filter((d) => /IoT/.test(d.type)).length;
  const nC = S.TESTS.filter((t) => t.cat === "Connectivity").length, nS = S.TESTS.filter((t) => t.cat === "Security").length, nI = S.TESTS.filter((t) => t.cat === "IoT").length;

  // ================= SECTION 1 (Presenter 1)
  pres.addSection({ title: "Problem & Architecture (Presenter 1)" });
  // 1 Title
  let s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "Problem & Architecture (Presenter 1)" });
  s.addText("Office Network Design Using Cisco Packet Tracer", { placeholder: "title" });
  s.addText("A segmented smart office with IoT isolation, ACL enforcement and measurable validation", { placeholder: "body" });
  T(s, "SENG423 Internet of Things · Group 6 · Implementation track", { x: 0.7, y: 1.2, w: 7.6, h: 0.4, fontSize: 14, color: H.ice });
  T(s, S.PROJECT.students.map((x) => x.id).join("   ·   "), { x: 0.7, y: 5.4, w: 7.6, h: 0.4, fontSize: 16, color: H.white, bold: true });
  T(s, "Ankara Yıldırım Beyazıt University · Department of Software Engineering", { x: 0.7, y: 5.85, w: 7.6, h: 0.4, fontSize: 12, color: H.ice });
  const stats = [[String(devCount), "devices"], ["7", "VLANs in use"], [String(S.ACLS.length), "extended ACLs"], ["3", "IoT scenarios"]];
  stats.forEach(([v, l], i) => {
    const x = 9.0 + (i % 2) * 2.0, y = 2.0 + Math.floor(i / 2) * 1.75;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 1.8, h: 1.55, fill: { color: "22325A" }, line: { color: "2E4373" }, rectRadius: 0.1, objectName: "stat-card-" + i });
    T(s, v, { x, y: y + 0.18, w: 1.8, h: 0.75, fontSize: 40, bold: true, color: H.white, align: "center", valign: "middle" });
    T(s, l, { x, y: y + 0.95, w: 1.8, h: 0.4, fontSize: 13, color: H.ice, align: "center" });
  });
  s.addNotes("PRESENTER 1 (22050911039) — 0:30. Introduce the team and the project: an office network redesigned as a segmented smart office in Cisco Packet Tracer.");

  // 2 Problem
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem & Architecture (Presenter 1)" });
  s.addText("Flat office networks give IoT devices too much reach", { placeholder: "title" });
  presenter(s, 1);
  card(s, 0.6, 1.5, 5.9, 4.3, "FBE4E2", "card-flat");
  card(s, 6.85, 1.5, 5.9, 4.3, "E3F4EA", "card-seg");
  await circleIcon(s, fa.FaProjectDiagram, 0.9, 1.75, 0.7, H.bad, H.white, "icon-flat");
  await circleIcon(s, fa.FaShieldAlt, 7.15, 1.75, 0.7, H.ok, H.white, "icon-seg");
  T(s, "Typical flat office LAN", { x: 1.8, y: 1.85, w: 4.5, h: 0.5, fontSize: 20, bold: true, color: H.bad });
  T(s, "Our segmented smart office", { x: 8.05, y: 1.85, w: 4.5, h: 0.5, fontSize: 20, bold: true, color: H.ok });
  T(s, [
    { text: "One subnet: every device can reach every device", options: { bullet: true, breakLine: true } },
    { text: "A hacked sensor can reach Finance and HR", options: { bullet: true, breakLine: true } },
    { text: "Guests share the corporate network", options: { bullet: true, breakLine: true } },
    { text: "Anyone can try to log in to switches", options: { bullet: true } },
  ], { x: 0.9, y: 2.75, w: 5.4, h: 2.8, fontSize: 16, paraSpaceAfter: 8 });
  T(s, [
    { text: "Separate VLAN per function, including IoT", options: { bullet: true, breakLine: true } },
    { text: "IoT devices may reach only the IoT server", options: { bullet: true, breakLine: true } },
    { text: "Guests get Internet only", options: { bullet: true, breakLine: true } },
    { text: "Only the IT admin manages devices", options: { bullet: true } },
  ], { x: 7.15, y: 2.75, w: 5.4, h: 2.8, fontSize: 16, paraSpaceAfter: 8 });
  T(s, [{ text: "Why it matters: ", options: { bold: true } }, { text: "the Mirai botnet peaked at about 600,000 infected IoT devices (Antonakakis et al., USENIX Security 2017)." }], { x: 0.6, y: 6.1, w: 12.1, h: 0.5, fontSize: 14, color: H.mute });
  s.addNotes("PRESENTER 1 — 1:00. Contrast flat vs segmented. Mirai figure is from the cited USENIX paper (reference [12] in the report).");

  // 3 Objectives
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem & Architecture (Presenter 1)" });
  s.addText("Four measurable objectives", { placeholder: "title" });
  presenter(s, 1);
  const objs = [
    [fa.FaRoute, "O1 Reachability", "Every legitimate flow works", "Target: 100% of " + nC + " connectivity tests", H.blue],
    [fa.FaLock, "O2 Isolation", "Guest, IoT, management and Internet boundaries hold", "Target: 100% of " + nS + " security tests blocked", H.bad],
    [fa.FaMicrochip, "O3 Working IoT", "Sense, connect, process, actuate, visualize", "Target: 3 scenarios, " + nI + " IoT tests", H.amber],
    [fa.FaStopwatch, "O4 Cost of segmentation", "Delay and hops vs a flat baseline", "Target: 5 paths measured in both designs", H.teal],
  ];
  for (let i = 0; i < 4; i++) {
    const [ic, t1, t2, t3, col] = objs[i];
    const x = 0.6 + i * 3.1;
    card(s, x, 1.6, 2.85, 4.6, H.light, "obj-card-" + i);
    await circleIcon(s, ic, x + 0.3, 1.9, 0.8, col, H.white, "obj-icon-" + i);
    T(s, t1, { x: x + 0.3, y: 2.95, w: 2.3, h: 0.8, fontSize: 19, bold: true, color: H.navy });
    T(s, t2, { x: x + 0.3, y: 3.8, w: 2.3, h: 1.1, fontSize: 15 });
    T(s, t3, { x: x + 0.3, y: 5.05, w: 2.3, h: 0.9, fontSize: 13, color: col, bold: true });
  }
  s.addNotes("PRESENTER 1 — 1:00. The catalog metrics are reachability, isolation and simulated link delay; O3 makes the IoT part explicit.");

  // 4 Scenario
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem & Architecture (Presenter 1)" });
  s.addText("A two-floor smart office with six functions", { placeholder: "title" });
  presenter(s, 1);
  const segs = [
    [10, "Administration", "PC-ADM-01, PC-ADM-02", fa.FaUserTie],
    [20, "Finance / HR", "PC-FIN-01 (sensitive data)", fa.FaCoins],
    [30, "Engineering / IT", "PC-ENG-01, PC-IT-ADMIN", fa.FaLaptopCode],
    [40, "IoT devices", "Motion, light, temperature, AC, smoke, siren", fa.FaMicrochip],
    [50, "Guest Wi-Fi", "LT-GUEST-01 (visitor laptop)", fa.FaWifi],
    [60, "Servers", "SRV-IOT (rules), SRV-DNS (DNS + intranet)", fa.FaServer],
  ];
  for (let i = 0; i < 6; i++) {
    const [v, n, m, ic] = segs[i];
    const x = 0.6 + (i % 3) * 4.1, y = 1.55 + Math.floor(i / 3) * 2.25;
    card(s, x, y, 3.85, 2.0, H.light, "seg-card-" + i);
    await circleIcon(s, ic, x + 0.25, y + 0.3, 0.75, VLANC[v], H.white, "seg-icon-" + i);
    T(s, n, { x: x + 1.2, y: y + 0.28, w: 2.5, h: 0.45, fontSize: 18, bold: true, color: H.navy });
    T(s, "VLAN " + v, { x: x + 1.2, y: y + 0.72, w: 2.5, h: 0.35, fontSize: 13, bold: true, color: VLANC[v] });
    T(s, m, { x: x + 0.25, y: y + 1.2, w: 3.4, h: 0.7, fontSize: 13, color: H.ink });
  }
  T(s, [{ text: "Plus: ", options: { bold: true } }, { text: "VLAN 99 for switch management, and a simulated Internet web server behind R-EDGE." }], { x: 0.6, y: 6.2, w: 12.1, h: 0.45, fontSize: 14, color: H.mute });
  s.addNotes("PRESENTER 1 — 1:00. Walk the six segments quickly. Mention that the device count was deliberately kept small: " + devCount + " devices.");

  // 5 Architecture
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem & Architecture (Presenter 1)" });
  s.addText("Physical architecture: simple tree, one policy point", { placeholder: "title" });
  presenter(s, 1);
  {
    const P = { inet: [4.95, 1.8], edge: [4.95, 2.7], core: [4.95, 3.6], srv: [8.05, 3.6], fl1: [2.6, 4.5], fl2: [7.3, 4.5] };
    const L1 = [[1.25, 5.65], [2.6, 5.65], [3.95, 5.65]], L2 = [[5.65, 5.65], [7.0, 5.65], [8.35, 5.65]];
    line(s, ...P.inet, ...P.edge, H.mute, 1.5, "ln-inet");
    line(s, ...P.edge, ...P.core, H.navy, 4, "ln-trunk-core");
    line(s, ...P.core, ...P.srv, H.mute, 1.5, "ln-srv");
    line(s, ...P.core, ...P.fl1, H.navy, 4, "ln-trunk-fl1");
    line(s, ...P.core, ...P.fl2, H.navy, 4, "ln-trunk-fl2");
    L1.forEach((e, i) => line(s, ...P.fl1, ...e, H.mute, 1.5, "ln-fl1-" + i));
    L2.forEach((e, i) => line(s, ...P.fl2, ...e, H.mute, 1.5, "ln-fl2-" + i));
    node(s, ...P.inet, 2.3, 0.5, ["SRV-INTERNET", "198.51.100.10"], H.white, H.ink, "n-inet");
    node(s, ...P.edge, 2.3, 0.55, ["R-EDGE  ISR 2911", "routing · DHCP · ACLs"], H.navy, H.white, "n-edge");
    node(s, ...P.core, 2.3, 0.55, ["SW-CORE  2960", "MGMT 192.168.99.11"], H.white, H.ink, "n-core");
    node(s, ...P.srv, 2.3, 0.75, ["Servers · VLAN 60", "SRV-IOT .10 · SRV-DNS .11"], "E6F4F6", H.ink, "n-srv");
    node(s, ...P.fl1, 2.0, 0.55, ["SW-FL1  Floor 1", "MGMT .12"], H.white, H.ink, "n-fl1");
    node(s, ...P.fl2, 2.0, 0.55, ["SW-FL2  Floor 2", "MGMT .13"], H.white, H.ink, "n-fl2");
    const e1 = [["PC-ADM-01/02", "VLAN 10", "E8F1FB"], ["PC-FIN-01", "VLAN 20", "FDEDEC"], ["AP-GUEST ⇢ laptop", "VLAN 50 Wi-Fi", "F1ECF9"]];
    const e2 = [["PC-ENG-01, IT-ADMIN", "VLAN 30", "EAF6EF"], ["AP-IOT ⇢ motion, light", "VLAN 40 Wi-Fi", "FFF4E0"], ["Temp, AC, smoke, siren", "VLAN 40 wired", "FFF4E0"]];
    e1.forEach((e, i) => node(s, ...L1[i], 1.28, 0.8, [e[0], e[1]], e[2], H.ink, "n-e1-" + i, 11.5));
    e2.forEach((e, i) => node(s, ...L2[i], 1.28, 0.8, [e[0], e[1]], e[2], H.ink, "n-e2-" + i, 11.5));
    T(s, "802.1Q trunks", { x: 5.2, y: 3.0, w: 1.6, h: 0.3, fontSize: 11, color: H.navy, bold: true });
  }
  const callouts = [
    [fa.FaRandom, "Router-on-a-stick", "R-EDGE routes and filters all inter-VLAN traffic on one 802.1Q trunk."],
    [fa.FaSitemap, "Loop-free tree", "SW-CORE feeds two floor switches; servers sit on the core."],
    [fa.FaGlobe, "Simulated Internet", "Web server on R-EDGE G0/1; inbound sessions blocked."],
  ];
  for (let i = 0; i < 3; i++) {
    const [ic, t1, t2] = callouts[i];
    const y = 1.45 + i * 1.6;
    card(s, 9.6, y, 3.15, 1.45, H.light, "callout-" + i);
    await circleIcon(s, ic, 9.8, y + 0.2, 0.55, H.navy, H.white, "callout-icon-" + i);
    T(s, t1, { x: 10.5, y: y + 0.27, w: 2.15, h: 0.4, fontSize: 15, bold: true, color: H.navy });
    T(s, t2, { x: 9.8, y: y + 0.82, w: 2.85, h: 0.6, fontSize: 12 });
  }
  T(s, "Simplified view of the 21 devices. Port-level diagram: report, Section 4.1.", { x: 0.6, y: 6.3, w: 8.75, h: 0.35, fontSize: 11, color: H.mute, italic: true });
  s.addNotes("PRESENTER 1 — 1:30. Explain why router-on-a-stick (one place for routing, DHCP and ACLs) and the trade-off (hairpin through the router). Hand-off: 'That is the physical design. [Presenter 2] will now explain how we divided it logically and secured it.'");

  // ================= SECTION 2 (Presenter 2)
  pres.addSection({ title: "Design & Security (Presenter 2)" });
  // 6 VLAN table
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Design & Security (Presenter 2)" });
  s.addText("VLAN and IP addressing plan", { placeholder: "title" });
  presenter(s, 2);
  const hdr = ["VLAN", "Name", "Subnet", "Gateway", "Addressing", "Members"].map((t) => ({ text: t, options: { bold: true, color: H.white, fill: { color: H.navy } } }));
  const rows = [hdr];
  S.VLANS.filter((v) => v.net).forEach((v, i) => {
    const f = { color: i % 2 ? "FFFFFF" : H.light };
    rows.push([
      { text: String(v.id), options: { bold: true, color: H.white, fill: { color: VLANC[v.id] }, align: "center" } },
      { text: v.name, options: { bold: true, fill: f } },
      { text: v.net + "/24", options: { fill: f } },
      { text: v.gw, options: { fill: f } },
      { text: v.dhcp ? "DHCP .21–.254" : "Static", options: { fill: f } },
      { text: v.members, options: { fill: f } },
    ]);
  });
  s.addTable(rows, { x: 0.6, y: 1.45, w: 12.1, colW: [0.8, 1.6, 2.0, 1.75, 1.75, 4.2], fontSize: 13, color: H.ink, border: { type: "solid", pt: 0.5, color: H.line }, rowH: 0.5, valign: "middle", objectName: "vlan-table" });
  T(s, [{ text: "Also: ", options: { bold: true } }, { text: "VLAN 999 is the trunk native VLAN and holds every unused port (shut down). Internet: 198.51.100.0/24 (documentation range), server .10." }], { x: 0.6, y: 5.75, w: 12.1, h: 0.7, fontSize: 14, color: H.mute });
  s.addNotes("PRESENTER 2 (22050911032) — 1:15. One /24 per function, gateways are .1 on the router, .1–.20 excluded from DHCP. PC-IT-ADMIN is static .10 so ACLs can identify the administrator.");

  // 7 Routing & services
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Design & Security (Presenter 2)" });
  s.addText("Routing and network services", { placeholder: "title" });
  presenter(s, 2);
  card(s, 0.6, 1.45, 8.5, 2.05, H.light, "router-box");
  T(s, "R-EDGE · ISR 2911 · G0/0 with one 802.1Q subinterface per VLAN", { x: 0.85, y: 1.55, w: 8.0, h: 0.4, fontSize: 15, bold: true, color: H.navy });
  const subs = S.VLANS.filter((v) => v.gw);
  subs.forEach((v, i) => {
    const x = 0.85 + i * 1.17;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.05, w: 1.07, h: 0.72, fill: { color: VLANC[v.id] }, line: { color: VLANC[v.id] }, rectRadius: 0.06, objectName: "sub-" + v.id });
    T(s, [{ text: "G0/0." + v.id, options: { bold: true, breakLine: true } }, { text: "." + v.gw.split(".").slice(2).join("."), options: { fontSize: 11 } }], { x, y: 2.05, w: 1.07, h: 0.72, fontSize: 13, color: H.white, align: "center", valign: "middle" });
    const a = S.ACLS.find((z) => z.iface.endsWith("." + v.id));
    if (a) T(s, (a.dir === "in" ? "▲ in: " : "▼ out: ") + a.name.replace("ACL_", ""), { x: x - 0.05, y: 2.85, w: 1.17, h: 0.5, fontSize: 10, bold: true, color: a.dir === "in" ? H.bad : H.amber, align: "center" });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 3.75, w: 8.5, h: 0.5, fill: { color: H.navy }, line: { color: H.navy }, rectRadius: 0.06, objectName: "trunk-bar" });
  T(s, "802.1Q trunks · native VLAN 999 · allowed 10, 20, 30, 40, 50, 60, 99", { x: 0.6, y: 3.75, w: 8.5, h: 0.5, fontSize: 14, bold: true, color: H.white, align: "center", valign: "middle" });
  const sw = [["SW-CORE", [60], "servers · MGMT .11"], ["SW-FL1", [10, 20, 50], "Admin, Finance, Guest AP · MGMT .12"], ["SW-FL2", [30, 40], "Eng/IT, IoT AP + wired IoT · MGMT .13"]];
  sw.forEach(([n, vl, d], i) => {
    const x = 0.6 + i * 2.9;
    card(s, x, 4.5, 2.7, 1.75, H.light, "sw-" + i);
    T(s, n, { x: x + 0.2, y: 4.62, w: 2.3, h: 0.4, fontSize: 16, bold: true, color: H.navy });
    vl.forEach((v, k) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.2 + k * 0.72, y: 5.08, w: 0.62, h: 0.36, fill: { color: VLANC[v] }, line: { color: VLANC[v] }, rectRadius: 0.05, objectName: "sw-vlan-" + i + "-" + k });
      T(s, String(v), { x: x + 0.2 + k * 0.72, y: 5.08, w: 0.62, h: 0.36, fontSize: 12, bold: true, color: H.white, align: "center", valign: "middle" });
    });
    T(s, d, { x: x + 0.2, y: 5.55, w: 2.35, h: 0.6, fontSize: 11.5, color: H.mute });
  });
  const svc = [
    [fa.FaExchangeAlt, "Inter-VLAN routing", "7 subinterfaces, gateways .1"],
    [fa.FaIdCard, "DHCP on R-EDGE", "Pools for VLANs 10–50"],
    [fa.FaBook, "DNS + intranet", "SRV-DNS 192.168.60.11"],
    [fa.FaWifi, "Two WPA2 SSIDs", "OFFICE-GUEST · OFFICE-IOT"],
    [fa.FaTerminal, "SSH-only management", "VLAN 99, ACL 10 on VTY"],
  ];
  for (let i = 0; i < svc.length; i++) {
    const [ic, t1, t2] = svc[i];
    const y = 1.5 + i * 0.95;
    await circleIcon(s, ic, 9.5, y, 0.6, H.blue, H.white, "svc-icon-" + i);
    T(s, t1, { x: 10.25, y: y - 0.02, w: 2.5, h: 0.35, fontSize: 15, bold: true, color: H.navy });
    T(s, t2, { x: 10.25, y: y + 0.33, w: 2.5, h: 0.35, fontSize: 12, color: H.mute });
  }
  s.addNotes("PRESENTER 2 — 1:00. Every VLAN gateway is a subinterface on R-EDGE; ACLs sit on four subinterfaces plus G0/1. Router-hosted DHCP avoids relay configuration. Wireless APs bridge into VLAN 50 and VLAN 40.");

  // 8 IoT
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Design & Security (Presenter 2)" });
  s.addText("IoT integration: every automation crosses the router", { placeholder: "title" });
  presenter(s, 2);
  const colX = [0.6, 3.68, 6.76, 9.84], colW = 2.86;
  ["1  Sense · VLAN 40", "2  Connect · R-EDGE ACLs", "3  Process · SRV-IOT", "4  Actuate · VLAN 40"].forEach((h, i) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: colX[i], y: 1.45, w: colW, h: 0.48, fill: { color: H.navy }, line: { color: H.navy }, rectRadius: 0.06, objectName: "iot-head-" + i });
    T(s, h, { x: colX[i], y: 1.45, w: colW, h: 0.48, fontSize: 14, bold: true, color: H.white, align: "center", valign: "middle" });
  });
  const rowsI = [
    ["S1 · Motion lighting", "IOT-MOTION-01", "Wi-Fi OFFICE-IOT", "IF motion detected", "THEN light ON (else OFF)", "IOT-LIGHT-01", "Smart light (Wi-Fi)"],
    ["S2 · HVAC control", "IOT-TEMP-01", "Wired, SW-FL2", "IF temperature > 26 °C", "THEN AC ON (OFF < 24 °C)", "IOT-AC-01", "Air conditioner"],
    ["S3 · Fire alarm", "IOT-SMOKE-01", "Wired, SW-FL2", "IF smoke alarm", "THEN siren ON (OFF when clear)", "IOT-SIREN-01", "Siren"],
  ];
  rowsI.forEach((r, k) => {
    const y = 2.1 + k * 1.3;
    card(s, colX[0], y, colW, 1.15, "FFF4E0", "iot-sense-" + k);
    T(s, [{ text: r[1], options: { bold: true, fontSize: 15, breakLine: true } }, { text: r[0], options: { color: H.amber, bold: true, breakLine: true } }, { text: r[2], options: { color: H.mute } }], { x: colX[0] + 0.15, y: y + 0.1, w: colW - 0.3, h: 0.95, fontSize: 12, valign: "middle" });
    card(s, colX[1], y, colW, 1.15, H.light, "iot-conn-" + k);
    T(s, [{ text: "✔ ACL_IOT_IN line 20", options: { breakLine: true } }, { text: "✔ ACL_SERVERS_OUT line 30", options: { breakLine: true } }, { text: "✖ every other destination", options: { color: H.bad } }], { x: colX[1] + 0.15, y: y + 0.1, w: colW - 0.3, h: 0.95, fontSize: 12, valign: "middle", color: H.ok });
    card(s, colX[2], y, colW, 1.15, "E6F4F6", "iot-proc-" + k);
    T(s, [{ text: r[3], options: { bold: true, breakLine: true } }, { text: r[4] }], { x: colX[2] + 0.15, y: y + 0.1, w: colW - 0.3, h: 0.95, fontSize: 13, valign: "middle", color: H.ink });
    card(s, colX[3], y, colW, 1.15, "FFF4E0", "iot-act-" + k);
    T(s, [{ text: r[5], options: { bold: true, fontSize: 15, breakLine: true } }, { text: r[6], options: { color: H.mute } }], { x: colX[3] + 0.15, y: y + 0.1, w: colW - 0.3, h: 0.95, fontSize: 12, valign: "middle" });
    [0, 1, 2].forEach((c) => s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: colX[c] + colW + 0.04, y: y + 0.47, w: 0.14, h: 0.2, rotate: 90, fill: { color: H.blue }, line: { color: H.blue }, objectName: "iot-arrow-" + k + "-" + c }));
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 6.05, w: 12.1, h: 0.55, fill: { color: "E3F4EA" }, line: { color: "E3F4EA" }, rectRadius: 0.06, objectName: "iot-visualize" });
  T(s, [{ text: "5  Visualize: ", options: { bold: true, color: H.ok } }, { text: "only PC-IT-ADMIN (192.168.30.10) may open the dashboard at http://iot.office.local — ACL_SERVERS_OUT line 10." }], { x: 0.8, y: 6.05, w: 11.8, h: 0.55, fontSize: 13, valign: "middle" });
  s.addNotes("PRESENTER 2 — 1:30. Three scenarios: motion lighting, temperature and AC, smoke and siren. The rules engine is on SRV-IOT in VLAN 60, so sensor reports and actuator commands pass through ACL_IOT_IN and ACL_SERVERS_OUT. Some triggers depend on the Packet Tracer version; fallbacks are documented.");

  // 9 Security
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Design & Security (Presenter 2)" });
  s.addText("Security policy: five ACLs, least privilege", { placeholder: "title" });
  presenter(s, 2);
  const aclShort = { ACL_GUEST_IN: "Guests: Internet only", ACL_IOT_IN: "IoT: IoT server only", ACL_SERVERS_OUT: "SRV-IOT: IoT + IT admin only", ACL_MGMT_OUT: "Management: IT admin only", ACL_INTERNET_IN: "Internet: replies only" };
  S.ACLS.forEach((a, i) => {
    const y = 1.5 + i * 0.86;
    const inb = a.dir === "in";
    card(s, 0.6, y, 6.3, 0.74, H.light, "acl-card-" + i);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.75, y: y + 0.17, w: 0.85, h: 0.4, fill: { color: inb ? H.bad : H.amber }, line: { color: inb ? H.bad : H.amber }, rectRadius: 0.06, objectName: "acl-dir-" + i });
    T(s, inb ? "IN" : "OUT", { x: 0.75, y: y + 0.17, w: 0.85, h: 0.4, fontSize: 12, bold: true, color: H.white, align: "center", valign: "middle" });
    T(s, a.name, { x: 1.8, y: y + 0.08, w: 2.9, h: 0.32, fontSize: 14, bold: true, color: H.navy });
    T(s, a.iface.replace("GigabitEthernet", "G"), { x: 1.8, y: y + 0.4, w: 2.9, h: 0.3, fontSize: 12, color: H.mute });
    T(s, aclShort[a.name], { x: 4.6, y: y + 0.08, w: 2.2, h: 0.6, fontSize: 13, valign: "middle" });
  });
  T(s, "+ Standard ACL 10 on every VTY line: SSH only from 192.168.30.10", { x: 0.6, y: 5.85, w: 6.3, h: 0.4, fontSize: 13, color: H.mute });
  {
    const ab = { ADMIN: "ADM", FIN: "FIN", ENG: "ENG", ITADM: "IT", IOT: "IOT", GUEST: "GST", DNS: "DNS", IOTSRV: "IOTS", MGMT: "MGT", INET: "NET" };
    const rl = { ADMIN: "ADMIN", FIN: "FINANCE", ENG: "ENG", ITADM: "IT-ADMIN", IOT: "IOT", GUEST: "GUEST", DNS: "SRV-DNS", IOTSRV: "SRV-IOT", MGMT: "MGMT", INET: "INTERNET" };
    const mrows = [[{ text: "from \\ to", options: { fontSize: 9, color: H.mute } }].concat(S.ZONES.map((z) => ({ text: ab[z.key], options: { bold: true, fontSize: 10, color: H.navy, align: "center" } })))];
    S.ZONES.forEach((zs) => {
      const r = [{ text: rl[zs.key], options: { bold: true, fontSize: 10, color: H.navy } }];
      S.ZONES.forEach((zd) => {
        const m = st.matrix.find((x) => x.src === zs.key && x.dst === zd.key);
        if (!m) r.push({ text: "–", options: { align: "center", color: H.mute, fill: { color: H.light } } });
        else r.push({ text: m.computed === "Y" ? "✔" : "✖", options: { align: "center", bold: true, fontSize: 12, color: H.white, fill: { color: m.computed === "Y" ? H.ok : H.bad } } });
      });
      mrows.push(r);
    });
    s.addTable(mrows, { x: 7.2, y: 1.5, w: 5.55, colW: [1.05].concat(Array(10).fill(0.45)), rowH: 0.38, fontSize: 10, border: { type: "solid", pt: 1, color: H.white }, valign: "middle", margin: 0.03, objectName: "acl-matrix-table" });
    T(s, `Request AND reply must pass (stateless ACLs). Static analysis: ${st.summary.matrixCells - st.summary.matrixMismatches}/${st.summary.matrixCells} cells match the intended policy.`, { x: 7.2, y: 5.85, w: 5.55, h: 0.6, fontSize: 11, color: H.mute });
  }
  s.addNotes("PRESENTER 2 — 1:15. Inbound ACLs limit what risky segments may send; outbound ACLs protect sensitive destinations. ACLs are stateless, so replies were checked too: that is why a corporate host cannot ping a guest. Hand-off: 'These are the rules on paper. [Presenter 3] will show how we verify that they actually hold.'");

  // ================= SECTION 3 (Presenter 3)
  pres.addSection({ title: "Evaluation & Conclusion (Presenter 3)" });
  // 10 Methodology
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Evaluation & Conclusion (Presenter 3)" });
  s.addText("Test methodology: compare against a flat baseline", { placeholder: "title" });
  presenter(s, 3);
  card(s, 0.6, 1.55, 3.6, 2.2, "FBE4E2", "base-card");
  card(s, 0.6, 3.95, 3.6, 2.2, "E3F4EA", "final-card");
  T(s, "Baseline file", { x: 0.85, y: 1.75, w: 3.1, h: 0.4, fontSize: 18, bold: true, color: H.bad });
  T(s, "Same 21 devices, one subnet 192.168.1.0/24, no VLANs, no ACLs", { x: 0.85, y: 2.25, w: 3.1, h: 1.3, fontSize: 14 });
  T(s, "Segmented file", { x: 0.85, y: 4.15, w: 3.1, h: 0.4, fontSize: 18, bold: true, color: H.ok });
  T(s, "Final design: 7 VLANs, router-on-a-stick, 5 ACLs, IoT rules", { x: 0.85, y: 4.65, w: 3.1, h: 1.3, fontSize: 14 });
  const counts = [[String(nC), "connectivity tests", H.blue], [String(nS), "security tests", H.bad], [String(nI), "IoT tests", H.amber], ["5", "delay paths", H.teal]];
  counts.forEach(([v, l, col], i) => {
    const x = 4.6 + (i % 2) * 4.15, y = 1.55 + Math.floor(i / 2) * 2.4;
    card(s, x, y, 3.95, 2.2, H.light, "count-card-" + i);
    T(s, v, { x: x + 0.3, y: y + 0.25, w: 1.6, h: 1.0, fontSize: 54, bold: true, color: col, valign: "middle" });
    T(s, l, { x: x + 1.9, y: y + 0.5, w: 1.9, h: 0.6, fontSize: 16, bold: true, color: H.navy, valign: "middle" });
    T(s, ["Ping, browser, SSH, DHCP", "Guest, IoT, mgmt, Internet", "Sense → act → visualize", "Sim-mode time + 100-ping RTT"][i], { x: x + 0.3, y: y + 1.45, w: 3.45, h: 0.5, fontSize: 13, color: H.mute });
  });
  s.addNotes("PRESENTER 3 (22050951007) — 1:00. Every test has a source, destination, command, expected outcome and required screenshot. PDU scenarios are saved inside the .pkt so they can be replayed.");

  // 11 Results so far
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Evaluation & Conclusion (Presenter 3)" });
  s.addText("Results: policy verified, then measured in Packet Tracer", { placeholder: "title" });
  presenter(s, 3);
  card(s, 0.6, 1.5, 6.0, 4.9, "E3F4EA", "verified-card");
  await circleIcon(s, fa.FaCheck, 0.85, 1.75, 0.65, H.ok, H.white, "verified-icon");
  T(s, "Completed: static ACL verification", { x: 1.7, y: 1.83, w: 4.8, h: 0.5, fontSize: 18, bold: true, color: H.ok });
  const vstats = [[`${st.summary.matrixCells - st.summary.matrixMismatches}/${st.summary.matrixCells}`, "policy-matrix cells match intent"], [`${st.summary.testsAgree}/${st.summary.testsModelled}`, "modelled test flows match expected"], ["1", "design gap found and fixed (inbound Internet)"]];
  vstats.forEach(([v, l], i) => {
    const y = 2.65 + i * 1.05;
    T(s, v, { x: 0.9, y, w: 1.9, h: 0.8, fontSize: 32, bold: true, color: H.navy, valign: "middle" });
    T(s, l, { x: 2.85, y, w: 3.6, h: 0.8, fontSize: 14, valign: "middle" });
  });
  T(s, "Analysis of the configuration, not a Packet Tracer run.", { x: 0.9, y: 5.85, w: 5.5, h: 0.4, fontSize: 12, italic: true, color: H.mute });
  card(s, 6.85, 1.5, 5.9, 4.9, "E3EEF9", "measured-card");
  await circleIcon(s, fa.FaClipboardCheck, 7.1, 1.75, 0.65, H.blue, H.white, "measured-icon");
  T(s, "Measured in Packet Tracer 9.0.1", { x: 7.95, y: 1.83, w: 4.7, h: 0.5, fontSize: 18, bold: true, color: H.blue });
  const prow = [["Metric", "Baseline", "Final"], ["Reachability (C-tests)", "not run", "14/14"], ["Isolation (S-01…S-13)", "0/13", "13/13"], ["IoT functional (I-tests)", "n/a", "6/6"], ["Ping loss (100 pings)", "0 %", "0 %"], ["ACL deny-line hits", "n/a", "all > 0"]].map((r, i) => r.map((c) => ({ text: c, options: i === 0 ? { bold: true, color: H.white, fill: { color: H.navy } } : { fill: { color: "FFFFFF" } } })));
  s.addTable(prow, { x: 7.1, y: 2.65, w: 5.4, colW: [2.8, 1.3, 1.3], fontSize: 13, color: H.ink, border: { type: "solid", pt: 0.5, color: H.line }, rowH: 0.45, objectName: "measured-table" });
  T(s, "From recorded runs with screenshots (workbook, 07_Screenshots).", { x: 7.1, y: 5.85, w: 5.5, h: 0.4, fontSize: 12, italic: true, color: H.mute });
  s.addNotes("PRESENTER 3 — 1:15. Left: the static analysis checks every request and reply against the ACLs; it is not a simulation. Right: what we then measured in Packet Tracer. All 14 connectivity tests passed, all 13 isolation tests were blocked, and all 6 IoT tests worked. In the flat baseline the same 13 attack flows all got through (0/13 isolated). Every ACL shows hits on its deny line. Point to I-06: removing one ACL line cut off all IoT devices.");

  // 12 Delay
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Evaluation & Conclusion (Presenter 3)" });
  s.addText("Measured cost of segmentation: simulated delay", { placeholder: "title" });
  presenter(s, 3);
  const labels = S.PATHS.map((p) => p.id);
  s.addChart(pres.charts.BAR, [
    { name: "Flat baseline", labels, values: [2, 2, 4, 3, 5] },
    { name: "Segmented design", labels, values: [2, 6, 6, 5, 5] },
  ], {
    x: 0.6, y: 1.45, w: 7.4, h: 4.9, barDir: "col", barGrouping: "clustered", chartColors: ["94A3B8", "1F6FB2"],
    showTitle: true, title: "One-way simulated time per path (ms, Packet Tracer Event List)", titleFontSize: 14, titleColor: H.navy, titleFontFace: "+mn-lt",
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 12, dataLabelColor: H.ink, dataLabelFontFace: "+mn-lt",
    showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "+mn-lt",
    catAxisLabelColor: H.mute, valAxisLabelColor: H.mute, catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
    valAxisMinVal: 0, valAxisMaxVal: 7, valAxisMajorUnit: 1, valGridLine: { color: "E2E8F0", size: 0.5 }, catGridLine: { style: "none" }, objectName: "hop-chart",
  });
  const pdesc = S.PATHS.map((p) => `${p.id}  ${p.src} → ${p.dst}`);
  T(s, pdesc.map((t, i) => ({ text: t, options: { breakLine: i < pdesc.length - 1 } })), { x: 8.35, y: 1.55, w: 4.4, h: 2.3, fontSize: 13, paraSpaceAfter: 6 });
  card(s, 8.35, 4.0, 4.4, 2.35, "E3EEF9", "delay-measured");
  T(s, "+1 ms per extra router hop", { x: 8.55, y: 4.15, w: 4.0, h: 0.4, fontSize: 15, bold: true, color: H.blue });
  T(s, "P2–P4 hairpin through R-EDGE (+2 to +4 ms); P1 and P5 unchanged. 100 pings per path: 0 % loss; wired averages 0–3 ms in both files, so no measurable RTT cost. Simulated timing: relative comparison only.", { x: 8.55, y: 4.6, w: 4.0, h: 1.6, fontSize: 13 });
  s.addNotes("PRESENTER 3 — 1:00. Measured in Simulation mode with Constant Delay, about 1 ms per hop. One-way times: P1 2 ms in both files; P2 2 to 6 ms; P3 4 to 6 ms; P4 3 to 5 ms; P5 5 ms in both. The increase is exactly the extra hops through R-EDGE. Realtime ping RTT over 100 pings shows no measurable cost on wired paths, with 0 % loss everywhere.");

  // 13 Demo
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Evaluation & Conclusion (Presenter 3)" });
  s.addText("Live demonstration in the final Packet Tracer file", { placeholder: "title" });
  presenter(s, 3);
  s.addImage({ path: path.join(ROOT, "07_Screenshots", "topology_final.png"), x: 0.6, y: 1.5, w: 8.4, h: 3.256, objectName: "topology-screenshot" });
  T(s, "Actual topology in G6_final_segmented.pkt (Packet Tracer 9.0.1, Logical view): 21 devices.", { x: 0.6, y: 4.85, w: 8.4, h: 0.3, fontSize: 11, color: H.mute, italic: true });
  card(s, 0.6, 5.3, 8.4, 0.85, H.light, "scn-card");
  T(s, [
    { text: "Saved PDU scenarios:  ", options: { bold: true, color: H.navy } },
    { text: "SCN-REACH 7/7 Successful", options: { bold: true, color: H.teal } },
    { text: "  ·  ", options: {} },
    { text: "SCN-ISOLATE 10/10 blocked (as designed)", options: { bold: true, color: H.bad } },
  ], { x: 0.8, y: 5.45, w: 8.0, h: 0.55, fontSize: 14, valign: "middle" });
  const demo = [
    [fa.FaWifi, "Guest", "LT-GUEST-01 opens www.publicweb.test but cannot ping PC-FIN-01", "C-08 · S-01", H.blue],
    [fa.FaBug, "Compromised IoT", "IOT-TEMP-01 → PC-FIN-01 fails; → SRV-IOT still works", "S-04 · C-14", H.bad],
    [fa.FaLightbulb, "Automation", "Alt + mouse over IOT-MOTION-01 turns IOT-LIGHT-01 on", "I-01", H.amber],
    [fa.FaClipboardCheck, "Proof", "show access-lists on R-EDGE: deny counters > 0", "S-14", H.teal],
  ];
  for (let i = 0; i < 4; i++) {
    const [ic, t1, t2, t3, col] = demo[i];
    const y = 1.5 + i * 1.18;
    card(s, 9.25, y, 3.5, 1.08, H.light, "demo-card-" + i);
    await circleIcon(s, ic, 9.4, y + 0.14, 0.5, col, H.white, "demo-icon-" + i);
    T(s, t1, { x: 10.05, y: y + 0.1, w: 1.85, h: 0.3, fontSize: 14, bold: true, color: H.navy });
    T(s, t3, { x: 11.75, y: y + 0.12, w: 0.9, h: 0.3, fontSize: 10, bold: true, color: col, align: "right" });
    T(s, t2, { x: 10.05, y: y + 0.43, w: 2.6, h: 0.6, fontSize: 11 });
  }
  s.addNotes("PRESENTER 3 — 1:15. The image is the real topology of G6_final_segmented.pkt. Follow the Turkish live demo guide (12_Turkish/G6_Canli_Demo_Kilavuzu.pdf). If Packet Tracer misbehaves, switch to the backup screenshots immediately.");

  // 14 Conclusion
  s = pres.addSlide({ masterName: "CLOSING_DARK", sectionTitle: "Evaluation & Conclusion (Presenter 3)" });
  s.addText("Conclusion and next steps", { placeholder: "title" });
  presenter(s, 3, true);
  const cols = [
    ["Delivered", ["21-device segmented design", "Complete IOS configurations", "3 IoT automation scenarios", "ACL policy verified statically"], "1E8E5A"],
    ["Measured (Packet Tracer)", ["Baseline and final .pkt built", S.TESTS.length + "/" + S.TESTS.length + " tests passed", "13/13 attack flows blocked (0/13 flat)", "+1 ms per extra router hop"], "C77700"],
    ["Limits and future work", ["Stateless ACLs, simulated timing", "Layer-3 switch, NAT, firewall", "802.1X / MUD per-device policy"], "1F6FB2"],
  ];
  cols.forEach(([h, items, col], i) => {
    const x = 0.6 + i * 4.1;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.6, w: 3.85, h: 3.4, fill: { color: "22325A" }, line: { color: "2E4373" }, rectRadius: 0.08, objectName: "concl-card-" + i });
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 1.9, w: 0.35, h: 0.35, fill: { color: col }, line: { color: col }, objectName: "concl-dot-" + i });
    T(s, h, { x: x + 0.8, y: 1.85, w: 2.9, h: 0.45, fontSize: 18, bold: true, color: H.white });
    T(s, items.map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < items.length - 1 } })), { x: x + 0.3, y: 2.55, w: 3.35, h: 2.3, fontSize: 15, color: "E2E8F0", paraSpaceAfter: 10 });
  });
  T(s, "Thank you — questions are welcome.", { x: 0.6, y: 5.6, w: 12.1, h: 0.5, fontSize: 20, bold: true, color: H.white });
  s.addNotes("PRESENTER 3 — 0:30. Close: the design is complete and its security logic is verified; all 34 Packet Tracer tests passed and the cost of segmentation was measured. Invite questions.");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
