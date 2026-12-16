// Static (pre-simulation) verification of the ACL design.
// Models R-EDGE packet filtering for every flow in BOTH directions (Cisco ACLs are stateless),
// then compares results with (1) the intended zone policy matrix and (2) each test's expected outcome.
// This is design verification by analysis, NOT a Packet Tracer measurement.
const fs = require("fs");
const path = require("path");
const S = require("./spec");
const OUT = path.join(__dirname, "..", "05_Security");

const ip2n = (ip) => ip.split(".").reduce((a, o) => (a << 8) + Number(o), 0) >>> 0;
function matchAddr(spec, ip) {
  if (spec === "any") return true;
  const p = spec.split(" ");
  if (p[0] === "host") return p[1] === ip;
  const base = ip2n(p[0]), wild = ip2n(p[1]);
  return ((ip2n(ip) & ~wild) >>> 0) === ((base & ~wild) >>> 0);
}
// Router interfaces
const IFACES = S.VLANS.filter((v) => v.gw).map((v) => ({ iface: `GigabitEthernet0/0.${v.id}`, net: v.net, gw: v.gw, vlan: v.id }));
IFACES.push({ iface: S.INTERNET.iface, net: S.INTERNET.net, gw: S.INTERNET.gw, vlan: "INET" });
const ifaceFor = (ip) => IFACES.find((i) => i.net.split(".").slice(0, 3).join(".") === ip.split(".").slice(0, 3).join("."));
const routerIPs = IFACES.map((i) => i.gw);
const aclOn = (iface, dir) => S.ACLS.find((a) => a.iface === iface && a.dir === dir);

function lineMatches(l, pkt) {
  if (!matchAddr(l.src, pkt.src) || !matchAddr(l.dst, pkt.dst)) return false;
  if (l.proto === "ip") return true;
  if (l.proto !== pkt.proto) return false;
  if (l.dport && l.dport !== pkt.dport) return false;
  if (l.icmp && l.icmp !== pkt.icmp) return false;
  if (l.established && !pkt.ack) return false;
  return true;
}
function evalAcl(acl, pkt) {
  if (!acl) return { ok: true, why: "no ACL" };
  for (let i = 0; i < acl.lines.length; i++) {
    if (lineMatches(acl.lines[i], pkt)) return { ok: acl.lines[i].act === "permit", why: `${acl.name} line ${(i + 1) * 10} ${acl.lines[i].act}` };
  }
  return { ok: false, why: `${acl.name} implicit deny` };
}
// One-way delivery of a packet through R-EDGE
function deliver(pkt) {
  const si = ifaceFor(pkt.src), di = ifaceFor(pkt.dst);
  if (si && di && si.iface === di.iface) return { ok: true, why: "same subnet (switched, router not involved)" };
  const inR = evalAcl(aclOn(si.iface, "in"), pkt);
  if (!inR.ok) return { ok: false, why: `${si.iface} IN: ${inR.why}` };
  if (routerIPs.includes(pkt.dst)) return { ok: true, why: `to router; ${inR.why}` };
  const outR = evalAcl(aclOn(di.iface, "out"), pkt);
  if (!outR.ok) return { ok: false, why: `${di.iface} OUT: ${outR.why}` };
  return { ok: true, why: `${inR.why}; ${outR.why}` };
}
// Round trip (request + reply), plus VTY access-class for SSH to infrastructure
const vtyHosts = ["SW-CORE", "SW-FL1", "SW-FL2"].map((h) => S.REP_IP[h]).concat(routerIPs);
function roundTrip(src, dst, proto, dport) {
  let req, rep;
  if (proto === "icmp") { req = { src, dst, proto, icmp: "echo" }; rep = { src: dst, dst: src, proto, icmp: "echo-reply" }; }
  else { req = { src, dst, proto, dport, ack: false }; rep = { src: dst, dst: src, proto, dport: 1025, sport: dport, ack: true }; }
  const a = deliver(req);
  if (!a.ok) return { ok: false, why: "request blocked - " + a.why };
  if (proto === "tcp" && dport === 22 && vtyHosts.includes(dst)) {
    if (!matchAddr(S.VTY_ACL.permit, src)) return { ok: false, why: `request reaches device but VTY access-class ${S.VTY_ACL.number} rejects source` };
  }
  const b = deliver(rep);
  if (!b.ok) return { ok: false, why: "reply blocked - " + b.why };
  return { ok: true, why: "request: " + a.why + " | reply: " + b.why };
}
function dhcpCheck(vlanId) {
  const i = IFACES.find((x) => x.vlan === vlanId);
  const r = evalAcl(aclOn(i.iface, "in"), { src: "0.0.0.0", dst: "255.255.255.255", proto: "udp", dport: 67 });
  return r;
}

