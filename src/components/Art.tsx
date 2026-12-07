import { useEffect, useState, type ReactNode } from 'react'

// ألوان الرسوم (ثابتة لأنها رسوم، مو واجهة)
const Y = '#9B7FD9' // خيط لافندر
const YD = '#6A4BB3'
const PK = '#E98AB0'
const PKD = '#C0507F'
const GR = '#6FB27D'
const GRD = '#3E8A50'
const YL = '#F2C94C'
const HK = '#8C86A0' // السنارة
const HKD = '#5B5470'
const INK = '#2A2140'
const SOFT = '#F4F0FC'

const Svg = ({ children, vb = '0 0 320 220', label }: { children: ReactNode; vb?: string; label?: string }) => (
  <svg viewBox={vb} role="img" aria-label={label} className="art-svg">
    {children}
  </svg>
)

const Hook = ({ x = 40, y = 110, len = 240, angle = 0 }: { x?: number; y?: number; len?: number; angle?: number }) => (
  <g transform={`rotate(${angle} ${x} ${y})`}>
    <rect x={x + 6} y={y - 5} width={len} height={10} rx={5} fill={HK} />
    <rect x={x + len * 0.55} y={y - 9} width={len * 0.22} height={18} rx={6} fill={HKD} />
    <path d={`M${x + 10} ${y - 5} Q${x - 6} ${y - 6} ${x - 4} ${y + 6} Q${x + 2} ${y + 8} ${x + 8} ${y + 2}`} fill="none" stroke={HK} strokeWidth={6} strokeLinecap="round" />
  </g>
)

const Loop = ({ cx, cy, rx = 9, ry = 18, c = Y, w = 5, hl = false }: { cx: number; cy: number; rx?: number; ry?: number; c?: string; w?: number; hl?: boolean }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={hl ? PK : c} strokeWidth={hl ? w + 1.5 : w} />
)

// صف غرز (حرف V) تحت
const StitchRow = ({ y = 180, n = 8, x0 = 40, gap = 30, hl = -1, kind = 'sc' as string }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = x0 + i * gap
      const h = kind === 'dc' ? 36 : kind === 'hdc' ? 26 : 16
      return (
        <g key={i}>
          <path d={`M${x} ${y - h} L${x + 10} ${y} L${x + 20} ${y - h}`} fill="none" stroke={i === hl ? PK : Y} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )
    })}
  </g>
)

// ───────── الرسم المتحرك: الحلقات على السنارة ─────────
type Act = 'insert' | 'yo' | 'pullup' | 'through' | 'done'
interface Frame { n: number; act: Act; k?: number; say: string }

export const ANIMS: Record<string, { title: string; frames: Frame[] }> = {
  ch: {
    title: 'السلسلة',
    frames: [
      { n: 1, act: 'yo', say: 'لفّي الخيط على السنارة' },
      { n: 1, act: 'through', k: 1, say: 'اسحبي من الحلقة' },
      { n: 1, act: 'done', say: 'سلسلة وحدة ✓' },
    ],
  },
  slst: {
    title: 'الغرزة المنزلقة',
    frames: [
      { n: 1, act: 'insert', say: 'دخّلي بالغرزة' },
      { n: 1, act: 'yo', say: 'لفّي الخيط' },
      { n: 1, act: 'through', k: 1, say: 'اسحبي من الغرزة والحلقة سوا' },
      { n: 1, act: 'done', say: 'منزلقة ✓' },
    ],
  },
  sc: {
    title: 'الحشو',
    frames: [
      { n: 1, act: 'insert', say: 'دخّلي بالغرزة' },
      { n: 1, act: 'yo', say: 'لفّي الخيط' },
      { n: 2, act: 'pullup', say: 'اسحبي — حلقتين' },
      { n: 2, act: 'yo', say: 'لفّي مرة ثانية' },
      { n: 2, act: 'through', k: 2, say: 'اسحبي من الحلقتين' },
      { n: 1, act: 'done', say: 'حشوة ✓' },
    ],
  },
  hdc: {
    title: 'نصف عامود',
    frames: [
      { n: 1, act: 'yo', say: 'لفّة على السنارة' },
      { n: 2, act: 'insert', say: 'دخّلي بالغرزة (حلقتين)' },
      { n: 3, act: 'pullup', say: 'لفّي واسحبي — 3 حلقات' },
      { n: 3, act: 'yo', say: 'لفّي' },
      { n: 3, act: 'through', k: 3, say: 'اسحبي من الـ3 سوا' },
      { n: 1, act: 'done', say: 'نصف عامود ✓' },
    ],
  },
  dc: {
    title: 'عامود بلفة',
    frames: [
      { n: 1, act: 'yo', say: 'لفّة وحدة على السنارة' },
      { n: 2, act: 'insert', say: 'دخّلي بالغرزة (حلقتين)' },
      { n: 3, act: 'pullup', say: 'لفّي واسحبي — 3 حلقات' },
      { n: 3, act: 'through', k: 2, say: 'لفّي واسحبي من حلقتين' },
      { n: 2, act: 'through', k: 2, say: 'لفّي واسحبي من آخر حلقتين' },
      { n: 1, act: 'done', say: 'عامود بلفة ✓' },
    ],
  },
  tr: {
    title: 'عامود بلفتين',
    frames: [
      { n: 1, act: 'yo', k: 2, say: 'لفّتين على السنارة' },
      { n: 3, act: 'insert', say: 'دخّلي بالغرزة (3 حلقات)' },
      { n: 4, act: 'pullup', say: 'لفّي واسحبي — 4 حلقات' },
      { n: 4, act: 'through', k: 2, say: 'اسحبي من حلقتين (1)' },
      { n: 3, act: 'through', k: 2, say: 'اسحبي من حلقتين (2)' },
      { n: 2, act: 'through', k: 2, say: 'اسحبي من حلقتين (3)' },
      { n: 1, act: 'done', say: 'عامود بلفتين ✓' },
    ],
  },
}

