// يطلّع كل النصوص اللي تنقرا بالصوت إلى speech.json (يشتغل بـ Node 24)
import { writeFileSync } from 'node:fs'
import { LESSONS, speechFor } from '../src/data/lessons.ts'
import { STITCHES } from '../src/data/stitches.ts'

const norm = (t: string) => t.replace(/چ/g, 'ج').replace(/گ/g, 'ك').replace(/«|»/g, '').replace(/\s+/g, ' ').trim()

const items: { key: string; text: string }[] = []
for (const l of LESSONS) l.steps.forEach((s, i) => items.push({ key: `${l.id}:${i}`, text: norm(speechFor(s)) }))
for (const s of STITCHES) items.push({ key: `st:${s.id}`, text: norm(`${s.name}. ${s.what} ${s.how.join('، ')}.`) })

writeFileSync(new URL('../speech.json', import.meta.url), JSON.stringify(items, null, 1))
console.log(`speech items: ${items.length}`)
