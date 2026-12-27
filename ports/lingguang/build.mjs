import {build} from 'esbuild'
import {readFile, writeFile, mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {zipSync, strToU8} from 'fflate'

const read = path => readFile(path, 'utf8')
const bundle = await build({
  entryPoints: ['main.js'], nodePaths: [resolve('node_modules')],
  bundle:true, write:false, format:'iife', target:'es2020', minify:true,
  legalComments:'inline', metafile:true
})
for (const file of Object.keys(bundle.metafile.inputs)) {
  if (file.includes('@spawnite/') || file.includes('/assets/')) throw new Error(file)
}
const html = (await read('index.html'))
  .replace('<!--GAME-->', () => '<script>'+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
  + '\n<!--\n'+await read('../../too-close/LICENSE')+'\n'+await read('node_modules/three/LICENSE')+'\n-->\n'
const zip = zipSync({'index.html':strToU8(html)}, {level:9})
await mkdir('dist', {recursive:true})
await writeFile('dist/index.html', html)
await writeFile('dist/tornado-chase.zip', zip)
console.log('HTML', Buffer.byteLength(html), 'ZIP', zip.length)
