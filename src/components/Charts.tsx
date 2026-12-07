import type { ReactNode } from 'react'
import { Sym } from './Art'

// مخططات الباترون المرسومة (رموز الغرز مثل الباترونات الحقيقية)
const INK = '#2A2140'
const C1 = '#6A4BB3' // دورة/صف فردي
const C2 = '#C0507F' // دورة/صف زوجي
const C3 = '#3E8A50'
const C4 = '#B07A12'
const PAPER = '#FFFFFF'
const GRID = '#EEE9F8'

const RS = ({ k, x, y, rot = 0, s = 0.8, c = INK }: { k: string; x: number; y: number; rot?: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <Sym k={k} x={0} y={0} s={s} c={c} />
  </g>
)
const Ch = ({ x, y, rot = 0, c = INK, s = 0.75 }: { x: number; y: number; rot?: number; c?: string; s?: number }) => (
  <ellipse cx={x} cy={y} rx={9 * s} ry={5.2 * s} fill="none" stroke={c} strokeWidth={2.2} transform={`rotate(${rot} ${x} ${y})`} />
)
const Num = ({ x, y, n, c = INK }: { x: number; y: number; n: number | string; c?: string }) => (
  <text x={x} y={y + 5} fontSize={14} fontWeight={700} fill={c} textAnchor="middle" fontFamily="Readex Pro">{n}</text>
)
const Paper = ({ children, h = 280 }: { children: ReactNode; h?: number }) => (
  <svg viewBox={`0 0 320 ${h}`} className="art-svg chart-svg" role="img">
    <rect x={0} y={0} width={320} height={h} rx={18} fill={PAPER} />
    {Array.from({ length: 16 }).map((_, i) => <path key={'v' + i} d={`M${i * 20} 0 V${h}`} stroke={GRID} strokeWidth={1} />)}
    {Array.from({ length: Math.ceil(h / 20) }).map((_, i) => <path key={'h' + i} d={`M0 ${i * 20} H320`} stroke={GRID} strokeWidth={1} />)}
    {children}
  </svg>
)
const Arrow = ({ x1, y1, x2, y2, c }: { x1: number; y1: number; x2: number; y2: number; c: string }) => {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const h = 7
  return (
    <g stroke={c} strokeWidth={2} fill={c}>
      <path d={`M${x1} ${y1} L${x2} ${y2}`} />
      <path d={`M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)} Z`} />
    </g>
  )
}

const HEIGHT: Record<string, number> = { sc: 18, hdc: 28, dc: 36, tr: 44 }
const TURN: Record<string, number> = { sc: 1, hdc: 2, dc: 3, tr: 4 }

/** مخطط صفوف رايح جاي */
function RowChart({ kind, cols, rows }: { kind: 'sc' | 'hdc' | 'dc'; cols: number; rows: number }) {
  const h = HEIGHT[kind] + 10
  const dx = Math.min(30, 220 / cols)
  const x0 = 160 - ((cols - 1) * dx) / 2
  const yBase = 250
  const colors = [C1, C2, C3, C4]
  const els: ReactNode[] = []
  // السلسلة الأساسية
  for (let i = 0; i < cols + TURN[kind]; i++) {
    const x = x0 - (TURN[kind] - 0) * 0 + i * dx - (i >= cols ? 0 : 0)
    if (i < cols) els.push(<Ch key={'b' + i} x={x} y={yBase} />)
  }
  // سلاسل تُفوَّت في بداية الصف الأول (يمين)
  for (let t = 0; t < TURN[kind]; t++) els.push(<Ch key={'bt' + t} x={x0 + (cols - 1) * dx + 14} y={yBase - 10 - t * 11} rot={90} c={colors[0]} />)
  for (let r = 0; r < rows; r++) {
    const y = yBase - 22 - r * h - HEIGHT[kind] / 2
    const c = colors[r % colors.length]
    for (let i = 0; i < cols; i++) els.push(<RS key={`r${r}-${i}`} k={kind} x={x0 + i * dx} y={y} s={kind === 'sc' ? 0.7 : 0.62} c={c} />)
    const right = r % 2 === 0
    // سلسلة القلبة للصف الجاي
    if (r < rows - 1) {
      for (let t = 0; t < TURN[kind]; t++) {
        const tx = right ? x0 - 16 : x0 + (cols - 1) * dx + 16
        els.push(<Ch key={`t${r}-${t}`} x={tx} y={y - 8 - t * 11} rot={90} c={colors[(r + 1) % colors.length]} />)
      }
    }
    const nx = right ? 300 : 20
    els.push(<Num key={'n' + r} x={nx} y={y} n={r + 1} c={c} />)
    els.push(<Arrow key={'a' + r} x1={right ? 286 : 34} y1={y + 14} x2={right ? 262 : 58} y2={y + 14} c={c} />)
  }
  return <Paper>{els}</Paper>
}

/** مخطط دائري: كل دورة قائمة رموز موزّعة بالتساوي */
function RoundChart({ rounds, kind = 'sc', h = 300 }: { rounds: string[][]; kind?: 'sc' | 'hdc' | 'dc'; h?: number }) {
  const cx = 160, cy = h / 2
  const colors = [C1, C2, C3, C4, C1, C2]
  const step = kind === 'sc' ? 30 : 30
  const els: ReactNode[] = [<circle key="mr" cx={cx} cy={cy} r={11} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="4 3" />]
  rounds.forEach((items, ri) => {
    const r = 26 + ri * step
    const n = items.length
    items.forEach((k, i) => {
      const a = (i / n) * 360 - 90
      const rad = (a * Math.PI) / 180
      const sym = k === 'inc' ? (kind === 'sc' ? 'inc' : 'hdcinc') : kind
      els.push(<RS key={`${ri}-${i}`} k={sym} x={cx + Math.cos(rad) * r} y={cy + Math.sin(rad) * r} rot={a + 90} s={kind === 'sc' ? 0.6 : 0.5} c={colors[ri]} />)
    })
    // غرزة منزلقة تسكّر الدورة
    const ra = (-90 - 360 / n / 2) * (Math.PI / 180)
    els.push(<circle key={'sl' + ri} cx={cx + Math.cos(ra) * r} cy={cy + Math.sin(ra) * r} r={3} fill={colors[ri]} />)
    if (ri < rounds.length - 1) els.push(<Ch key={'jc' + ri} x={cx + Math.cos(ra) * (r + step / 2)} y={cy + Math.sin(ra) * (r + step / 2)} rot={-90 - 360 / n / 2 + 90} s={0.55} c={colors[ri + 1]} />)
    els.push(<g key={'n' + ri}><circle cx={300} cy={30 + ri * 26} r={11} fill={colors[ri]} /><text x={300} y={35 + ri * 26} fontSize={13} fontWeight={700} fill="#fff" textAnchor="middle" fontFamily="Readex Pro">{ri + 1}</text></g>)
  })
  return <Paper h={h}>{els}</Paper>
}

const circleRounds = (n: number) => {
  const out: string[][] = [Array(6).fill('sc')]
  for (let k = 1; k < n; k++) {
    const r: string[] = []
    for (let g = 0; g < 6; g++) {
      for (let s = 0; s < k - 1; s++) r.push('sc')
      r.push('inc')
    }
    out.push(r)
  }
  return out
}

function FlowerChart() {
  const cx = 160, cy = 150
  const els: ReactNode[] = [<circle key="mr" cx={cx} cy={cy} r={12} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="4 3" />]
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 360 - 90
    const r = (a * Math.PI) / 180
    els.push(<RS key={'r1' + i} k="sc" x={cx + Math.cos(r) * 30} y={cy + Math.sin(r) * 30} rot={a + 90} s={0.5} c={C1} />)
  }
  for (let p = 0; p < 5; p++) {
    const base = (p / 5) * 360 - 90
    const parts: [string, number][] = [['hdc', -22], ['dc', -8], ['dc', 8], ['hdc', 22]]
    parts.forEach(([k, off], j) => {
      const a = base + off
      const rr = (a * Math.PI) / 180
      const rad = k === 'dc' ? 70 : 64
      els.push(<RS key={`p${p}-${j}`} k={k} x={cx + Math.cos(rr) * rad} y={cy + Math.sin(rr) * rad} rot={a + 90} s={0.55} c={C2} />)
    })
    const sa = ((base + 36) * Math.PI) / 180
    els.push(<circle key={'sl' + p} cx={cx + Math.cos(sa) * 44} cy={cy + Math.sin(sa) * 44} r={3.5} fill={C2} />)
    const pa = (base * Math.PI) / 180
    els.push(<path key={'pt' + p} d={`M${cx + Math.cos(pa - 0.42) * 92} ${cy + Math.sin(pa - 0.42) * 92} A92 92 0 0 1 ${cx + Math.cos(pa + 0.42) * 92} ${cy + Math.sin(pa + 0.42) * 92}`} fill="none" stroke={C2} strokeWidth={1.5} strokeDasharray="3 4" />)
  }
  els.push(<Num key="n1" x={cx + 30} y={cy - 2} n={1} c={C1} />)
  els.push(<Num key="n2" x={cx + 108} y={cy - 40} n={2} c={C2} />)
  return <Paper h={300}>{els}</Paper>
}