// ---- 1. Zone matrix
const results = { matrix: [], tests: [], dhcp: [], summary: {} };
let mm = 0, total = 0;
S.ZONES.forEach((zs) => {
  const intents = S.POLICY[zs.key].split(" ");
  S.ZONES.forEach((zd, j) => {
    const intent = intents[j];
    if (intent === "-") return;
    let r;
    if (zs.key === zd.key) r = { ok: true, why: "same zone" };
    else r = roundTrip(S.REP_IP[zs.host], S.REP_IP[zd.host], "icmp");
    const got = r.ok ? "Y" : "N";
    total++;
    if (got !== intent) mm++;
    results.matrix.push({ src: zs.key, dst: zd.key, intent, computed: got, match: got === intent, why: r.why });
  });
});
results.summary.matrixCells = total;
results.summary.matrixMismatches = mm;

// ---- 2. DHCP survives every inbound ACL
S.VLANS.filter((v) => v.dhcp).forEach((v) => {
  const r = dhcpCheck(v.id);
  results.dhcp.push({ vlan: v.id, ok: r.ok, why: r.why });
});

// ---- 3. Test catalogue flows
let tAgree = 0, tTotal = 0;
S.TESTS.forEach((t) => {
  if (!["icmp", "tcp"].includes(t.proto) || !S.REP_IP[t.src] || !S.REP_IP[t.dst]) {
    results.tests.push({ id: t.id, expect: t.expect, computed: "n/a", agree: null, why: "Not statically modelled (" + t.proto + "): verify in Packet Tracer" });
    return;
  }
  const r = roundTrip(S.REP_IP[t.src], S.REP_IP[t.dst], t.proto, t.dport);
  const computed = r.ok ? "allow" : "block";
  tTotal++;
  if (computed === t.expect) tAgree++;
  results.tests.push({ id: t.id, expect: t.expect, computed, agree: computed === t.expect, why: r.why });
});
results.summary.testsModelled = tTotal;
results.summary.testsAgree = tAgree;
results.summary.dhcpOk = results.dhcp.every((d) => d.ok);

// ---- Shadowing check: a line fully covered by an earlier line with the opposite action
const shadow = [];
S.ACLS.forEach((a) => a.lines.forEach((l, i) => {
  for (let k = 0; k < i; k++) {
    const e = a.lines[k];
    const covers = (e.src === "any" || e.src === l.src) && (e.dst === "any" || e.dst === l.dst) && (e.proto === "ip" || e.proto === l.proto) && !e.dport && !e.icmp && !e.established;
    if (covers && e.act !== l.act) shadow.push(`${a.name} line ${(i + 1) * 10} shadowed by line ${(k + 1) * 10}`);
  }
}));
results.summary.shadowedLines = shadow;

fs.writeFileSync(path.join(OUT, "acl_static_verification.json"), JSON.stringify(results, null, 2));
const csv = ["section,id_or_src,dst,expected,computed,agree,reason"];
results.matrix.forEach((m) => csv.push(`matrix,${m.src},${m.dst},${m.intent},${m.computed},${m.match},"${m.why}"`));
results.tests.forEach((t) => csv.push(`test,${t.id},,${t.expect},${t.computed},${t.agree},"${t.why}"`));
results.dhcp.forEach((d) => csv.push(`dhcp,VLAN ${d.vlan},R-EDGE,permit,${d.ok ? "permit" : "deny"},${d.ok},"${d.why}"`));
fs.writeFileSync(path.join(OUT, "ACL_Static_Verification.csv"), csv.join("\n") + "\n");
console.log(JSON.stringify(results.summary, null, 1));
results.matrix.filter((m) => !m.match).forEach((m) => console.log("MISMATCH", m));
results.tests.filter((t) => t.agree === false).forEach((t) => console.log("TEST DISAGREE", t));