function HookFrame({ f, kind }: { f: Frame; kind: string }) {
  const hookY = 80
  // الحلقات تبدي من رأس السنارة (يسار)
  const loopX = (i: number) => 70 + i * 28
  const stitchH = kind === 'tr' ? 60 : kind === 'dc' ? 48 : kind === 'hdc' ? 36 : 24
  return (
    <Svg label={f.say}>
      <rect x={0} y={0} width={320} height={220} rx={20} fill={SOFT} />
      {/* الخيط من الكبة */}
      <path d={`M300 20 Q240 30 ${f.act === 'yo' ? 62 : 230} ${f.act === 'yo' ? 58 : 60}`} fill="none" stroke={f.act === 'yo' ? PK : Y} strokeWidth={5} strokeLinecap="round" />
      {/* الشغل تحت */}
      <StitchRow y={200} n={9} x0={30} gap={30} hl={f.act === 'insert' || f.act === 'pullup' ? 1 : -1} />
      {f.act === 'done' && (
        <path d={`M56 200 L60 ${200 - stitchH} M64 200 L60 ${200 - stitchH}`} stroke={PK} strokeWidth={7} strokeLinecap="round" />
      )}
      <Hook x={40} y={hookY} len={250} />
      {Array.from({ length: f.n }).map((_, i) => (
        <Loop key={i} cx={loopX(i)} cy={hookY} hl={f.act === 'through' && i < (f.k ?? 0)} />
      ))}
      {f.act === 'yo' && <Loop cx={50} cy={hookY} rx={8} ry={15} c={PK} />}
      {f.act === 'yo' && (f.k ?? 1) > 1 && <Loop cx={36} cy={hookY} rx={7} ry={13} c={PK} />}
      {f.act === 'insert' && <path d="M55 95 L60 168" stroke={PKD} strokeWidth={4} strokeDasharray="6 6" markerEnd="url(#ar)" />}
      {f.act === 'pullup' && <path d="M62 165 L62 105" stroke={PKD} strokeWidth={4} strokeDasharray="6 6" markerEnd="url(#ar)" />}
      {f.act === 'through' && (
        <path d={`M40 ${hookY} L${loopX((f.k ?? 1) - 1) + 22} ${hookY}`} stroke={PKD} strokeWidth={4} strokeDasharray="5 5" markerEnd="url(#ar)" />
      )}
      <defs>
        <marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={PKD} />
        </marker>
      </defs>
      <text x={300} y={150} textAnchor="end" fontSize={15} fill={INK} fontFamily="Readex Pro">
        {`على السنارة: ${f.n}`}
      </text>
    </Svg>
  )
}

export function StitchAnim({ id, playing = true }: { id: string; playing?: boolean }) {
  const a = ANIMS[id]
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!playing || !a) return
    const t = setInterval(() => setI((v) => (v + 1) % a.frames.length), 1700)
    return () => clearInterval(t)
  }, [playing, a])
  if (!a) return null
  const f = a.frames[i % a.frames.length]
  return (
    <div className="anim">
      <HookFrame f={f} kind={id} />
      <div className="anim-cap">
        <span className="anim-n">{(i % a.frames.length) + 1}/{a.frames.length}</span>
        {f.say}
      </div>
      <div className="anim-dots">
        {a.frames.map((_, k) => (
          <button key={k} aria-label={`خطوة ${k + 1}`} className={k === i % a.frames.length ? 'on' : ''} onClick={() => setI(k)} />
        ))}
      </div>
    </div>
  )
}