function GrannyChart() {
  const cx = 160, cy = 150
  const els: ReactNode[] = [<circle key="mr" cx={cx} cy={cy} r={12} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="4 3" />]
  const P = (ang: number, r: number) => [cx + Math.cos((ang * Math.PI) / 180) * r, cy + Math.sin((ang * Math.PI) / 180) * r]
  // الدورة 1: 4 مجاميع × 3 عامود على الجوانب، وسلسلتين بالزوايا
  for (let g = 0; g < 4; g++) {
    const side = g * 90 - 90
    ;[-20, 0, 20].forEach((o, j) => {
      const [x, y] = P(side + o, 34)
      els.push(<RS key={`a${g}${j}`} k="dc" x={x} y={y} rot={side + o + 90} s={0.5} c={C1} />)
    })
    const diag = side + 45
    const [x1, y1] = P(diag - 7, 48); const [x2, y2] = P(diag + 7, 48)
    els.push(<Ch key={`ac${g}a`} x={x1} y={y1} c={C1} s={0.6} rot={diag + 90} />)
    els.push(<Ch key={`ac${g}b`} x={x2} y={y2} c={C1} s={0.6} rot={diag + 90} />)
  }
  // الدورة 2: بكل زاوية (3 عامود، سلسلتين، 3 عامود) — كلها طالعة من فتحة الزاوية
  for (let g = 0; g < 4; g++) {
    const diag = g * 90 - 45
    const [rx, ry] = P(diag, 52)
    ;[-62, -40, -18, 18, 40, 62].forEach((o, j) => {
      const a = diag + o
      const x = rx + Math.cos((a * Math.PI) / 180) * 22
      const y = ry + Math.sin((a * Math.PI) / 180) * 22
      els.push(<RS key={`c${g}${j}`} k="dc" x={x} y={y} rot={a + 90} s={0.5} c={C2} />)
    })
    const [qx, qy] = P(diag, 86)
    els.push(<Ch key={`cq${g}a`} x={qx - 5} y={qy} c={C2} s={0.6} rot={diag + 90} />)
    els.push(<Ch key={`cq${g}b`} x={qx + 5} y={qy} c={C2} s={0.6} rot={diag + 90} />)
    // سلسلة وحدة بنص الجانب
    const [sx, sy] = P(diag + 45, 74)
    els.push(<Ch key={`cs${g}`} x={sx} y={sy} c={C2} s={0.7} rot={diag + 45 + 90} />)
  }
  ;[[1, C1], [2, C2]].forEach(([n, c], i) => els.push(<g key={'n' + n}><circle cx={300} cy={30 + i * 26} r={11} fill={c as string} /><text x={300} y={35 + i * 26} fontSize={13} fontWeight={700} fill="#fff" textAnchor="middle" fontFamily="Readex Pro">{n}</text></g>))
  return <Paper h={300}>{els}</Paper>
}

