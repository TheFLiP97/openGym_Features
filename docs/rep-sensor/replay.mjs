// Rep-Sensor: alle Gym-Tage (docs/rep-sensor/data/raw/<Tag>/, lokal, nicht im Repo) nachspielen,
// so wie sie aufgenommen wurden: Tage im Automatik-Modus (start: 'auto' in der JSON) mit
// vorläufigem Stopp + Nachmessen (frontend/src/lib/sensor-auto.js), die übrigen wie der
// Knopf-Modus. Profil pro Übung nur aus früheren Sätzen desselben Tages (wie in der App).
// Das ist die Prüfung für jede Änderung am Zähler: nur übernehmen, wenn mindestens gleich gut.
// Aufruf aus dem Repo-Ordner: node docs/rep-sensor/replay.mjs '{}' [-v]
//   '{...}' = Parameter zum Ausprobieren (z. B. '{"BEAT":1.3}'), -v = falsche Sätze auflisten
// Echte Reps stehen im Dateinamen (…_12reps_…); given = am 02.11. im Chat nachgetragene Zahlen.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { RepDetector } from '../../frontend/src/lib/rep-detector.js'
import { learn } from '../../frontend/src/lib/motion-profile.js'
import { softEnded, resumed, graceOver } from '../../frontend/src/lib/sensor-auto.js'
const root = fileURLToPath(new URL('./data/raw/', import.meta.url))
const given = { '15-53': 10, '15-57': 10, '16-00': 11, '16-03': 10, '16-15': 12, '16-30': 12, '16-36': 13, '16-41': 15, '16-53': 10, '16-55': 9 }
const params = JSON.parse(process.argv[2] || '{}')
const verbose = process.argv.includes('-v')
const all = { n: 0, fin: 0, pm1: 0, err: 0 }
for (const day of readdirSync(root)) {
  const json = readdirSync(root + day).find(f => f.endsWith('.json'))
  const auto = json ? JSON.parse(readFileSync(root + day + '/' + json, 'utf8')).some(r => r.start === 'auto') : false
  const files = readdirSync(root + day).filter(f => f.endsWith('.csv'))
    // nach Datum und Uhrzeit: ein Ordner kann mehrere Trainingstage enthalten (Test_8)
    .sort((a, b) => a.match(/\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d\.csv$/)[0].localeCompare(b.match(/\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d\.csv$/)[0]))
  let prof = {}, date = ''
  const t = { n: 0, fin: 0, pm1: 0, err: 0 }
  for (const f of files) {
    const hm = f.match(/_(\d\d-\d\d)-\d\d\.csv$/)[1]
    const dm = f.match(/\d{4}-(\d\d)-(\d\d)_/), dd = dm[2] + '.' + dm[1] + '.'
    if (dd !== date) { prof = {}; date = dd }          // Profil nur aus früheren Sätzen desselben Tages
    const real = f.match(/(\d+)reps/) ? +f.match(/(\d+)reps/)[1] : given[hm]
    if (!real) continue
    const ex = f.split('_')[0]
    const L = readFileSync(root + day + '/' + f, 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split(',').map(Number))
    const d = new RepDetector(auto ? { ...params, AUTO_STOP_S: 0 } : params, prof[ex] || null)
    let soft = null
    for (const [ts, x, y, z] of L) {
      const e = d.step(ts, x, y, z)
      if (e?.type === 'lifted') break
      if (!auto) { if (e?.type === 'rested') break; continue }
      if (soft) { if (resumed(d, soft)) soft = null; else if (graceOver(ts, soft)) break }
      else if (softEnded(d, ts)) { d.finish(); soft = { t: ts, moves: d.cands.length } }
    }
    const c = d.state === 'ready' || d.state === 'wait_rest' ? d.stop() : d.reps
    t.n++; t.fin += c === real; t.pm1 += Math.abs(c - real) <= 1; t.err += Math.abs(c - real)
    all.n++; all.fin += c === real; all.pm1 += Math.abs(c - real) <= 1; all.err += Math.abs(c - real)
    if (verbose && c !== real) console.log('  ', day.slice(0, 6), dd, hm, ex.slice(0, 26).padEnd(26), 'echt', real, 'Ende', c)
    if (Math.abs(c - real) <= 2) prof[ex] = learn(prof[ex], d.summary())
  }
  console.log(day.slice(0, 6), auto ? 'Automatik' : 'Knopf    ', `exakt ${t.fin}/${t.n}, ±1 ${t.pm1}/${t.n}, Abweichung ${t.err}`)
}
console.log(`GESAMT ${JSON.stringify(params)}: exakt ${all.fin}/${all.n}, ±1 ${all.pm1}/${all.n}, Abweichung ${all.err}`)