// ───────── رموز المخطط ─────────
export function Sym({ k, x, y, s = 1, c = INK }: { k: string; x: number; y: number; s?: number; c?: string }) {
  const sw = 3 * s
  const g = (el: ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth={3} strokeLinecap="round" fill="none">{el}</g>
  switch (k) {
    case 'ch': return g(<ellipse cx={0} cy={0} rx={10} ry={6} />)
    case 'slst': return <circle cx={x} cy={y} r={5 * s} fill={c} />
    case 'sc': return g(<><path d="M-8 -8 L8 8 M8 -8 L-8 8" /></>)
    case 'hdc': return g(<path d="M-9 -14 L9 -14 M0 -14 L0 14" />)
    case 'dc': return g(<path d="M-9 -18 L9 -18 M0 -18 L0 18 M-6 2 L6 -4" />)
    case 'tr': return g(<path d="M-9 -22 L9 -22 M0 -22 L0 22 M-6 0 L6 -6 M-6 10 L6 4" />)
    case 'inc': return g(<path d="M-10 -12 L0 12 L10 -12" />)
    case 'dec': return g(<path d="M-10 12 L0 -12 L10 12" />)
    case 'mr': return g(<circle cx={0} cy={0} r={13} strokeDasharray="4 3" />)
    case 'sp': return g(<path d="M-14 0 Q0 -16 14 0" strokeDasharray="3 3" />)
    case 'hdcinc': return g(<path d="M0 14 L-9 -14 M-15 -14 L-3 -14 M0 14 L9 -14 M3 -14 L15 -14" />)
    case 'cl': return g(<path d="M0 -16 L-12 16 M0 -16 L0 16 M0 -16 L12 16 M-9 4 L-3 0 M-3 6 L3 2 M3 4 L9 0" />)
    case 'picot': return g(<><ellipse cx={-9} cy={4} rx={6} ry={4} /><ellipse cx={0} cy={-6} rx={4} ry={6} /><ellipse cx={9} cy={4} rx={6} ry={4} /><circle cx={0} cy={12} r={2.5} fill={c} /></>)
    case 'puff': return g(<ellipse cx={0} cy={0} rx={8} ry={16} />)
    case 'pop': return g(<path d="M0 -16 L14 -4 L9 14 L-9 14 L-14 -4 Z" />)
    case 'fpdc': return g(<path d="M-9 -18 L9 -18 M0 -18 L0 14 Q0 20 -6 18 M-6 2 L6 -4" />)
    case 'bpdc': return g(<path d="M-9 -18 L9 -18 M0 -18 L0 14 Q0 20 6 18 M-6 2 L6 -4" />)
    case 'blo': return g(<path d="M-12 6 Q0 -12 12 6" />)
    case 'flo': return g(<path d="M-12 -6 Q0 12 12 -6" />)
    default: return <g strokeWidth={sw} />
  }
}

// ───────── الرسوم الثابتة ─────────
const Flower5 = ({ x, y, r = 30, c = PK, d = PKD, center = YL }: { x: number; y: number; r?: number; c?: string; d?: string; center?: string }) => (
  <g>
    {Array.from({ length: 5 }).map((_, i) => {
      const a = (i * 72 - 90) * (Math.PI / 180)
      return <ellipse key={i} cx={x + Math.cos(a) * r * 0.62} cy={y + Math.sin(a) * r * 0.62} rx={r * 0.48} ry={r * 0.36} transform={`rotate(${i * 72} ${x + Math.cos(a) * r * 0.62} ${y + Math.sin(a) * r * 0.62})`} fill={c} stroke={d} strokeWidth={2} />
    })}
    <circle cx={x} cy={y} r={r * 0.28} fill={center} stroke="#D4A62A" strokeWidth={2} />
  </g>
)

const Rose = ({ x, y, r = 30, c = '#E05A7A', d = '#A8304F' }: { x: number; y: number; r?: number; c?: string; d?: string }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={c} stroke={d} strokeWidth={2} />
    <path d={`M${x} ${y} m-${r * 0.15} 0 a${r * 0.15} ${r * 0.15} 0 1 1 ${r * 0.3} 0 a${r * 0.32} ${r * 0.32} 0 1 1 -${r * 0.62} 0 a${r * 0.5} ${r * 0.5} 0 1 1 ${r} 0 a${r * 0.68} ${r * 0.68} 0 1 1 -${r * 1.34} 0`} fill="none" stroke={d} strokeWidth={2.5} />
  </g>
)

const Leaf = ({ x, y, s = 1, rot = 0 }: { x: number; y: number; s?: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 0 Q30 -26 64 0 Q30 26 0 0 Z" fill={GR} stroke={GRD} strokeWidth={2} />
    <path d="M4 0 L58 0" stroke={GRD} strokeWidth={2} />
  </g>
)

const Yarn = ({ x, y, r = 34, c = Y, d = YD }: { x: number; y: number; r?: number; c?: string; d?: string }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={c} stroke={d} strokeWidth={2} />
    {[-0.5, -0.15, 0.2, 0.55].map((o, i) => (
      <path key={i} d={`M${x - r * 0.9} ${y + r * o} Q${x} ${y + r * o - r * 0.5} ${x + r * 0.9} ${y + r * o}`} fill="none" stroke={d} strokeWidth={2} opacity={0.7} />
    ))}
  </g>
)

const Bg = () => <rect x={0} y={0} width={320} height={220} rx={20} fill={SOFT} />
const T = ({ x, y, children, s = 16, c = INK, a = 'middle' as 'middle' | 'start' | 'end', w = 500 }: { x: number; y: number; children: ReactNode; s?: number; c?: string; a?: 'middle' | 'start' | 'end'; w?: number }) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontFamily="Readex Pro" fontWeight={w}>{children}</text>
)

const ChainRow = ({ x, y, n = 8, dx = 26, c = Y }: { x: number; y: number; n?: number; dx?: number; c?: string }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <ellipse key={i} cx={x + i * dx} cy={y} rx={dx * 0.55} ry={9} fill="none" stroke={c} strokeWidth={5} />
    ))}
  </g>
)

