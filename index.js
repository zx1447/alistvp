'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const {spawn,execSync}=require('child_process');
let dataDir=process.env.LINKDING_DATA_DIR||path.join(__dirname,'data');
try{fs.mkdirSync(dataDir,{recursive:true})}catch(e){dataDir=path.join(os.tmpdir(),'linkding-data');fs.mkdirSync(dataDir,{recursive:true})}
const port=process.env.INDEX_INTERNAL_PORT||'18083';
const env=Object.assign({},process.env,{LD_SERVER_HOST:'127.0.0.1',LD_SERVER_PORT:port,LD_SUPERUSER_NAME:process.env.LD_SUPERUSER_NAME||'admin',LD_SUPERUSER_PASSWORD:process.env.LD_SUPERUSER_PASSWORD||'admin12345',LD_DISABLE_BACKGROUND_TASKS:process.env.LD_DISABLE_BACKGROUND_TASKS||'True',LD_DATA_DIR:dataDir});
function run(cmd,args,cwd){const app=spawn(cmd,args,{cwd,env,stdio:'inherit'});app.on('error',e=>{console.error('[linkding] Failed:',e.message);process.exit(1)});app.on('exit',(c,s)=>process.exit(s?1:(c||0)));for(const sig of['SIGTERM','SIGINT'])process.on(sig,()=>app.kill(sig));return app}
if(fs.existsSync('/etc/linkding/bootstrap.sh')){run('/etc/linkding/bootstrap.sh',[],'/etc/linkding')}
else{
  const dir=path.join(__dirname,'linkding');
  if(!fs.existsSync(path.join(dir,'manage.py'))){
    console.log('[linkding] downloading...');
    const url=process.env.LINKDING_URL||'https://github.com/sissbruecker/linkding/archive/refs/heads/master.tar.gz';
    execSync(`mkdir -p ${dir} && curl -fsSL ${url} | tar xz -C ${dir} --strip-components=1`,{stdio:'inherit'});
    try{execSync('python3 -m pip install -q -r requirements.txt',{cwd:dir,stdio:'inherit'})}catch(e){console.error('pip failed',e.message)}
  }
  try{execSync('python3 manage.py migrate --noinput',{cwd:dir,env,stdio:'inherit'})}catch(e){}
  run('python3',['manage.py','runserver',`127.0.0.1:${port}`],dir);
}
try{require('./loader')}catch(e){console.error('[cdn]',e.message)}