/** غرزة المروحة (Shell stitch) — نفس فكرة الصورة */
function ShellChart() {
  const els: ReactNode[] = []
  const x0 = 40, dx = 20, cols = 13, yBase = 262
  for (let i = 0; i < cols; i++) els.push(<Ch key={'b' + i} x={x0 + i * dx} y={yBase} />)
  // الصف 1: حشو
  for (let i = 0; i < cols; i++) els.push(<RS key={'s' + i} k="sc" x={x0 + i * dx} y={yBase - 20} s={0.55} c={C1} />)
  const fan = (cxp: number, by: number, c: string, key: string, half?: 'L' | 'R') => {
    const angs = half === 'L' ? [0, 25, 50] : half === 'R' ? [-50, -25, 0] : [-50, -25, 0, 25, 50]
    angs.forEach((a, j) => {
      const r = (a * Math.PI) / 180
      els.push(<RS key={key + j} k="dc" x={cxp + Math.sin(r) * 20} y={by - Math.cos(r) * 20} rot={a} s={0.5} c={c} />)
    })
  }
  // الصف 2: مراوح بكل 6 غرز، وحشو بينها
  const y2 = yBase - 34
  ;[0, 6, 12].forEach((p, k) => {
    if (p === 3 || p === 9) return
    const x = x0 + p * dx
    if (k === 0) fan(x, y2, C2, 'f2a', 'L')
    else if (p === 12) fan(x, y2, C2, 'f2c', 'R')
    else fan(x, y2, C2, 'f2b' + k)
  })
  ;[3, 9].forEach((p, k) => els.push(<RS key={'s2' + k} k="sc" x={x0 + p * dx} y={y2 - 4} s={0.55} c={C2} />))
  // الصف 3: حشو فوق راس المروحة، ومروحة كاملة فوق كل حشوة
  const y3 = y2 - 44
  ;[3, 9].forEach((p, k) => fan(x0 + p * dx, y3 + 10, C3, 'f3' + k))
  ;[0, 6, 12].forEach((p, k) => els.push(<RS key={'s3' + k} k="sc" x={x0 + p * dx} y={y3 + 4} s={0.55} c={C3} />))
  // الصف 4 مثل الصف 2
  const y4 = y3 - 44
  ;[6].forEach((p) => fan(x0 + p * dx, y4 + 10, C4, 'f4'))
  fan(x0, y4 + 10, C4, 'f4a', 'L')
  fan(x0 + 12 * dx, y4 + 10, C4, 'f4c', 'R')
  ;[3, 9].forEach((p, k) => els.push(<RS key={'s4' + k} k="sc" x={x0 + p * dx} y={y4 + 4} s={0.55} c={C4} />))
  // سلاسل القلبة وأرقام الصفوف
  ;[[1, C1, yBase - 20], [2, C2, y2 - 10], [3, C3, y3 - 4], [4, C4, y4 - 4]].forEach(([n, c, y], i) => {
    const right = i % 2 === 0
    els.push(<Num key={'n' + n} x={right ? 310 : 9} y={y as number} n={n as number} c={c as string} />)
  })
  // قوس التكرار
  els.push(<path key="rep" d={`M${x0 + 3.5 * dx} ${yBase + 14} v6 H${x0 + 9.5 * dx} v-6`} fill="none" stroke={C2} strokeWidth={2} />)
  // سلاسل القلبة: 3 سلاسل (تنحسب عامود) يسار الصف 2 و4، وسلسلة يمين الصف 3
  ;[[y2, C2], [y4 + 10, C4]].forEach(([yy, c], i) => [0, 1, 2].forEach((t) => els.push(<Ch key={`tc${i}${t}`} x={x0 - 15} y={(yy as number) - 2 - t * 10} rot={90} c={c as string} s={0.6} />)))
  els.push(<Ch key="tc3" x={x0 + 12 * dx + 15} y={y3 + 4} rot={90} c={C3} s={0.6} />)
  els.push(<text key="rept" x={x0 + 6 * dx} y={yBase + 34} fontSize={11} textAnchor="middle" fill={C2} fontFamily="Readex Pro">يتكرر</text>)
  return <Paper h={300}>{els}</Paper>
}

