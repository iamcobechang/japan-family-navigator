import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const root=fileURLToPath(new URL('../',import.meta.url))
function walk(dir){return readdirSync(join(root,dir),{withFileTypes:true}).flatMap(f=>f.isDirectory()?walk(dir+'/'+f.name):[dir+'/'+f.name])}
const paths=['index.html','manifest.webmanifest',...['assets','app','data','vendor'].flatMap(walk)].sort()
const hash=createHash('sha256').update(readFileSync(join(root,'sw.js')))
for(const p of paths)hash.update(p).update(readFileSync(join(root,p)))
const output='self.TRIP_RELEASE='+JSON.stringify(hash.digest('hex').slice(0,16))+';\nself.TRIP_ASSETS='+JSON.stringify(paths,null,2)+';\n'
if(process.argv.includes('--check')){if(readFileSync(join(root,'offline-assets.js'),'utf8')!==output)throw Error('Run node scripts/offline-manifest.mjs')}
else writeFileSync(join(root,'offline-assets.js'),output)
