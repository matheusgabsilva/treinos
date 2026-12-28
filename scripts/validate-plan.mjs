import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const file = process.argv[2]
if (!file || file === '--help') {
  console.log('Uso: node scripts/validate-plan.mjs <arquivo.opengym-plan.json>')
  process.exit(file ? 0 : 2)
}
const errors = []
const fail = msg => errors.push(msg)
const filePath = path.resolve(process.cwd(), file)
let plan
try { plan = JSON.parse(fs.readFileSync(filePath, 'utf8')) }
catch (e) { console.error(`JSON inválido: ${e.message}`); process.exit(1) }
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'data', 'catalogo_exercicios.json'), 'utf8'))
const profile = JSON.parse(fs.readFileSync(path.join(root, 'data', 'perfil.json'), 'utf8'))
const known = new Map(catalog.exercises.map(e => [String(e.id), e]))
const customRows = Array.isArray(plan.customEx) ? plan.customEx : []
const customIds = new Set()
const routineIds = new Set()
if (plan.opengym_plan !== 1) fail('opengym_plan deve ser 1.')
if (!/^\d{4}-\d{2}-\d{2}$/.test(plan.exported || '')) fail('exported deve usar YYYY-MM-DD.')
if (typeof plan.name !== 'string' || !plan.name.trim()) fail('name precisa ter um nome.')
if (!['kg', 'lb'].includes(plan.unit)) fail('unit precisa ser kg ou lb.')
if (!Array.isArray(plan.routines) || !plan.routines.length) fail('routines precisa conter pelo menos uma rotina.')
for (const c of customRows) {
  if (!c || typeof c.id !== 'string' || !c.id || !c.n || !c.bp) fail('Cada customEx precisa ter id, n e bp.')
  else if (customIds.has(c.id)) fail(`ID customizado repetido: ${c.id}`)
  else customIds.add(c.id)
}
const forbidden = (profile.preferencias_de_exercicio?.excluir || []).map(s => String(s).toLowerCase())
const forbiddenPatterns = [
  /\bdeadlift\b|levantamento\s+terra/iu,
  /\bhip\s*thrust\b|eleva[cç][aã]o\s+p[eé]lvica/iu,
  /\bcrunch\b|\bsit[- ]?up\b|abdominal|abd[oô]men/iu
]
const allCustomUsed = new Set()
const validDays = new Set(['0','1','2','3','4','5','6'])
const scheduled = plan.week && typeof plan.week === 'object' && !Array.isArray(plan.week) ? plan.week : {}
if (plan.week != null && (typeof plan.week !== 'object' || Array.isArray(plan.week))) fail('week precisa ser um objeto; use {} quando não for alterar a agenda.')
for (const [day, val] of Object.entries(scheduled)) {
  if (!validDays.has(day)) fail(`Dia inválido em week: ${day}; use 0 a 6.`)
  for (const id of [].concat(val ?? [])) if (!plan.routines?.some(r => r?.id === id)) fail(`week[${day}] referencia uma rotina ausente: ${id}`)
}
let totalExercises = 0
for (const r of Array.isArray(plan.routines) ? plan.routines : []) {
  if (!r || typeof r.id !== 'string' || !r.id.trim()) fail('Cada rotina precisa de id textual.')
  else if (routineIds.has(r.id)) fail(`ID de rotina repetido: ${r.id}`)
  else routineIds.add(r.id)
  if (typeof r?.name !== 'string' || !r.name.trim()) fail(`Rotina ${r?.id || '(sem ID)'} sem nome.`)
  if (!Array.isArray(r?.ex) || !r.ex.length) { fail(`Rotina ${r?.name || r?.id || '(sem nome)'} está vazia ou não usa o campo ex.`); continue }
  if (r.ex.length && r.ex[0]?.mode !== 'cardio' && r.ex.some(e => String(e.id) === '2259')) fail(`Esteira fora do início da rotina ${r.name}.`)
  for (const e of r.ex) {
    totalExercises++
    if (!e || typeof e.id !== 'string' || !e.id) { fail(`ID de exercício precisa ser string em ${r.name}.`); continue }
    const custom = customIds.has(e.id)
    const entry = known.get(e.id)
    if (!custom && !entry) fail(`ID sem correspondência no catálogo ou customEx: ${e.id} (${r.name}).`)
    if (custom) allCustomUsed.add(e.id)
    const exerciseName = custom ? customRows.find(c => c.id === e.id)?.n : entry?.n
    for (const pattern of forbiddenPatterns) if (pattern.test(`${exerciseName || ''} ${e.name || ''}`)) fail(`Exercício excluído pelo perfil: ${exerciseName || e.id} (${r.name}).`)
    if (!Number.isFinite(Number(e.sets)) || Number(e.sets) < 1) fail(`sets inválido em ${exerciseName || e.id}.`)
    if (e.mode === 'cardio') {
      if (!Number.isFinite(Number(e.min)) || Number(e.min) <= 0) fail(`Cardio precisa de min positivo: ${exerciseName || e.id}.`)
      if (String(e.id) === '2259' && (Number(e.min) !== 15 || Number(e.speed) !== 5)) fail('A esteira padrão deve estar em 15 min a 5 km/h.')
    } else if (e.mode === 'time') {
      if (!Number.isFinite(Number(e.sec)) || Number(e.sec) <= 0) fail(`Exercício por tempo precisa de sec positivo: ${exerciseName || e.id}.`)
    } else if (e.mode === 'distance') {
      if (!Number.isFinite(Number(e.m)) || Number(e.m) <= 0) fail(`Exercício por distância precisa de m positivo: ${exerciseName || e.id}.`)
    } else {
      if (!Number.isFinite(Number(e.reps)) || Number(e.reps) < 1) fail(`reps inválido/ausente em ${exerciseName || e.id}.`)
      if (Number(e.sets) !== 3 || Number(e.reps) !== 12) fail(`A prescrição padrão é 3x12; divergência em ${exerciseName || e.id}.`)
    }
    if (e.restSec != null && (!Number.isFinite(Number(e.restSec)) || Number(e.restSec) <= 0)) fail(`restSec inválido em ${exerciseName || e.id}.`)
  }
}
for (const id of customIds) if (!allCustomUsed.has(id)) fail(`customEx não usado por nenhuma rotina: ${id}`)

if (errors.length) {
  console.error(`VALIDAÇÃO REPROVADA (${errors.length} problema(s))`)
  for (const e of errors) console.error(`- ${e}`)
  process.exit(1)
}
console.log('VALIDAÇÃO APROVADA')
console.log(JSON.stringify({ file: filePath, plan: plan.name, routines: plan.routines.length, exercises: totalExercises, scheduledDays: Object.keys(scheduled).length, customExercises: customIds.size, schedulePolicy: Object.keys(scheduled).length ? 'agenda incluída; ativá-la no importador substituirá a semana inteira' : 'agenda vazia; importação preserva a agenda atual' }, null, 2))