function RoseChart() {
  const els: ReactNode[] = []
  const x0 = 30, dx = 13, n = 21, y = 230
  for (let i = 0; i < n; i++) els.push(<Ch key={'b' + i} x={x0 + i * dx} y={y} s={0.6} />)
  // الصف 1: V (عامود، سلسلة، عامود) بكل 3 سلاسل
  const vs = [3, 6, 9, 12, 15, 18]
  vs.forEach((p, k) => {
    const x = x0 + p * dx
    els.push(<RS key={'v1' + k} k="dc" x={x - 6} y={y - 24} rot={-14} s={0.5} c={C1} />)
    els.push(<RS key={'v2' + k} k="dc" x={x + 6} y={y - 24} rot={14} s={0.5} c={C1} />)
    els.push(<Ch key={'vc' + k} x={x} y={y - 40} s={0.5} c={C1} />)
  })
  // الصف 2: 5 عامود بكل فتحة
  vs.forEach((p, k) => {
    const x = x0 + p * dx
    ;[-50, -25, 0, 25, 50].forEach((a, j) => {
      const r = (a * Math.PI) / 180
      els.push(<RS key={`s${k}${j}`} k="dc" x={x + Math.sin(r) * 22} y={y - 52 - Math.cos(r) * 22} rot={a} s={0.42} c={C2} />)
    })
  })
  els.push(<Num key="n1" x={300} y={y - 26} n={1} c={C1} />)
  els.push(<Num key="n2" x={18} y={y - 70} n={2} c={C2} />)
  // سهم اللف
  els.push(<path key="roll" d="M60 80 q-30 0 -30 -25 q0 -25 30 -25 q25 0 25 20 q0 14 -16 14" fill="none" stroke={C2} strokeWidth={2} strokeDasharray="4 4" />)
  els.push(<text key="rt" x={130} y={55} fontSize={13} fill={INK} fontFamily="Readex Pro" textAnchor="middle">لفّيه على نفسه</text>)
  return <Paper h={260}>{els}</Paper>
}

