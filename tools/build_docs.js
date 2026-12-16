// Builds every Markdown document into HTML -> PDF (headless Chrome) and optionally DOCX (LibreOffice).
// Markdown sources live in tools/docs_src/*.md and may contain {{tokens}} that expand to tables
// generated from spec.js, so all documents share exactly the same data.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { marked } = require("marked");
const S = require("./spec");
const { aclLine } = require("./gen_configs");
const ROOT = path.join(__dirname, "..");
const SRC = path.join(__dirname, "docs_src");
const st = JSON.parse(fs.readFileSync(path.join(ROOT, "05_Security", "acl_static_verification.json")));
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const t = (head, rows) => "\n| " + head.join(" | ") + " |\n|" + head.map(() => "---").join("|") + "|\n" + rows.map((r) => "| " + r.map((c) => String(c ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ")).join(" | ") + " |").join("\n") + "\n";
const testRows = (cat) => S.TESTS.filter((x) => x.cat === cat).map((x) => {
  const s = st.tests.find((y) => y.id === x.id);
  const r = PT && PT.tests[x.id];
  return [x.id, `${x.src} → ${x.dst}`, x.op, x.desc, x.expect === "allow" ? "Success" : x.expect === "block" ? "Blocked" : "Capture", s.computed === "n/a" ? "not modelled" : s.computed, r && r.pf !== "PENDING" ? `**${r.pf}** — ${r.actual}` : "PENDING"];
});
// Measured Packet Tracer results, exported from 06_Testing/Test_Plan_and_Results.xlsx (never invented here).
const PTF = path.join(ROOT, "06_Testing", "pt_results.json");
var PT = fs.existsSync(PTF) ? JSON.parse(fs.readFileSync(PTF)) : null;
const ptRate = (cat, blockOnly) => { const v = Object.entries(PT.tests).filter(([id, r]) => r.cat === cat && (!blockOnly || id !== "S-14")); const p = v.filter(([, r]) => r.pf === "PASS").length; return `${p}/${v.length} (${Math.round((100 * p) / v.length)}%)`; };
const dRow = (id, net) => PT.delay.find((d) => d.Path === id && String(d.Network).startsWith(net));
const TOK = {
  vlans: () => t(["VLAN", "Name", "Subnet", "Gateway (R-EDGE)", "Addressing", "Members", "Allowed", "Restricted"], S.VLANS.map((v) => [v.id, v.name, v.net ? v.net + "/24" : "—", v.gw ? `${v.gw} (G0/0.${v.id})` : "—", v.dhcp ? "DHCP .21–.254" : v.net ? "Static" : "—", v.members, v.allowed, v.blocked]).concat([["—", "INTERNET (sim.)", "198.51.100.0/24", "198.51.100.1 (G0/1)", "Static", "SRV-INTERNET .10", "Return traffic", "No inbound sessions"]])),
  vlans_short: () => t(["VLAN", "Name", "Subnet", "Gateway", "Addressing"], S.VLANS.filter((v) => v.net).map((v) => [v.id, v.name, v.net + "/24", v.gw, v.dhcp ? "DHCP" : "Static"])),
  devices: () => t(["#", "Hostname", "PT model", "VLAN", "IP / addressing", "Role"], S.DEVICES.map((d, i) => [i + 1, d.name, d.model, d.vlan, d.ip, d.role])),
  optional: () => t(["Device", "PT model", "Port", "Purpose"], S.OPTIONAL_DEVICES.map((o) => [o.name, o.model, o.port, o.note])),
  links: () => t(["Link", "Device A", "Port A", "Device B", "Port B", "Cable", "Mode"], S.LINKS.map((l) => [l.id, l.a, l.ap, l.b, l.bp, l.cable, l.mode])),
  switchports: () => t(["Switch", "Port(s)", "Mode / VLAN", "Description"], Object.entries(S.SWITCHES).flatMap(([sw, d]) => [
    ...d.trunks.map((x) => [sw, x.port, `Trunk, native ${S.NATIVE_VLAN}, allowed ${S.TRUNK_ALLOWED}`, x.desc]),
    ...d.access.map((x) => [sw, x.port, `Access VLAN ${x.vlan}`, x.desc]),
    ...(d.optional || []).map((x) => [sw, x.port, `Access VLAN ${x.vlan} (shutdown)`, x.desc]),
    [sw, d.unused.join(", "), "Access VLAN 999, shutdown", "UNUSED"],
    [sw, "Vlan99", "SVI", d.mgmt + "/24"],
  ])),
  acl_table: () => t(["ACL", "Interface", "Dir.", "Line", "Rule", "Why"], S.ACLS.flatMap((a) => a.lines.map((l, i) => [a.name, a.iface.replace("GigabitEthernet", "G"), a.dir, (i + 1) * 10, "`" + aclLine(l).trim() + "`", l.note])).concat([[`std ${S.VTY_ACL.number}`, "line vty 0 15 (all IOS)", "in", 10, "`permit " + S.VTY_ACL.permit + "`", "SSH only from PC-IT-ADMIN"]])),
  acl_placement: () => t(["ACL", "Applied on R-EDGE", "Direction", "Purpose"], S.ACLS.map((a) => [a.name, a.iface, a.dir, a.purpose]).concat([[`Standard ACL ${S.VTY_ACL.number} (${S.VTY_ACL.name})`, S.VTY_ACL.appliedTo, "in (access-class)", "SSH management only from 192.168.30.10"]])),
  acl_cli: () => "\n```\n" + S.ACLS.map((a) => `ip access-list extended ${a.name}\n` + a.lines.map(aclLine).join("\n") + `\n exit\ninterface ${a.iface}\n ip access-group ${a.name} ${a.dir}`).join("\n!\n") + `\n!\naccess-list ${S.VTY_ACL.number} permit ${S.VTY_ACL.permit}\nline vty 0 15\n access-class ${S.VTY_ACL.number} in\n transport input ssh\n login local\n` + "```\n",
  matrix: () => t(["Source \\ Dest."].concat(S.ZONES.map((z) => z.key)), S.ZONES.map((zs) => [zs.label].concat(S.ZONES.map((zd) => { const m = st.matrix.find((r) => r.src === zs.key && r.dst === zd.key); return m ? (m.computed === "Y" ? "✔" : "✖") : "—"; })))),
  static_summary: () => `**Static ACL verification (analysis of the configuration, not a Packet Tracer run):** ${st.summary.matrixCells - st.summary.matrixMismatches}/${st.summary.matrixCells} policy-matrix cells agree with intent; ${st.summary.testsAgree}/${st.summary.testsModelled} modelled test flows agree with their expected outcome; DHCP permitted through every inbound ACL: ${st.summary.dhcpOk ? "yes" : "NO"}; shadowed ACL lines: ${st.summary.shadowedLines.length}.`,
  static_tests: () => t(["Test", "Expected", "Static result", "Deciding rule(s)"], st.tests.map((x) => [x.id, x.expect, x.computed, x.why])),
  tests_conn: () => t(["ID", "Source → Destination", "Operation", "Description", "Expected", "Static check", "PT result"], testRows("Connectivity")),
  tests_sec: () => t(["ID", "Source → Destination", "Operation", "Description", "Expected", "Static check", "PT result"], testRows("Security")),
  tests_iot: () => t(["ID", "Source → Destination", "Operation", "Description", "Expected", "Static check", "PT result"], testRows("IoT")),
  tests_brief: () => t(["ID", "What is tested", "Expected"], S.TESTS.map((x) => [x.id, x.desc, x.expect === "allow" ? "Success" : x.expect === "block" ? "Blocked" : "Capture"])),
  scenarios: () => t(["ID", "Scenario", "Sensor", "Actuator", "Link", "Rules on SRV-IOT", "Trigger"], S.IOT_SCENARIOS.map((s) => [s.id, s.name, s.sensor, s.actuator, s.link, s.rules.map((r) => `${r.name}: IF ${r.ifs} THEN ${r.then}`).join("; "), s.trigger])),
  scenario_fallbacks: () => t(["ID", "Fallback if the trigger is unavailable in the installed PT version"], S.IOT_SCENARIOS.map((s) => [s.id, s.fallback])),
  paths: () => t(["Path", "Source → Destination", "Final design path (design)", "Hops", "Baseline path (design)", "Hops", "Note"], S.PATHS.map((p) => [p.id, `${p.src} → ${p.dst}`, p.final.join(" › "), p.final.length - 2, p.baseline.join(" › "), p.baseline.length - 2, p.note])),
  results_summary: () => { const b = Object.values(PT.baseline); const iso = b.filter((r) => r["Isolated? (Y/N)"] === "Y").length; const rtt = (n) => ["P1", "P2", "P3", "P5"].map((id) => { const d = dRow(id, n); return `${id} ${d["Realtime ping x100: min (ms)"]}/${d["avg (ms)"]}/${d["max (ms)"]} ms, ${d["Loss % (excluding warm-up)"]}%`; }).join("; ");
    const sim = (n) => ["P1", "P2", "P3", "P4", "P5"].map((id) => `${id} ${String(dRow(id, n)["Sim-mode one-way time (s) - ACTUAL"]).split(" ")[0]} s`).join(", ");
    return t(["Metric", "Baseline (flat)", "Final (segmented)", "Evidence"], [
    ["Reachability rate (C-tests)", "not measured (only the S-pairs were re-run on the baseline)", ptRate("Connectivity"), "Final Design Tests sheet"],
    ["Isolation rate (S-01…S-13)", `${iso}/${b.length} isolated (${Math.round((100 * iso) / b.length)}%)`, ptRate("Security", true), "Baseline Isolation Tests / Final Design Tests"],
    ["IoT functional success (I-tests)", "n/a", ptRate("IoT"), "Final Design Tests sheet"],
    ["Simulated one-way delay P1–P5", sim("Baseline"), sim("Final"), "Delay & RTT sheet, Q-Px-*.png"],
    ["Ping RTT min/avg/max, loss (100 pings)", rtt("Baseline"), rtt("Final"), "show_outputs/BASE_Px_ping100.txt, FINAL_Px_ping100.txt"],
    ["ACL deny-line hit counts", "n/a", "GUEST 43, SERVERS 21, MGMT 18, INTERNET 7, IOT 127 (before I-06 restore)", "FINAL_S-14_R-EDGE_show_access-lists.txt, FINAL_I-06_2_retest.txt"],
  ]); },
  results_pending: () => t(["Metric", "Baseline (flat)", "Final (segmented)", "Status"], [
    ["Reachability rate (C-tests)", "—", "—", "PENDING – requires Packet Tracer"],
    ["Isolation rate (S-tests)", "—", "—", "PENDING – requires Packet Tracer"],
    ["IoT functional success (I-tests)", "n/a", "—", "PENDING – requires Packet Tracer"],
    ["Simulated one-way delay P1–P5", "—", "—", "PENDING – requires Packet Tracer"],
    ["Ping RTT min/avg/max, loss (100 pings)", "—", "—", "PENDING – requires Packet Tracer"],
    ["ACL deny-line hit counts", "n/a", "—", "PENDING – requires Packet Tracer"],
  ]),
  dns: () => t(["Name", "Final design", "Baseline"], S.DNS_RECORDS.map((r) => [r.name, r.ip, r.ip.startsWith("192.168.60.") ? "192.168.1." + r.ip.split(".")[3] : r.ip])),
  creds: () => t(["Item", "Test value (simulation only)"], [["Device user / secret", `${S.CREDS.adminUser} / ${S.CREDS.adminSecret}`], ["Enable secret", S.CREDS.enableSecret], ["Guest Wi-Fi", `${S.CREDS.guestSsid} / ${S.CREDS.guestPsk}`], ["IoT Wi-Fi", `${S.CREDS.iotSsid} / ${S.CREDS.iotPsk}`], ["IoT server account", `${S.CREDS.iotServerUser} / ${S.CREDS.iotServerPass}`]]),
  students: () => t(["Student ID", "Presentation role", "Main responsibility"], S.PROJECT.students.map((s) => [s.id, s.role, s.part])),
  counts: () => `${S.DEVICES.length} mandatory devices (${S.DEVICES.filter((d) => /Router|Switch|Access/.test(d.type)).length} infrastructure, ${S.DEVICES.filter((d) => d.type === "Server").length} servers, ${S.DEVICES.filter((d) => /PC|Laptop/.test(d.type)).length} user devices, ${S.DEVICES.filter((d) => /IoT/.test(d.type)).length} IoT devices)`,
  ntests: () => `${S.TESTS.length} tests (${S.TESTS.filter((x) => x.cat === "Connectivity").length} connectivity, ${S.TESTS.filter((x) => x.cat === "Security").length} security, ${S.TESTS.filter((x) => x.cat === "IoT").length} IoT)`,
};
function expand(md) {
  return md.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!TOK[k]) throw new Error("Unknown token " + k); return TOK[k](); });
}

