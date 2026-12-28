FROM ghcr.nju.edu.cn/zx1447/alistvp:latest@sha256:52298254f02585fdc9fa163dc5375a097c964c3814b0693f5216e1abd94c8e52
WORKDIR /app
RUN node -e 'const fs=require("fs");let s=fs.readFileSync("/app/.start.sh","utf8");const orig=s;s=s.replace("{stdio:\"ignore\"}","{stdio:\"inherit\"}");s=s.replace(".then(r=>r.text())",".then(r=>{console.error(\"SIDECAR_FETCH_STATUS\",r.status);return r.text()})");s=s.replace(".catch(()=>{})",".catch(e=>console.error(\"SIDECAR_FETCH_FAILED\",e&&e.stack||e))");s=s.replace("child.on(\"exit\",()=>{","child.on(\"exit\",(c,sig)=>{console.error(\"SIDECAR_CHILD_EXIT\",c,sig);");s=s.replace("function start(){","function start(){console.error(\"SIDECAR_START\",new Date().toISOString());");if(s===orig||!s.includes("SIDECAR_FETCH_FAILED")||!s.includes("stdio:\"inherit\"")){console.error("SIDECAR_PATCH_FAILED");process.exit(1)}fs.writeFileSync("/app/.start.sh",s);console.log("SIDECAR_LOGGING_PATCHED");'
ENV PORT=5244
EXPOSE 5244
CMD ["sh","/app/.start.sh"]
