// Read-only compatibility audit. No upload and no modification of the original.
import {readFile, readdir} from 'node:fs/promises'
import {join, resolve, relative} from 'node:path'
import {pathToFileURL} from 'node:url'

const game=resolve(process.argv[2]||'../../too-close')
const host=resolve(process.argv[3]||'../lingguang-app')
const json=async path=>JSON.parse(await readFile(path,'utf8'))
const source=await json(join(game,'package.json'))
const target=await json(join(host,'package.json'))
if(source.spawnite?.game!=='80528610') throw Error('Supply the bound Spawnite checkout as the first argument.')
const {checkImageAssets,MAX_IMAGE_BYTES}=await import(pathToFileURL(join(host,'scripts/image-assets.mjs')))
const oversized=(await checkImageAssets(game)).map(({relativePath,size})=>({relativePath,size}))
const dependencies=Object.entries(source.dependencies).map(([name,original])=>({
  name,original,scaffold:target.dependencies[name]??null
}))
const licences={}
for(const folder of ['public','src']){
  const dir=join(game,folder)
  for(const path of await readdir(dir,{recursive:true})){
    if(!path.endsWith('catalog.json')) continue
    const catalog=await json(join(dir,path))
    for(const [file,entry] of Object.entries(catalog)){
      const name=entry.licence||'unknown'
      const asset=relative(game,resolve(dir,path,'..',file)).replaceAll('\\','/')
      ;(licences[name]??=[]).push(asset)
    }
  }
}
console.log(JSON.stringify({game:source.spawnite.game,dependencies,limit:MAX_IMAGE_BYTES,oversized,
  licences:Object.fromEntries(Object.entries(licences).map(([key,files])=>[key,files.length]))},null,2))
if(oversized.length || dependencies.some(row=>row.scaffold===null)) process.exitCode=1
