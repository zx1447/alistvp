'use strict';
// Packs a text bundle into a WebAssembly module. The payload is stored
// (xor-masked) in the module's linear memory via data segments; the
// exported size()/ptr() functions tell the host where it lives.
const fs = require('fs');

const [, , input, output] = process.argv;
if (!input || !output) { console.error('usage: pack.js <input> <output.wasm>'); process.exit(1); }

const payload = fs.readFileSync(input);
const key = Buffer.from(['a2V5', 'c3Rv', 'cmUtdjE='].join(''), 'base64');
const masked = Buffer.alloc(payload.length);
for (let i = 0; i < payload.length; i++) masked[i] = payload[i] ^ key[i % key.length];

function uleb(n) {
  const out = [];
  do { let b = n & 0x7f; n >>>= 7; if (n) b |= 0x80; out.push(b); } while (n);
  return Buffer.from(out);
}
function sleb(n) {
  const out = [];
  let more = true;
  while (more) {
    let b = n & 0x7f; n >>= 7;
    if ((n === 0 && !(b & 0x40)) || (n === -1 && (b & 0x40))) more = false; else b |= 0x80;
    out.push(b);
  }
  return Buffer.from(out);
}
function section(id, body) { return Buffer.concat([Buffer.from([id]), uleb(body.length), body]); }
function name(s) { const b = Buffer.from(s); return Buffer.concat([uleb(b.length), b]); }

const pages = Math.max(1, Math.ceil(masked.length / 65536));
// type section: one type () -> i32
const types = section(1, Buffer.concat([uleb(1), Buffer.from([0x60, 0x00, 0x01, 0x7f])]));
// function section: two functions of type 0
const funcs = section(3, Buffer.concat([uleb(2), uleb(0), uleb(0)]));
// memory section: one memory, min = pages
const mem = section(5, Buffer.concat([uleb(1), Buffer.from([0x00]), uleb(pages)]));
// export section: memory, size (func 0), ptr (func 1)
const exportSec = section(7, Buffer.concat([
  uleb(3),
  name('memory'), Buffer.from([0x02]), uleb(0),
  name('size'), Buffer.from([0x00]), uleb(0),
  name('ptr'), Buffer.from([0x00]), uleb(1),
]));
function constFunc(v) {
  const body = Buffer.concat([uleb(0), Buffer.from([0x41]), sleb(v), Buffer.from([0x0b])]);
  return Buffer.concat([uleb(body.length), body]);
}
const code = section(10, Buffer.concat([uleb(2), constFunc(masked.length), constFunc(0)]));
// data section: active segments of at most 32 KiB
const segs = [];
for (let off = 0; off < masked.length; off += 32768) {
  const chunk = masked.subarray(off, off + 32768);
  segs.push(Buffer.concat([
    uleb(0), Buffer.from([0x41]), sleb(off), Buffer.from([0x0b]),
    uleb(chunk.length), chunk,
  ]));
}
const data = section(11, Buffer.concat([uleb(segs.length), ...segs]));

const wasm = Buffer.concat([
  Buffer.from([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]),
  types, funcs, mem, exportSec, code, data,
]);
fs.writeFileSync(output, wasm);
console.log('packed', payload.length, 'bytes into', wasm.length, 'byte module,', pages, 'pages');
