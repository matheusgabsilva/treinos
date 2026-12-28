import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const catalogFile = path.join(root, 'data', 'catalogo_exercicios.json')
const query = process.argv.slice(2).join(' ').trim()
if (!query || query === '--help') {
  console.log('Uso: node scripts/search-exercises.mjs "termo em português ou inglês"')
  process.exit(query ? 0 : 2)
}
const data = JSON.parse(fs.readFileSync(catalogFile, 'utf8'))
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const aliases = new Map([
  ['esteira', 'treadmill'], ['cadeira abdutora', 'hip abduction'], ['cadeira flexora', 'leg curl'],
  ['cadeira extensora', 'leg extension'], ['leg press', 'leg press'], ['puxada', 'lat pulldown'],
  ['remada', 'row'], ['supino', 'chest press'], ['rosca', 'biceps curl'],
  ['triceps corda', 'triceps rope pushdown'], ['face pull', 'face pull'],
  ['desenvolvimento de ombros', 'shoulder press'], ['extensao lombar', 'back extension']
])
const q = norm(query)
const alias = aliases.get(q)
const terms = [q, ...(alias ? [norm(alias)] : [])].filter(Boolean)
const hits = data.exercises.map(e => {
  const hay = norm(`${e.n} ${e.bp} ${e.eq} ${e.tg} ${e.mg || ''}`)
  const score = Math.max(...terms.map(t => hay.includes(t) ? (norm(e.n).includes(t) ? 3 : 1) : 0))
  return { e, score }
}).filter(x => x.score).sort((a, b) => b.score - a.score || a.e.n.localeCompare(b.e.n)).slice(0, 30)
if (!hits.length) {
  console.log('Nenhum exercício encontrado. Tente um nome em inglês, por exemplo: lat pulldown.')
  process.exit(1)
}
for (const { e } of hits) console.log(`${e.id}\t${e.n}\t${e.bp}\t${e.eq}`)
