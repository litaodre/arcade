// Private interoperability test. Both Vite servers bind to loopback only.
// Use the unmodified game's Vite pipeline, development room and stock renderer.
import {spawn} from 'node:child_process'
import {readFile, writeFile, mkdir, access} from 'node:fs/promises'
import {resolve, join} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {build} from 'esbuild'

const here=fileURLToPath(new URL('.',import.meta.url))
const candidates=[join(here,'../../too-close'),join(here,'../../../../too-close')]
const game=process.argv[2] ? resolve(process.argv[2]) : await findBoundGame()
async function findBoundGame(){
  for(const path of candidates){
    try {
      const pkg=JSON.parse(await readFile(join(path,'package.json'),'utf8'))
      if(pkg.spawnite?.game==='80528610') return path
    } catch(error){ if(error.code!=='ENOENT') throw error }
  }
  throw Error('Pass the path to the bound platform/spawnite game as the first argument.')
}
const scaffold=resolve(process.argv[3] || join(here,'../lingguang-app'))
const work=join(here,'.lingguang','original')
const read=path=>readFile(path,'utf8')
const host='127.0.0.1'
const port=5487
const pkg=JSON.parse(await read(join(game,'package.json')))
if(pkg.spawnite?.game!=='80528610') throw Error('Select the original bound platform/spawnite checkout as the first argument.')
await access(join(game,'src/main.tsx'))
await access(join(scaffold,'preview-host/vite.config.ts'))
await mkdir(work,{recursive:true})
await writeFile(join(work,'manifest.json'),JSON.stringify({
  orientation:'landscape',
  navigationBar:{title:pkg.spawnite.store.name,visible:false,backgroundColor:'#14191B',foregroundColor:'#F3EAD9'}
}))
// Reuse the official host's runtime bridge and safe-area messages, without
// patching either checkout or nesting a second web page inside the game.
const config=await read(join(scaffold,'vite.config.ts'))
const baseUrl=config.match(/const LOCAL_PREVIEW_BASE_URL\s*=\s*['"](https:\/\/render\.lingguangobjects\.com\/[^'"]+)['"]/)?.[1]
if(!baseUrl) throw Error('Check the official local preview runtime URL in vite.config.ts')
const bridgePath=join(work,'bridge.mjs')
await build({entryPoints:[join(scaffold,'plugins/vite-plugin-local-preview-base.ts')],bundle:true,
  platform:'node', format:'esm', outfile:bridgePath})
const {localPreviewBasePlugin}=await import(pathToFileURL(bridgePath))
// Claim the SDK URL before the game's catch-all /__ development router.
const cachePath=join(work,new URL(baseUrl).pathname.split('/').at(-3)+'-base.js')
let runtime
try {
  const response=await fetch(baseUrl,{signal:AbortSignal.timeout(12000)})
  if(!response.ok) throw Error('Lingguang runtime HTTP '+response.status)
  runtime=await response.text()
  if(!runtime.includes('FLASH_APP_DOM_CONTENT_LOADED')) throw Error('Unexpected preview runtime')
  await writeFile(cachePath,runtime)
} catch(error) {
  try {runtime=await read(cachePath)} catch {throw error}
  console.warn('Using the cached Lingguang preview runtime from',cachePath)
}
// Keep the vendor script in the ignored development cache. The official
// plugin still prepares its own runtime response and safety insets.
const bridge=localPreviewBasePlugin('data:text/javascript;charset=utf-8,'+encodeURIComponent(runtime))
bridge.enforce='pre'
bridge.configureServer={order:'pre',handler:bridge.configureServer}
const hudPath=join(here,'original.css')
process.chdir(game)
const {createServer}=await import(pathToFileURL(join(game,'node_modules/vite/dist/node/index.js')))
const server=await createServer({
  root:game,configFile:join(game,'vite.config.mts'),
  server:{host,port,strictPort:true,open:false},
  plugins:[{
    name:'lingguang-original-local-shell',
    transformIndexHtml:{order:'pre',async handler(html){
      const hud=await read(hudPath)
      return html.replace('<html lang="en">','<html lang="en" data-framework="react" data-version="12" data-localstorage-bridge="kv-v1" data-developer-scaffold="1">')
        .replace('</head>','<style>'+hud+'</style><script defer src="base.js"></script></head>')
    }}
  },bridge]
})
await server.listen()
const child=spawn(process.execPath,['node_modules/vite/bin/vite.js','--config','preview-host/vite.config.ts'],{
  cwd:scaffold,stdio:'inherit',windowsHide:true,
  env:{...process.env,LOCAL_PREVIEW_PORT:'4487',LOCAL_PREVIEW_PROJECT_ROOT:work,
    VITE_LOCAL_APP_URL:'http://'+host+':'+port+'/'}
})
console.log('Original game:',pkg.spawnite.game,'Engine:',pkg.dependencies['@spawnite/engine'])
console.log('Lingguang local preview: http://127.0.0.1:4487/')
for(const event of ['SIGINT','SIGTERM']) process.once(event,()=>child.kill())
child.once('exit',async code=>{await server.close();process.exitCode=code??0})