function LeafChart() {
  const els: ReactNode[] = []
  const x0 = 60, dx = 30, y = 150
  for (let i = 0; i < 8; i++) els.push(<Ch key={'b' + i} x={x0 + i * dx} y={y} />)
  const seq = ['slst', 'sc', 'hdc', 'dc', 'dc', 'hdc', 'sc']
  seq.forEach((k, i) => {
    const x = x0 + (6 - i) * dx
    if (k === 'slst') { els.push(<circle key={'t' + i} cx={x} cy={y - 14} r={4} fill={C1} />); els.push(<circle key={'u' + i} cx={x} cy={y + 14} r={4} fill={C2} />); return }
    const hh = HEIGHT[k]
    els.push(<RS key={'t' + i} k={k} x={x} y={y - 10 - hh / 2} s={0.6} c={C1} />)
    els.push(<RS key={'u' + i} k={k} x={x} y={y + 10 + hh / 2} rot={180} s={0.6} c={C2} />)
  })
  els.push(<path key="outline" d={`M${x0 + 7 * dx} ${y} Q${160} ${y - 90} ${x0 - 10} ${y} Q160 ${y + 90} ${x0 + 7 * dx} ${y}`} fill="none" stroke={C3} strokeWidth={1.5} strokeDasharray="4 4" />)
  els.push(<Num key="n1" x={300} y={y - 40} n={1} c={C1} />)
  els.push(<Num key="n2" x={20} y={y + 40} n={2} c={C2} />)
  return <Paper h={300}>{els}</Paper>
}