const ART: Record<string, () => ReactNode> = {
  'tools-hooks': () => (
    <Svg label="سنارات بمقاسات مختلفة">
      <Bg />
      {[3, 4, 5, 6].map((s, i) => (
        <g key={s}>
          <Hook x={50} y={45 + i * 45} len={200 + i * 8} />
          <T x={292} y={52 + i * 45} s={16} a="end">{`${s} ملم`}</T>
        </g>
      ))}
    </Svg>
  ),
  'tools-yarn': () => (
    <Svg label="كبة خيط وورقتها">
      <Bg />
      <Yarn x={110} y={110} r={60} />
      <rect x={60} y={95} width={100} height={34} rx={6} fill="#fff" stroke={YD} strokeWidth={2} />
      <T x={110} y={118} s={14}>{'🧶 4  ✎ 5 mm'}</T>
      <T x={240} y={80} s={15}>خيط ناعم</T>
      <T x={240} y={104} s={15}>لون فاتح</T>
      <T x={240} y={128} s={15}>قطن أو أكريليك</T>
      <T x={240} y={170} s={13} c={YD}>المقاس على الورقة</T>
    </Svg>
  ),
  'tools-extra': () => (
    <Svg label="مقص وإبرة ودبابيس">
      <Bg />
      <g transform="translate(70 110)" stroke={HKD} strokeWidth={5} fill="none">
        <circle cx={-18} cy={30} r={14} />
        <circle cx={18} cy={30} r={14} />
        <path d="M-10 18 L22 -50 M10 18 L-22 -50" />
      </g>
      <g transform="translate(160 60)">
        <rect x={-4} y={0} width={8} height={110} rx={4} fill={HK} />
        <ellipse cx={0} cy={14} rx={2.5} ry={7} fill={SOFT} />
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${220 + i * 28} 80)`}>
          <path d="M0 0 L0 60 Q0 74 12 74" fill="none" stroke={[PK, YL, GR][i]} strokeWidth={6} strokeLinecap="round" />
          <circle cx={0} cy={0} r={8} fill={[PK, YL, GR][i]} />
        </g>
      ))}
      <T x={70} y={200} s={14}>مقص</T><T x={160} y={200} s={14}>إبرة صوف</T><T x={250} y={200} s={14}>دبابيس علامة</T>
    </Svg>
  ),
  hold: () => (
    <Svg label="مسكة السنارة مثل القلم">
      <Bg />
      <Hook x={50} y={110} len={240} angle={-12} />
      <ellipse cx={210} cy={92} rx={46} ry={30} fill="#F3D2BF" stroke="#C99A82" strokeWidth={2} />
      <ellipse cx={170} cy={104} rx={22} ry={11} fill="#F3D2BF" stroke="#C99A82" strokeWidth={2} />
      <T x={160} y={190} s={16}>مثل ما تمسكين القلم ✎</T>
    </Svg>
  ),
  'hold-yarn': () => (
    <Svg label="الخيط على أصابع اليد اليسرى">
      <Bg />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={90 + i * 38} y={50 - (i === 1 ? 8 : 0)} width={30} height={100} rx={15} fill="#F3D2BF" stroke="#C99A82" strokeWidth={2} />
      ))}
      <rect x={80} y={120} width={170} height={70} rx={30} fill="#F3D2BF" stroke="#C99A82" strokeWidth={2} />
      <path d="M40 70 Q100 60 120 70 Q160 80 200 70 Q230 90 220 130 Q240 150 300 160" fill="none" stroke={Y} strokeWidth={6} strokeLinecap="round" />
      <T x={105} y={40} s={13} c={YD}>السبابة</T>
      <T x={215} y={40} s={13} c={YD}>الخنصر</T>
    </Svg>
  ),
  'slipknot-1': () => (
    <Svg label="دائرة الخيط">
      <Bg />
      <path d="M40 170 Q100 170 140 120 Q170 70 140 50 Q100 30 90 80 Q85 120 150 150 Q220 175 290 160" fill="none" stroke={Y} strokeWidth={8} strokeLinecap="round" />
      <T x={60} y={200} s={14}>طرف قصير</T><T x={270} y={200} s={14}>من الكبة</T>
    </Svg>
  ),
  'slipknot-2': () => (
    <Svg label="سحب الخيط من الدائرة">
      <Bg />
      <path d="M40 170 Q100 170 140 120 Q170 70 140 50 Q100 30 90 80 Q85 120 150 150 Q220 175 290 160" fill="none" stroke={Y} strokeWidth={8} strokeLinecap="round" />
      <Hook x={80} y={95} len={200} angle={-25} />
      <path d="M150 150 Q140 110 120 92" stroke={PK} strokeWidth={6} fill="none" strokeLinecap="round" />
    </Svg>
  ),
  slipknot: () => (
    <Svg label="العقدة الأولى على السنارة">
      <Bg />
      <Hook x={40} y={90} len={250} />
      <Loop cx={80} cy={90} />
      <path d="M80 108 Q70 150 40 190 M86 108 Q120 160 290 180" fill="none" stroke={Y} strokeWidth={6} strokeLinecap="round" />
      <circle cx={82} cy={112} r={8} fill={YD} />
    </Svg>
  ),
  chain: () => (
    <Svg label="سلسلة">
      <Bg />
      <ChainRow x={42} y={120} n={9} />
      <Hook x={240} y={120} len={70} />
      <T x={160} y={180} s={16}>لفّي واسحبي… لفّي واسحبي</T>
    </Svg>
  ),
  'count-chain': () => (
    <Svg label="عدّ السلسلة">
      <Bg />
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i}>
          <path d={`M${50 + i * 40} 90 L${66 + i * 40} 120 L${82 + i * 40} 90`} fill="none" stroke={Y} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <T x={66 + i * 40} y={155} s={18} c={YD} w={700}>{String(6 - i)}</T>
        </g>
      ))}
      <T x={160} y={195} s={15}>كل V = غرزة وحدة</T>
    </Svg>
  ),
  slst: () => (
    <Svg label="غرزة منزلقة">
      <Bg />
      <ChainRow x={42} y={140} n={9} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={42 + i * 26} cy={118} r={6} fill={PK} />)}
      <Sym k="slst" x={260} y={70} s={1.6} />
      <T x={230} y={75} s={15} a="end">الرمز:</T>
    </Svg>
  ),
  sc: () => (
    <Svg label="صف حشو">
      <Bg />
      <StitchRow y={150} n={9} x0={30} gap={30} />
      <StitchRow y={120} n={9} x0={30} gap={30} />
      <Sym k="sc" x={270} y={55} s={1.4} />
      <T x={240} y={62} s={15} a="end">حشو</T>
    </Svg>
  ),
  hdc: () => (
    <Svg label="صف نصف عامود">
      <Bg />
      <StitchRow y={170} n={9} x0={30} gap={30} kind="hdc" />
      <StitchRow y={135} n={9} x0={30} gap={30} kind="hdc" />
      <Sym k="hdc" x={270} y={55} s={1.4} />
      <T x={240} y={62} s={15} a="end">نصف عامود</T>
    </Svg>
  ),
  dc: () => (
    <Svg label="صف عامود بلفة">
      <Bg />
      <StitchRow y={190} n={9} x0={30} gap={30} kind="dc" />
      <StitchRow y={145} n={9} x0={30} gap={30} kind="dc" />
      <Sym k="dc" x={270} y={50} s={1.3} />
      <T x={240} y={58} s={15} a="end">عامود بلفة</T>
    </Svg>
  ),
  tr: () => (
    <Svg label="عامود بلفتين">
      <Bg />
      {Array.from({ length: 8 }).map((_, i) => (
        <path key={i} d={`M${40 + i * 26} 190 L${40 + i * 26} 110 M${32 + i * 26} 110 L${48 + i * 26} 110 M${34 + i * 26} 150 L${46 + i * 26} 144 M${34 + i * 26} 166 L${46 + i * 26} 160`} stroke={Y} strokeWidth={5} strokeLinecap="round" />
      ))}
      <Sym k="tr" x={280} y={70} s={1.3} />
    </Svg>
  ),
  turn: () => (
    <Svg label="القلبة وسلسلة القلبة">
      <Bg />
      <StitchRow y={160} n={7} x0={30} gap={30} />
      <ChainRow x={250} y={140} n={1} />
      <path d="M250 70 A40 40 0 1 1 180 80" fill="none" stroke={PKD} strokeWidth={4} markerEnd="url(#a2)" />
      <defs><marker id="a2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill={PKD} /></marker></defs>
      <T x={110} y={60} s={15}>اقلبي مثل صفحة الكتاب</T>
      <T x={160} y={205} s={13} c={YD}>حشو 1 · نصف عامود 2 · عامود 3 · بلفتين 4</T>
    </Svg>
  ),
  'loops-v': () => (
    <Svg label="الخيطين فوق الغرزة">
      <Bg />
      <ellipse cx={160} cy={100} rx={90} ry={34} fill="none" stroke={Y} strokeWidth={9} />
      <ellipse cx={160} cy={100} rx={90} ry={34} fill="none" stroke={PK} strokeWidth={4} strokeDasharray="0 0" opacity={0.0} />
      <T x={160} y={58} s={14} c={YD}>الخيط البعيد (الخلفي)</T>
      <T x={160} y={155} s={14} c={YD}>الخيط القريب (الأمامي)</T>
      <Hook x={110} y={100} len={180} />
      <T x={160} y={200} s={15}>دخّلي تحت الخيطين سوا</T>
    </Svg>
  ),
  inc: () => (
    <Svg label="زيادة">
      <Bg />
      <StitchRow y={180} n={4} x0={70} gap={50} />
      <path d="M95 160 L80 110 M95 160 L110 110" stroke={PK} strokeWidth={7} strokeLinecap="round" />
      <Sym k="inc" x={240} y={120} s={2} c={PKD} />
      <T x={160} y={50} s={16}>غرزتين بنفس المكان</T>
    </Svg>
  ),
  dec: () => (
    <Svg label="تنقيص">
      <Bg />
      <StitchRow y={180} n={4} x0={70} gap={50} />
      <path d="M80 160 L105 110 M130 160 L105 110" stroke={PK} strokeWidth={7} strokeLinecap="round" />
      <Sym k="dec" x={240} y={120} s={2} c={PKD} />
      <T x={160} y={50} s={16}>غرزتين يصيرن وحدة</T>
    </Svg>
  ),
  magicring: () => (
    <Svg label="الحلقة السحرية">
      <Bg />
      <circle cx={140} cy={110} r={50} fill="none" stroke={Y} strokeWidth={7} />
      <path d="M140 160 Q140 200 100 205" fill="none" stroke={Y} strokeWidth={7} strokeLinecap="round" />
      <path d="M160 157 Q220 190 300 180" fill="none" stroke={YD} strokeWidth={7} strokeLinecap="round" />
      <Sym k="mr" x={265} y={70} s={1.5} c={PKD} />
      <T x={95} y={212} s={13} c={YD}>اسحبي هنا</T>
    </Svg>
  ),
  rounds: () => (
    <Svg label="الشغل الدائري">
      <Bg />
      {[30, 55, 80].map((r, i) => <circle key={r} cx={160} cy={110} r={r} fill="none" stroke={[Y, PK, YD][i]} strokeWidth={10} strokeDasharray="12 6" />)}
      <circle cx={160} cy={110} r={8} fill={YD} />
    </Svg>
  ),
  marker: () => (
    <Svg label="دبوس علامة">
      <Bg />
      {[30, 55, 80].map((r, i) => <circle key={r} cx={160} cy={110} r={r} fill="none" stroke={[Y, Y, Y][i]} strokeWidth={10} strokeDasharray="12 6" />)}
      <g transform="translate(160 30)">
        <path d="M0 0 L0 40 Q0 52 10 52" fill="none" stroke={PK} strokeWidth={6} strokeLinecap="round" />
        <circle cx={0} cy={0} r={9} fill={PK} />
      </g>
      <T x={240} y={30} s={14}>أول غرزة</T>
    </Svg>
  ),
  'round-chart': () => (
    <Svg label="مخطط دائري">
      <Bg />
      <Sym k="mr" x={160} y={110} s={1} c={YD} />
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180)
        return <Sym key={'a' + i} k="sc" x={160 + Math.cos(a) * 28} y={110 + Math.sin(a) * 28} s={0.7} c={YD} />
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180)
        return <Sym key={'b' + i} k="inc" x={160 + Math.cos(a) * 54} y={110 + Math.sin(a) * 54} s={0.7} c={PKD} />
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 - 75) * (Math.PI / 180)
        return <Sym key={'c' + i} k={i % 2 ? 'inc' : 'sc'} x={160 + Math.cos(a) * 82} y={110 + Math.sin(a) * 82} s={0.6} c={GRD} />
      })}
      <T x={20} y={30} s={14} a="start" c={YD}>6</T>
      <T x={20} y={50} s={14} a="start" c={PKD}>12</T>
      <T x={20} y={70} s={14} a="start" c={GRD}>18</T>
    </Svg>
  ),
  fasten: () => (
    <Svg label="قطع الخيط وتخبية الطرف">
      <Bg />
      <StitchRow y={150} n={8} x0={30} gap={30} />
      <path d="M250 130 Q280 100 300 60" fill="none" stroke={Y} strokeWidth={6} strokeLinecap="round" />
      <g transform="translate(120 120) rotate(-20)">
        <rect x={0} y={-4} width={120} height={8} rx={4} fill={HK} />
      </g>
      <T x={160} y={200} s={15}>اتركي طرف 15 سم</T>
    </Svg>
  ),
  colorchange: () => (
    <Svg label="تغيير اللون">
      <Bg />
      <StitchRow y={150} n={5} x0={30} gap={30} />
      <g><path d="M180 150 L190 134 L200 150 M210 150 L220 134 L230 150 M240 150 L250 134 L260 150" stroke={GR} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
      <Yarn x={60} y={60} r={28} />
      <Yarn x={250} y={60} r={28} c={GR} d={GRD} />
    </Svg>
  ),
  'pattern-paper': () => (
    <Svg label="ورقة باترون">
      <Bg />
      <rect x={60} y={20} width={200} height={180} rx={12} fill="#fff" stroke={YD} strokeWidth={2} />
      <T x={160} y={50} s={16} w={700}>Pattern</T>
      {['Ch 21.', 'Row 1: sc in 2nd ch…', 'Row 2: ch 1, turn…', '*sc, inc* x6 (18)'].map((l, i) => (
        <text key={i} x={80} y={85 + i * 28} fontSize={14} fill={INK} fontFamily="monospace" direction="ltr">{l}</text>
      ))}
    </Svg>
  ),
  abbr: () => (
    <Svg label="الاختصارات">
      <Bg />
      {[['ch', 'سلسلة'], ['sc', 'حشو'], ['hdc', 'نصف عامود'], ['dc', 'عامود بلفة'], ['tr', 'بلفتين']].map(([a, b], i) => (
        <g key={a}>
          <rect x={40} y={20 + i * 38} width={240} height={30} rx={10} fill="#fff" stroke={Y} strokeWidth={2} />
          <text x={56} y={41 + i * 38} fontSize={16} fontFamily="monospace" fill={YD} fontWeight={700}>{a}</text>
          <T x={265} y={41 + i * 38} s={15} a="end">{b}</T>
        </g>
      ))}
    </Svg>
  ),
  usuk: () => (
    <Svg label="أمريكي وبريطاني">
      <Bg />
      <T x={90} y={40} s={16} w={700}>US 🇺🇸</T>
      <T x={230} y={40} s={16} w={700}>UK 🇬🇧</T>
      {[['sc', 'dc'], ['hdc', 'htr'], ['dc', 'tr'], ['tr', 'dtr']].map(([u, k], i) => (
        <g key={u}>
          <text x={90} y={80 + i * 36} fontSize={18} textAnchor="middle" fontFamily="monospace" fill={YD} fontWeight={700}>{u}</text>
          <T x={160} y={80 + i * 36} s={18} c={PKD}>=</T>
          <text x={230} y={80 + i * 36} fontSize={18} textAnchor="middle" fontFamily="monospace" fill={PKD} fontWeight={700}>{k}</text>
        </g>
      ))}
    </Svg>
  ),
  repeat: () => (
    <Svg label="التكرار">
      <Bg />
      <text x={160} y={60} fontSize={20} textAnchor="middle" fontFamily="monospace" fill={INK} direction="ltr">
        <tspan fill={PKD} fontWeight={700}>*</tspan> sc, inc <tspan fill={PKD} fontWeight={700}>*</tspan> x6
      </text>
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i} transform={`translate(${45 + i * 46} 130)`}>
          <rect x={-20} y={-28} width={40} height={56} rx={10} fill="#fff" stroke={Y} strokeWidth={2} />
          <Sym k="sc" x={-8} y={0} s={0.6} />
          <Sym k="inc" x={9} y={0} s={0.6} c={PKD} />
        </g>
      ))}
      <T x={160} y={195} s={15}>نفس المجموعة 6 مرات</T>
    </Svg>
  ),
  count: () => (
    <Svg label="عدد الغرز">
      <Bg />
      <text x={160} y={70} fontSize={18} textAnchor="middle" fontFamily="monospace" fill={INK} direction="ltr">
        Rnd 3: *sc, inc* x6 <tspan fill={PKD} fontWeight={700}>(18)</tspan>
      </text>
      <circle cx={160} cy={140} r={40} fill="#fff" stroke={PK} strokeWidth={4} />
      <T x={160} y={150} s={30} c={PKD} w={700}>18</T>
      <T x={160} y={205} s={14}>عدد الغرز بآخر الدورة</T>
    </Svg>
  ),
  'rows-chart': () => (
    <Svg label="مخطط صفوف">
      <Bg />
      {Array.from({ length: 7 }).map((_, i) => <Sym key={'c' + i} k="ch" x={70 + i * 30} y={190} s={0.9} c={YD} />)}
      {Array.from({ length: 6 }).map((_, i) => <Sym key={'r1' + i} k="sc" x={85 + i * 30} y={160} s={0.8} />)}
      {Array.from({ length: 6 }).map((_, i) => <Sym key={'r2' + i} k="hdc" x={85 + i * 30} y={120} s={0.8} c={PKD} />)}
      {Array.from({ length: 6 }).map((_, i) => <Sym key={'r3' + i} k="dc" x={85 + i * 30} y={70} s={0.8} c={GRD} />)}
      <T x={285} y={166} s={14} c={INK} w={700}>1 ←</T>
      <T x={38} y={126} s={14} c={PKD} w={700}>→ 2</T>
      <T x={285} y={76} s={14} c={GRD} w={700}>3 ←</T>
    </Svg>
  ),
  symbols: () => (
    <Svg label="رموز الغرز">
      <Bg />
      {[['ch', 'سلسلة'], ['slst', 'منزلقة'], ['sc', 'حشو'], ['hdc', 'نصف'], ['dc', 'بلفة'], ['tr', 'بلفتين'], ['inc', 'زيادة'], ['dec', 'تنقيص']].map(([k, n], i) => {
        const x = 50 + (i % 4) * 73
        const y = 70 + Math.floor(i / 4) * 95
        return (
          <g key={k}>
            <Sym k={k} x={x} y={y} s={1} c={i % 2 ? PKD : YD} />
            <T x={x} y={y + 45} s={13}>{n}</T>
          </g>
        )
      })}
    </Svg>
  ),
  'sym-ch': () => (
    <Svg label="رمز السلسلة والمنزلقة"><Bg /><Sym k="ch" x={100} y={100} s={2.4} c={YD} /><Sym k="slst" x={220} y={100} s={2.2} c={PKD} /><T x={100} y={170} s={16}>سلسلة</T><T x={220} y={170} s={16}>منزلقة</T></Svg>
  ),
  'sym-sc': () => (<Svg label="رمز الحشو"><Bg /><Sym k="sc" x={160} y={100} s={3} c={YD} /><T x={160} y={180} s={16}>حشو = X</T></Svg>),
  'sym-hdc': () => (<Svg label="رمز نصف عامود"><Bg /><Sym k="hdc" x={160} y={100} s={3} c={YD} /><T x={160} y={190} s={16}>نصف عامود = T</T></Svg>),
  'sym-dc': () => (
    <Svg label="رمز العامود"><Bg /><Sym k="dc" x={110} y={100} s={2.6} c={YD} /><Sym k="tr" x={215} y={100} s={2.3} c={PKD} /><T x={110} y={195} s={15}>بلفة</T><T x={215} y={195} s={15}>بلفتين</T></Svg>
  ),
  'sym-incdec': () => (
    <Svg label="رمز الزيادة والتنقيص"><Bg /><Sym k="inc" x={110} y={100} s={2.6} c={YD} /><Sym k="dec" x={215} y={100} s={2.6} c={PKD} /><T x={110} y={180} s={15}>زيادة</T><T x={215} y={180} s={15}>تنقيص</T></Svg>
  ),
  'sym-extra': () => (
    <Svg label="رموز إضافية">
      <Bg />
      {[['cl', 'عنقود'], ['picot', 'بيكو'], ['puff', 'بوف'], ['pop', 'بوبكورن'], ['fpdc', 'عامود أمامي'], ['bpdc', 'عامود خلفي'], ['blo', 'حلقة خلفية'], ['flo', 'حلقة أمامية']].map(([k, n], i) => {
        const x = 50 + (i % 4) * 73
        const y = 65 + Math.floor(i / 4) * 95
        return (
          <g key={k}>
            <Sym k={k} x={x} y={y} s={1.1} c={i % 2 ? PKD : YD} />
            <T x={x} y={y + 45} s={12}>{n}</T>
          </g>
        )
      })}
    </Svg>
  ),
  'sym-space': () => (
    <Svg label="الشغل داخل فتحة السلسلة">
      <Bg />
      {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={40 + i * 30} cy={190} rx={13} ry={7} fill="none" stroke={INK} strokeWidth={2.5} />)}
      <path d="M100 178 Q160 120 220 178" fill="none" stroke={YD} strokeWidth={3} strokeDasharray="6 4" />
      {[-50, -25, 0, 25, 50].map((a, j) => { const r = (a * Math.PI) / 180; return <g key={j} transform={`translate(${160 + Math.sin(r) * 34} ${140 - Math.cos(r) * 34}) rotate(${a})`}><Sym k="dc" x={0} y={0} s={0.8} c={PKD} /></g> })}
      <T x={160} y={40} s={15}>المروحة فوق قوس = داخل الفتحة كلها</T>
    </Svg>
  ),
  gauge: () => (
    <Svg label="القياس">
      <Bg />
      <rect x={60} y={40} width={130} height={130} rx={6} fill="#fff" stroke={Y} strokeWidth={3} />
      {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 6 }).map((__, c) => <Sym key={r + '-' + c} k="hdc" x={78 + c * 19} y={58 + r * 20} s={0.45} c={YD} />))}
      <rect x={60} y={180} width={130} height={18} rx={4} fill={YL} />
      {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M${60 + i * 13} 180 L${60 + i * 13} ${i % 5 ? 188 : 194}`} stroke={INK} strokeWidth={1.5} />)}
      <T x={255} y={100} s={18} w={700}>10 × 10</T>
      <T x={255} y={125} s={15}>سم</T>
    </Svg>
  ),
  scarf: () => (
    <Svg label="لفاف">
      <Bg />
      <path d="M80 30 Q160 60 240 30 L250 60 Q160 100 70 60 Z" fill={Y} stroke={YD} strokeWidth={2} />
      <path d="M200 50 L220 190 L180 195 L165 70 Z" fill={Y} stroke={YD} strokeWidth={2} />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${183 + i * 7} 194 L${181 + i * 7} 212`} stroke={YD} strokeWidth={3} strokeLinecap="round" />)}
      {Array.from({ length: 6 }).map((_, i) => <path key={'l' + i} d={`M${170 + i * 0.5} ${90 + i * 18} L${212 + i * 1.5} ${88 + i * 18}`} stroke={YD} strokeWidth={1.5} opacity={0.6} />)}
    </Svg>
  ),
  beanie: () => (
    <Svg label="طاقية">
      <Bg />
      <path d="M70 160 Q70 50 160 50 Q250 50 250 160 Z" fill={Y} stroke={YD} strokeWidth={2} />
      <rect x={62} y={150} width={196} height={34} rx={14} fill={YD} />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${80 + i * 20} 154 L${80 + i * 20} 180`} stroke={SOFT} strokeWidth={2} opacity={0.6} />)}
      <circle cx={160} cy={42} r={22} fill={PK} stroke={PKD} strokeWidth={2} />
    </Svg>
  ),
  flower: () => (<Svg label="وردة بسيطة"><Bg /><Flower5 x={160} y={110} r={70} /></Svg>),
  rose: () => (
    <Svg label="وردة جوري"><Bg /><Leaf x={70} y={150} rot={-20} /><Leaf x={250} y={150} rot={200} /><Rose x={160} y={110} r={60} /></Svg>
  ),
  leaf: () => (<Svg label="ورقة"><Bg /><Leaf x={60} y={110} s={3} /></Svg>),
  bouquet: () => (
    <Svg label="بوكيه ورد">
      <Bg />
      <path d="M110 120 L160 215 L210 120 Z" fill="#F7E6EE" stroke={PKD} strokeWidth={2} />
      {[[130, 140], [160, 140], [190, 140]].map(([x, y], i) => <path key={i} d={`M${x} ${y} L160 205`} stroke={GRD} strokeWidth={4} />)}
      <Leaf x={90} y={100} rot={-30} s={0.8} /><Leaf x={230} y={100} rot={210} s={0.8} />
      <Rose x={160} y={70} r={30} />
      <Flower5 x={115} y={95} r={28} c="#C9B8F0" d={YD} />
      <Flower5 x={205} y={95} r={28} c="#FFD1DF" d={PKD} />
      <Rose x={135} y={50} r={20} c="#F28CA8" />
      <Rose x={188} y={48} r={20} c="#F28CA8" />
      <path d="M145 175 Q160 165 175 175 Q160 190 145 175" fill={PK} />
    </Svg>
  ),
  granny: () => (
    <Svg label="مربع الجدة">
      <Bg />
      <rect x={70} y={20} width={180} height={180} rx={6} fill={YD} />
      <rect x={95} y={45} width={130} height={130} rx={4} fill={PK} />
      <rect x={120} y={70} width={80} height={80} rx={4} fill={YL} />
      <circle cx={160} cy={110} r={14} fill={SOFT} />
      {[[95, 45], [225, 45], [95, 175], [225, 175]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={SOFT} />)}
    </Svg>
  ),
  bag: () => (
    <Svg label="شنطة">
      <Bg />
      <path d="M115 75 Q115 20 160 20 Q205 20 205 75" fill="none" stroke={YD} strokeWidth={10} />
      <rect x={75} y={70} width={170} height={135} rx={18} fill={Y} stroke={YD} strokeWidth={2} />
      {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M85 ${88 + i * 16} L235 ${88 + i * 16}`} stroke={YD} strokeWidth={1.5} opacity={0.5} />)}
      <Flower5 x={200} y={160} r={22} />
    </Svg>
  ),
  doily: () => (
    <Svg label="مفرش دائري">
      <Bg />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30) * (Math.PI / 180)
        return <circle key={i} cx={160 + Math.cos(a) * 78} cy={110 + Math.sin(a) * 78} r={22} fill="#fff" stroke={Y} strokeWidth={3} />
      })}
      <circle cx={160} cy={110} r={70} fill="#fff" stroke={Y} strokeWidth={3} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30) * (Math.PI / 180)
        return <path key={i} d={`M160 110 L${160 + Math.cos(a) * 66} ${110 + Math.sin(a) * 66}`} stroke={Y} strokeWidth={2} />
      })}
      <circle cx={160} cy={110} r={16} fill={SOFT} stroke={YD} strokeWidth={3} />
    </Svg>
  ),
  blanket: () => (
    <Svg label="بطانية مربعات">
      <Bg />
      {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 6 }).map((__, c) => {
        const cols = [Y, PK, YL, GR, '#C9B8F0', '#FFD1DF']
        return (
          <g key={r + '-' + c}>
            <rect x={40 + c * 40} y={30 + r * 40} width={38} height={38} fill={cols[(r + c) % 6]} />
            <rect x={50 + c * 40} y={40 + r * 40} width={18} height={18} fill={cols[(r + c + 3) % 6]} />
          </g>
        )
      }))}
      <rect x={36} y={26} width={248} height={168} fill="none" stroke={YD} strokeWidth={6} rx={4} />
    </Svg>
  ),
}

export function Art({ k }: { k: string }) {
  const f = ART[k]
  if (f) return <>{f()}</>
  if (ANIMS[k]) return <HookFrame f={ANIMS[k].frames[ANIMS[k].frames.length - 1]} kind={k} />
  return <Svg><Bg /></Svg>
}

export const hasArt = (k: string) => !!ART[k] || !!ANIMS[k]
