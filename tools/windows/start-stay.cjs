// Start the already installed Windows workspace. Only the private cluster is managed here.
const {spawn,spawnSync}=require('node:child_process')
const fs=require('node:fs')
const path=require('node:path')
const root=__dirname, local=path.join(root,'.stay-local')
const dbDir=path.join(local,'data')
const backend=path.join(root,'TrackerBackend-main')
const frontend=path.join(root,'StayMotivation-main')
const pg=path.join(process.env.ProgramFiles,'PostgreSQL','17','bin','pg_ctl.exe')
const api='http://127.0.0.1:3000/api/weekly'
const client='http://127.0.0.1:5173/'
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))

async function ready(url){
 try{
   const res=await fetch(url,{signal:AbortSignal.timeout(1500)})
   if(url===api)return res.status===401 && (await res.json()).statusCode===401
   return res.ok && (await res.text()).includes('StayMotivation')
 }catch{return false}
}
async function start(url,cwd,args,label){
 if(await ready(url))return
 const out=fs.openSync(path.join(local,label+'.log'),'a')
 const proc=spawn(process.execPath,args,{cwd,detached:true,windowsHide:true,stdio:['ignore',out,out]})
 fs.closeSync(out)
 proc.unref()
 for(let n=0;n<40;n++){
   await sleep(350)
   if(proc.exitCode!==null)break
   if(await ready(url))return
 }
 throw Error('Could not start '+label+'. Check .stay-local/'+label+'.log and port '+new URL(url).port)
}

async function main(){
 const env=fs.readFileSync(path.join(backend,'.env'),'utf8')
 if(!/^DATABASE_URL=postgresql:\/\/stay_local:[a-f0-9]+@127\.0\.0\.1:55439\/staymotivation\r?$/m.test(env))throw Error('Local database configuration expected')
 const status=spawnSync(path.join(path.dirname(pg),'pg_isready.exe'),['-h','127.0.0.1','-p','55439','-U','stay_local','-d','staymotivation','-t','3'],{windowsHide:true})
 if(status.error)throw status.error
 if(status.status===1)throw Error('Local database is starting. Retry in a few seconds.')
 if(status.status!==0){
   const result=spawnSync(pg,['-D',dbDir,'-l',path.join(local,'postgres.log'),'-o','-h 127.0.0.1 -p 55439','-w','start'],{windowsHide:true,stdio:'inherit'})
   if(result.status!==0)throw Error('Could not start local database')
 }
 delete process.env.DATABASE_URL
 delete process.env.JWT_SECRET
 await start(api,backend,['--env-file=.env','dist/src/main.js'],'server')
 await start(client,frontend,['node_modules/vite/bin/vite.js','preview','--configLoader','runner','--host','127.0.0.1','--port','5173','--strictPort'],'frontend')
 console.log('StayMotivation is ready. Open '+client)
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