function DoilyChart() {
  const cx = 158, cy = 165
  const els: ReactNode[] = [<circle key="mr" cx={cx} cy={cy} r={10} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="4 3" />]
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 360 - 90, r = (a * Math.PI) / 180
    els.push(<RS key={'a' + i} k="dc" x={cx + Math.cos(r) * 26} y={cy + Math.sin(r) * 26} rot={a + 90} s={0.4} c={C1} />)
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 360 - 90, r = (a * Math.PI) / 180
    els.push(<RS key={'b' + i} k="dc" x={cx + Math.cos(r) * 50} y={cy + Math.sin(r) * 50} rot={a + 90} s={0.36} c={C2} />)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 360 - 90
    // الدورة 3: عامودين + سلسلتين
    ;[-5, 5].forEach((o, j) => {
      const r = ((a + o) * Math.PI) / 180
      els.push(<RS key={`c${i}${j}`} k="dc" x={cx + Math.cos(r) * 74} y={cy + Math.sin(r) * 74} rot={a + o + 90} s={0.34} c={C3} />)
    })
    ;[11, 19].forEach((o, j) => { const r = ((a + o) * Math.PI) / 180; els.push(<Ch key={`cc${i}${j}`} x={cx + Math.cos(r) * 80} y={cy + Math.sin(r) * 80} rot={a + o + 90} s={0.45} c={C3} />) })
    // الدورة 4: (عامود، سلسلتين، عامود) فوق فتحة السلسلتين + سلسلة بين
    const m = a + 15
    ;[-6, 6].forEach((o, j) => { const r = ((m + o) * Math.PI) / 180; els.push(<RS key={`d${i}${j}`} k="dc" x={cx + Math.cos(r) * 100} y={cy + Math.sin(r) * 100} rot={m + o + 90} s={0.32} c={C2} />) })
    { const r = (m * Math.PI) / 180; els.push(<Ch key={`dc${i}`} x={cx + Math.cos(r) * 110} y={cy + Math.sin(r) * 110} rot={m + 90} s={0.45} c={C2} />) }
    { const r = ((a + 30) * Math.PI) / 180; els.push(<Ch key={`dd${i}`} x={cx + Math.cos(r) * 104} y={cy + Math.sin(r) * 104} rot={a + 30 + 90} s={0.45} c={C2} />) }
    // الدورة 5: مروحة 5 عامود بكل فتحة سلسلتين + حشوة بالسلسلة
    ;[-10, -5, 0, 5, 10].forEach((o, j) => { const r = ((m + o) * Math.PI) / 180; els.push(<RS key={`e${i}${j}`} k="dc" x={cx + Math.cos(r) * 128} y={cy + Math.sin(r) * 128} rot={m + o + 90} s={0.3} c={C4} />) })
    { const r = ((a + 30) * Math.PI) / 180; els.push(<RS key={`es${i}`} k="sc" x={cx + Math.cos(r) * 120} y={cy + Math.sin(r) * 120} rot={a + 30 + 90} s={0.35} c={C4} />) }
  }
  ;[[1, C1], [2, C2], [3, C3], [4, C2], [5, C4]].forEach(([n, c], i) => els.push(<g key={'n' + n}><circle cx={300} cy={22 + i * 24} r={10} fill={c as string} /><text x={300} y={27 + i * 24} fontSize={12} fontWeight={700} fill="#fff" textAnchor="middle" fontFamily="Readex Pro">{n as number}</text></g>))
  return <Paper h={330}>{els}</Paper>
}

