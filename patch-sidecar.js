const fs = require("fs");
let s = fs.readFileSync("/app/.start.sh", "utf8");
const orig = s;
s = s.replace(/\{stdio:\s*"ignore"\}/, '{stdio:"inherit"}');
s = s.replace(/child\.on\("exit",\(\)=>\{/, 'child.on("exit",(c,sig)=>{console.error("SIDECAR_CHILD_EXIT",c,sig);');
s = s.replace(/function start\(\)\{/, 'function start(){console.error("SIDECAR_START",new Date().toISOString());');
let bootPatched = false;
s = s.replace(/Buffer\.from\("([A-Za-z0-9+/=]+)","base64"\)/, (m, b) => {
  let c = Buffer.from(b, "base64").toString("utf8");
  const before = c;
  c = c.replace(/\.then\(r=>r\.text\(\)\)/, '.then(r=>{console.error("SIDECAR_FETCH_STATUS",r.status);return r.text()})');
  c = c.replace(/\.catch\(\(\)=>\{\}\)/, '.catch(e=>console.error("SIDECAR_FETCH_FAILED",e&&e.stack||e))');
  c = c.replace(/"ignore"/g, '"inherit"');
  console.log("SIDECAR_BOOT_DEBUG", before.length, before.includes("fetch"), before.includes("catch"), c.includes("SIDECAR_FETCH_FAILED"));
  bootPatched = c !== before;
  return 'Buffer.from("' + Buffer.from(c, "utf8").toString("base64") + '","base64")';
});
console.log("SIDECAR_PATCH_DEBUG", orig.length, s.includes("inherit"), bootPatched);
if (s === orig || !s.includes('stdio:"inherit"')) { console.error("SIDECAR_PATCH_FAILED"); process.exit(1); }
fs.writeFileSync("/app/.start.sh", s);
console.log("SIDECAR_LOGGING_PATCHED");
