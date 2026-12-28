import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const repo = path.resolve(process.argv[2] && process.argv[2] !== '--help' ? process.argv[2] : path.join(root, '..', 'work', 'openGym'))
const source = path.join(repo, 'frontend', 'src', 'lib', 'exercises-data.js')
if (process.argv.includes('--help')) {
  console.log('Uso: node scripts/sync-catalog.mjs [caminho-para-clone-openGym]\nAtualiza o catálogo local usando EXDB do repositório oficial já clonado.')
  process.exit(0)
}
if (!fs.existsSync(source)) throw new Error(`Não encontrei ${source}. Passe o caminho do clone oficial do openGym.`)
const mod = await import(pathToFileURL(source).href)
if (!Array.isArray(mod.EXDB)) throw new Error('O módulo informado não exporta EXDB; confirme a versão do repositório openGym.')
let commit = 'desconhecido'
try { commit = execFileSync('git', ['-C', repo, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() } catch {}
const exercises = mod.EXDB.map(({ id, n, bp, eq, tg, mg, sm, cat }) => ({ id: String(id), n, bp, eq, tg, ...(mg ? { mg } : {}), ...(Array.isArray(sm) ? { sm } : {}), ...(cat ? { cat } : {}) }))
const payload = {
  source: 'https://github.com/DuarteSantos8/openGym',
  source_file: 'frontend/src/lib/exercises-data.js',
  source_commit: commit,
  updated_at: new Date().toISOString().slice(0, 10),
  count: exercises.length,
  note: 'Somente IDs e metadados textuais; imagens e vídeos não estão incluídos.',
  exercises
}
fs.writeFileSync(path.join(root, 'data', 'catalogo_exercicios.json'), JSON.stringify(payload, null, 2) + '\n', 'utf8')
console.log(`Catálogo atualizado: ${exercises.length} exercícios (commit ${commit}).`)
