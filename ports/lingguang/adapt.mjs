// Run from ports/lingguang with the official scaffold in ../lingguang-app.
import {readFile, writeFile, copyFile, access} from 'node:fs/promises'
import {build} from 'esbuild'
const app = '../lingguang-app/'
const read = path => readFile(path, 'utf8')
await access(app+'src/main.tsx')
await access(app+'plugins/manifest-utils.ts')
const html = await read('index.html')
const style = html.split('<style>')[1].split('</style>')[0]
const content = html.split('<main>')[1].split('</main>')[0]
  .replaceAll('class=', 'className=').replaceAll('<br>', '<br />')
  .replace(/<button([^>]+)>/g, (_,attrs) => {
    const id = attrs.match(/(?:id|data-key)="([^"]+)"/)[1]
    return '<button data-testid="race-'+id+'" type="button"'+attrs+'>'
  })
const wrapper = [
  "import { useEffect } from 'react'",
  "import { mountGame } from './game.js'",
  "import './App.css'",
  'export default function App() {',
  '  useEffect(() => mountGame(), [])',
  '  return <div id="container"><main>', content, '</main></div>', '}',''
].join('\n')
const css = style.replace(/env\((safe-area-inset-\w+)\)/g,'env($1, 0px)')
  + '\n#container { position:fixed; inset:0; color:white; background:#161625 }\n'
  + '#pause { margin-right: min(24vw, 176px) }\n#hud header > div:first-child { margin-top:28px }\n@media(min-aspect-ratio: 11/10) and (min-width:620px){#hud header > div:first-child {margin-top:0;margin-left:68px}}\n'
  + '#intro { padding-left:max(7vw, calc(env(safe-area-inset-left, 0px) + 10px)) }\n'
  + 'section { padding-bottom:calc(env(safe-area-inset-bottom, 0px) + 12px); padding-top:calc(env(safe-area-inset-top, 0px) + 10px) }\n'
  + '@media(max-aspect-ratio:11/10){ #intro {padding-left:18px} #pause{margin:0;position:absolute;right:calc(env(safe-area-inset-right, 0px) + 16px);top:calc(env(safe-area-inset-top, 0px) + 96px)} }\n'
await writeFile(app+'src/App.tsx',wrapper)
await writeFile(app+'src/App.css',css)
await copyFile('flash.manifest.json',app+'manifest.json')
const license=await read('../../too-close/LICENSE')
await build({
  entryPoints:['game.js'], outfile:app+'src/game.js', bundle:true, format:'esm',
  external:['three'], target:'es2020', banner:{js:'/*\n'+license+'\n*/'},
})