const CSS = `
@page { size: A4; margin: 18mm 16mm 18mm 16mm; }
body { font-family: Calibri, "Helvetica Neue", Arial, sans-serif; font-size: 10.5pt; color: #1E293B; line-height: 1.45; }
h1 { color: #14213D; font-size: 21pt; margin: 0 0 4pt; }
h2 { color: #14213D; font-size: 14.5pt; margin-top: 18pt; border-bottom: 1px solid #CBD5E1; padding-bottom: 3pt; page-break-after: avoid; }
h3 { color: #1F6FB2; font-size: 12pt; margin-top: 12pt; page-break-after: avoid; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0 10pt; font-size: 8.6pt; page-break-inside: auto; }
tr { page-break-inside: avoid; }
th { background: #14213D; color: #fff; text-align: left; padding: 4pt 5pt; }
td { border: 1px solid #D5DCE5; padding: 3pt 5pt; vertical-align: top; }
tr:nth-child(even) td { background: #F5F7FA; }
code { font-family: Menlo, Consolas, monospace; font-size: 8.4pt; background: #F1F5F9; padding: 0 2px; }
pre { background: #0F172A; color: #E2E8F0; padding: 8pt; font-size: 8pt; line-height: 1.35; white-space: pre-wrap; border-radius: 4px; }
pre code { background: none; color: inherit; }
img { max-width: 100%; border: 1px solid #E2E8F0; margin: 6pt 0; }
blockquote { border-left: 3px solid #C77700; background: #FFF8EB; margin: 8pt 0; padding: 6pt 10pt; }
.pending { background: #FFF4D6; border: 1px solid #E5B94B; padding: 6pt 10pt; }
.title { text-align: left; margin-top: 60pt; }
.pb { page-break-before: always; }
`;