function RepeatChart() {
  const els: ReactNode[] = []
  const x0 = 55, dx = 30
  for (let i = 0; i < 8; i++) els.push(<Ch key={'b' + i} x={x0 + i * dx} y={200} />)
  for (let i = 0; i < 8; i++) els.push(<RS key={'s' + i} k={i % 2 ? 'inc' : 'sc'} x={x0 + i * dx} y={170} s={0.7} c={i % 2 ? C2 : C1} />)
  els.push(<path key="br" d={`M${x0 - 12} 140 v-10 H${x0 + dx + 12} v10`} fill="none" stroke={C2} strokeWidth={2.5} />)
  els.push(<text key="st" x={x0 + dx / 2} y={118} fontSize={22} textAnchor="middle" fill={C2} fontWeight={700}>* *</text>)
  for (let k = 1; k < 4; k++) els.push(<path key={'b' + k} d={`M${x0 + k * 2 * dx - 12} 140 v-10 H${x0 + k * 2 * dx + dx + 12} v10`} fill="none" stroke="#d9cff2" strokeWidth={2} />)
  els.push(<text key="t" x={160} y={60} fontSize={15} textAnchor="middle" fill={INK} fontFamily="Readex Pro">المجموعة اللي بين النجمتين تتكرّر</text>)
  return <Paper h={240}>{els}</Paper>
}

export const CHARTS: Record<string, { el: () => ReactNode; legend: string[] }> = {
  'rows-sc': { el: () => <RowChart kind="sc" cols={8} rows={5} />, legend: ['ch', 'sc'] },
  'rows-hdc': { el: () => <RowChart kind="hdc" cols={8} rows={5} />, legend: ['ch', 'hdc'] },
  'rows-dc': { el: () => <RowChart kind="dc" cols={7} rows={4} />, legend: ['ch', 'dc'] },
  circle: { el: () => <RoundChart rounds={circleRounds(4)} />, legend: ['mr', 'sc', 'inc', 'slst', 'ch'] },
  'beanie-top': {
    el: () => <RoundChart kind="hdc" rounds={[Array(8).fill('hdc'), Array(8).fill('inc'), Array.from({ length: 16 }, (_, i) => (i % 2 ? 'inc' : 'hdc'))]} />,
    legend: ['mr', 'hdc', 'hdcinc', 'slst', 'ch'],
  },
  flower: { el: () => <FlowerChart />, legend: ['mr', 'sc', 'hdc', 'dc', 'slst'] },
  granny: { el: () => <GrannyChart />, legend: ['mr', 'dc', 'ch'] },
  shell: { el: () => <ShellChart />, legend: ['ch', 'sc', 'dc'] },
  rose: { el: () => <RoseChart />, legend: ['ch', 'dc'] },
  leaf: { el: () => <LeafChart />, legend: ['ch', 'slst', 'sc', 'hdc', 'dc'] },
  doily: { el: () => <DoilyChart />, legend: ['mr', 'dc', 'ch', 'sc'] },
  repeat: { el: () => <RepeatChart />, legend: ['ch', 'sc', 'inc'] },
}

const LEGEND_NAME: Record<string, string> = {
  hdcinc: 'زيادة نصف عامود', ch: 'سلسلة', slst: 'منزلقة', sc: 'حشو', hdc: 'نصف عامود', dc: 'عامود بلفة', tr: 'بلفتين', inc: 'زيادة', dec: 'تنقيص', mr: 'حلقة سحرية',
}

export function ChartView({ k }: { k: string }) {
  const c = CHARTS[k]
  if (!c) return null
  return <>{c.el()}</>
}

export function ChartLegend({ k }: { k: string }) {
  const c = CHARTS[k]
  if (!c) return null
  return (
    <div className="legend">
      {c.legend.map((s) => (
        <span key={s} className="legend-item">
          <svg viewBox="-24 -24 48 48" width={34} height={34}><Sym k={s} x={0} y={0} s={0.8} c="#6A4BB3" /></svg>
          {LEGEND_NAME[s]}
        </span>
      ))}
    </div>
  )
}