function render(srcName, outDir, outBase, opts = {}) {
  const md = expand(fs.readFileSync(path.join(SRC, srcName), "utf8"));
  const TRCSS = opts.tr ? `body,table,td,th,p,li,h1,h2,h3{font-family:Arial} code,pre{font-family:"Courier New"} body{color:#111;font-size:11pt;line-height:1.5} h1,h2{color:#111} h2{border-bottom:1px solid #999} h3{color:#444} table{font-size:9.5pt} th{background:#E5E5E5!important;color:#111!important} em{color:#555} blockquote{border-left:3px solid #888;background:#F3F3F3} @page{margin:18mm 16mm}` : "";
  const html = `<!doctype html><html lang="${opts.tr ? "tr" : "en"}"><head><meta charset="utf-8"><title>${outBase}</title><style>${CSS}${TRCSS}</style></head><body>${marked.parse(md)}</body></html>`;
  const dir = path.join(ROOT, outDir);
  fs.mkdirSync(dir, { recursive: true });
  const htmlPath = path.join(dir, outBase + ".html");
  // images: resolve relative to project root via file:// for Chrome
  // images are embedded as data URIs so both the PDF and the DOCX are self-contained
  fs.writeFileSync(htmlPath, html.replace(/src="ROOT\/([^"]+)"/g, (m, p) => `src="data:image/png;base64,${fs.readFileSync(path.join(ROOT, p)).toString("base64")}"`));
  if (opts.md !== false) fs.writeFileSync(path.join(dir, outBase + ".md"), md.replace(/ROOT\//g, "../"));
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--allow-file-access-from-files", `--print-to-pdf=${path.join(dir, outBase + ".pdf")}`, "file://" + htmlPath], { stdio: "ignore" });
  if (opts.docx) {
    // LibreOffice honours HTML table attributes better than CSS: force full-width tables and a smaller font
    const dh = fs.readFileSync(htmlPath, "utf8")
      .replace(/<table>/g, '<table width="100%" border="1" cellspacing="0" cellpadding="3" style="font-size:8pt">')
      .replace(/<img /g, '<img width="640" ');
    const tmp = path.join(dir, outBase + ".docx.html");
    fs.writeFileSync(tmp, dh);
    execFileSync("soffice", ["--headless", "--convert-to", "docx:MS Word 2007 XML", "--outdir", dir, tmp], { stdio: "ignore" });
    fs.renameSync(path.join(dir, outBase + ".docx.docx"), path.join(dir, outBase + ".docx"));
    fs.unlinkSync(tmp);
  }
  if (!opts.keepHtml) fs.unlinkSync(htmlPath);
  console.log("built", outDir + "/" + outBase);
}

const JOBS = [
  ["FINAL_SPECIFICATION.md", "00_Spec", "G6_Final_Specification", {}],
  ["GUI_Construction_Guide.md", "02_Configs", "G6_PacketTracer_GUI_Construction_Guide", {}],
  ["IoT_Implementation_Guide.md", "02_Configs", "G6_IoT_Implementation_Guide", {}],
  ["ACL_Design_and_Validation.md", "05_Security", "G6_ACL_Design_and_Validation", {}],
  ["Test_Procedures.md", "06_Testing", "G6_Test_Procedures", {}],
  ["Report.md", "08_Report", "G6_SENG423_Project_Report", { docx: true }],
  ["Script_P1.md", "10_Scripts", "Script_Presenter1_22050911039", { docx: true }],
  ["Script_P2.md", "10_Scripts", "Script_Presenter2_22050911032", { docx: true }],
  ["Script_P3.md", "10_Scripts", "Script_Presenter3_22050951007", { docx: true }],
  ["QA_Preparation.md", "10_Scripts", "G6_Instructor_QA_Preparation", {}],
  ["Demo_Guide.md", "11_Demo", "G6_Setup_and_Demonstration_Guide", {}],
  ["PT_Pending.md", "01_PacketTracer", "README_PacketTracer", {}],
  ["TR_Konusma_Metinleri.md", "12_Turkish", "G6_Konusma_Metinleri_3_Konusmaci", { docx: true, tr: true }],
  ["TR_Calisma_Kagidi.md", "12_Turkish", "G6_Proje_Teknik_Calisma_Kagidi", { docx: true, tr: true }],
  ["TR_Canli_Demo.md", "12_Turkish", "G6_Canli_Demo_Kilavuzu", { tr: true }],
];
const only = process.argv[2];
JOBS.filter((j) => !only || j[0].startsWith(only)).forEach(([s, d, b, o]) => {
  if (fs.existsSync(path.join(SRC, s))) render(s, d, b, o); else console.log("skip (no source yet)", s);
});
module.exports = { TOK, expand };
