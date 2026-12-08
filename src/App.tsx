import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LESSONS, STAGES, lessonById, type Lesson, type StageId } from './data/lessons'
import { STITCHES, translatePattern, type Stitch } from './data/stitches'
import { Art, StitchAnim, Sym, ANIMS } from './components/Art'
import { ChartView, ChartLegend } from './components/Charts'
import { usePersisted, type Counter } from './lib/store'
import { play, stop, openVoiceInstall } from './lib/speak'
import { speechFor } from './data/lessons'
import { App as CapApp } from '@capacitor/app'
import './App.css'

type Tab = 'plan' | 'dict' | 'counter' | 'materials'

// ───────── أيقونات ─────────
const I = {
  plan: <path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14" />,
  dict: <path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11" />,
  counter: <path d="M12 4v16M4 12h16M6 6h12v12H6z" />,
  materials: <path d="M6 8h12l-1 12H7zM9 8a3 3 0 016 0" />,
  back: <path d="M9 6l6 6-6 6" />,
  sound: <path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" />,
  zoom: <path d="M11 4a7 7 0 110 14 7 7 0 010-14zM20 20l-4-4M11 8v6M8 11h6" />,
  check: <path d="M5 12l5 5 9-10" />,
  play: <path d="M8 5l11 7-11 7z" />,
  pause: <path d="M7 5h3v14H7zM14 5h3v14h-3z" />,
  text: <path d="M4 18L9 6l5 12M6 14h6M15 18l3-8 3 8M16 16h4" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  trash: <path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  video: <path d="M3 7a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2zM17 10l4-2v8l-4-2M9 9l4 3-4 3z" />,
}
const Icon = ({ d, size = 26 }: { d: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {d}
  </svg>
)

// ───────── زر الرجوع: كل نافذة مفتوحة تسجّل نفسها ─────────
const backStack: (() => void)[] = []
function useBack(active: boolean, fn: () => void) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    if (!active) return
    const h = () => ref.current()
    backStack.push(h)
    return () => { const i = backStack.lastIndexOf(h); if (i >= 0) backStack.splice(i, 1) }
  }, [active])
}

const openVideo = (id: string) => window.open(`https://www.youtube.com/watch?v=${id}`, '_blank')

function VideoCard({ v }: { v: { id: string; title: string } }) {
  return (
    <button className="video-card" onClick={() => openVideo(v.id)}>
      <span className="video-thumb">
        <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
        <span className="play-badge"><Icon d={I.play} size={22} /></span>
      </span>
      <span className="video-text"><b>شوفي الفيديو</b><span className="muted">{v.title}</span></span>
    </button>
  )
}

// ───────── تكبير الصورة باللمس ─────────
function ZoomViewer({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const [s, setS] = useState(1)
  const [p, setP] = useState({ x: 0, y: 0 })
  const g = useRef<{ d0: number; s0: number; x0: number; y0: number; px: number; py: number } | null>(null)
  useBack(true, onClose)
  const dist = (t: React.TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)
  return (
    <div className="zoom" role="dialog" aria-label="تكبير الصورة">
      <div
        className="zoom-stage"
        onTouchStart={(e) => {
          if (e.touches.length === 2) g.current = { d0: dist(e.touches), s0: s, x0: 0, y0: 0, px: p.x, py: p.y }
          else g.current = { d0: 0, s0: s, x0: e.touches[0].clientX, y0: e.touches[0].clientY, px: p.x, py: p.y }
        }}
        onTouchMove={(e) => {
          const c = g.current
          if (!c) return
          if (e.touches.length === 2 && c.d0) setS(Math.min(5, Math.max(1, (c.s0 * dist(e.touches)) / c.d0)))
          else if (e.touches.length === 1 && s > 1) setP({ x: c.px + e.touches[0].clientX - c.x0, y: c.py + e.touches[0].clientY - c.y0 })
        }}
        onTouchEnd={() => (g.current = null)}
        onDoubleClick={() => { setS(s > 1 ? 1 : 2.5); setP({ x: 0, y: 0 }) }}
      >
        <div style={{ transform: `translate(${p.x}px, ${p.y}px) scale(${s})` }} className="zoom-inner">{children}</div>
      </div>
      <div className="zoom-bar">
        <button className="round-btn" aria-label="صغّري" onClick={() => { const n = Math.max(1, s - 0.5); setS(n); if (n === 1) setP({ x: 0, y: 0 }) }}><Icon d={I.minus} /></button>
        <button className="btn primary" onClick={onClose}>رجوع</button>
        <button className="round-btn" aria-label="كبّري" onClick={() => setS(Math.min(5, s + 0.5))}><Icon d={I.plus} /></button>
      </div>
      <p className="zoom-hint">كبّري بإصبعين، أو اضغطي مرتين</p>
    </div>
  )
}

// ───────── زر الصوت ─────────
function SpeakBtn({ k, text, onNoVoice, auto = false, big = false }: { k: string; text: string; onNoVoice: () => void; auto?: boolean; big?: boolean }) {
  const [on, setOn] = useState(false)
  const start = async () => {
    setOn(true)
    const r = await play(k, text, () => setOn(false))
    setOn(false)
    if (r === 'novoice') onNoVoice()
  }
  useEffect(() => {
    if (!auto) return
    const t = setTimeout(start, 350)
    return () => { clearTimeout(t); stop() }
  }, [k, auto]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <button className={'speak ' + (on ? 'on ' : '') + (big ? 'big' : '')} onClick={() => (on ? stop() : start())}>
      <span className={'eq ' + (on ? 'go' : '')}><i /><i /><i /></span>
      {on ? 'أوقفي الصوت' : 'اسمعي الشرح'}
    </button>
  )
}

// ───────── شاشة الدرس ─────────
function LessonView({ lesson, startStep, done, onDone, onClose, onStep, toast, onCounter, autoVoice, setAutoVoice }: {
  lesson: Lesson; startStep: number; done: boolean
  onDone: () => void; onClose: () => void; onStep: (i: number) => void; toast: (m: string) => void; onCounter: () => void
  autoVoice: boolean; setAutoVoice: (v: boolean) => void
}) {
  const [i, setI] = useState(Math.min(startStep, lesson.steps.length - 1))
  const [zoom, setZoom] = useState(false)
  const [picked, setPicked] = useState<number | null>(null)
  const [finished, setFinished] = useState(false)
  const [showText, setShowText] = useState(false)
  const step = lesson.steps[i]
  const last = i === lesson.steps.length - 1
  useEffect(() => { onStep(i); setPicked(null); setShowText(false); stop() }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { stop() }, [])
  const noVoice = () => toast('الصوت العربي غير مثبّت في الهاتف. ثبّتيه من الإعدادات.')
  useBack(!zoom, onClose)

  if (finished) {
    return (
      <div className="screen lesson">
        <div className="done-screen">
          <div className="done-head">
            <div className="done-badge"><Icon d={I.check} size={56} /></div>
            <h2>أحسنتِ! 💜</h2>
            <p>أنهيتِ درس «{lesson.title}»</p>
          </div>
          <div className="done-actions">
            {lesson.video && <VideoCard v={lesson.video} />}
            {lesson.counter && <button className="btn soft big" onClick={onCounter}>افتحي العداد لهذا المشروع</button>}
            <button className="btn primary big" onClick={onClose}>العودة إلى المخطط</button>
          </div>
        </div>
      </div>
    )
  }

  const visual = step.chart ? <ChartView k={step.chart} /> : step.anim ? <StitchAnim id={step.anim} key={step.anim + i} /> : <Art k={step.art ?? lesson.art} />

  return (
    <div className="screen lesson lesson-grid">
      <header className="lesson-top">
        <button className="round-btn" aria-label="رجوع" onClick={onClose}><Icon d={I.back} /></button>
        <div className="lesson-title">
          <h1>{lesson.title}</h1>
          <span>خطوة {i + 1} من {lesson.steps.length}</span>
        </div>
        {lesson.video && (
          <button className="round-btn video-btn" aria-label="فيديو الدرس" onClick={() => openVideo(lesson.video!.id)}><Icon d={I.video} /></button>
        )}
      </header>
      <div className="progress"><div style={{ width: `${((i + 1) / lesson.steps.length) * 100}%` }} /></div>

      <div className="lesson-body">
        <div className="lesson-visual">
          <div className={'art-box ' + (step.chart ? 'chart' : '')} role="button" aria-label="كبّري الصورة" onClick={() => setZoom(true)}>
            {visual}
          </div>
          {step.chart && <ChartLegend k={step.chart} />}
        </div>

        <div className="lesson-text">
        {i === 0 && lesson.materials && (
          <div className="card materials-mini">
            <b>تحتاجين:</b>
            <ul>{lesson.materials.map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
        )}
        <SpeakBtn k={`${lesson.id}:${i}`} text={speechFor(step)} onNoVoice={noVoice} auto={autoVoice} big />

        <p className="step-text">{step.t}</p>
        {step.quiz && (
          <div className="quiz">
            <p className="quiz-q">{step.quiz.q}</p>
            {step.quiz.options.map((o, k) => {
              const state = picked === null ? '' : k === step.quiz!.answer ? 'right' : k === picked ? 'wrong' : ''
              return (
                <button key={k} className={'quiz-opt ' + state} disabled={picked !== null} onClick={() => setPicked(k)} dir="auto">{o}</button>
              )
            })}
            {picked !== null && (
              <p className={'quiz-why ' + (picked === step.quiz.answer ? 'ok' : 'no')}>
                {picked === step.quiz.answer ? 'صحيح! ' : 'لا بأس، الجواب الصحيح: '}{step.quiz.why}
              </p>
            )}
          </div>
        )}
        {step.tip && <div className="tip"><b>نصيحة:</b> {step.tip}</div>}
        {step.pattern && (
          <div className="written">
            <button className="link-btn" onClick={() => setShowText(!showText)}>{showText ? 'إخفاء الباترون المكتوب' : 'إظهار الباترون المكتوب (بالإنجليزية)'}</button>
            {showText && <pre className="pattern" dir="ltr">{step.pattern}</pre>}
          </div>
        )}
        {i === 0 && lesson.video && <VideoCard v={lesson.video} />}
        <label className="auto-voice">
          <input type="checkbox" checked={autoVoice} onChange={(e) => setAutoVoice(e.target.checked)} />
          <span className="switch" /> قراءة الشرح تلقائياً في كل خطوة
        </label>
        </div>
      </div>

      <footer className="lesson-nav">
        <button className="btn soft" disabled={i === 0} onClick={() => setI(i - 1)}>السابق</button>
        {last ? (
          <button className="btn primary grow" onClick={() => { stop(); onDone(); setFinished(true) }}>{done ? 'تم ✓' : 'أنهيت الدرس 🎉'}</button>
        ) : (
          <button className="btn primary grow" disabled={!!step.quiz && picked === null} onClick={() => setI(i + 1)}>
            {step.quiz && picked === null ? 'أجيبي أولاً' : 'التالي'}
          </button>
        )}
      </footer>

      {zoom && (
        <ZoomViewer onClose={() => setZoom(false)}>
          {visual}
        </ZoomViewer>
      )}
    </div>
  )
}

// ───────── المخطط ─────────
function Plan({ done, last, open, bigText, setBigText }: {
  done: string[]; last: { id: string; step: number } | null; open: (id: string, step?: number) => void
  bigText: number; setBigText: (n: number) => void
}) {
  const [stage, setStage] = useState<StageId | 'all'>('all')
  const total = LESSONS.length
  const pct = Math.round((done.length / total) * 100)
  const lastLesson = last ? lessonById(last.id) : null
  const nextLesson = LESSONS.find((l) => !done.includes(l.id))
  return (
    <div className="screen">
      <header className="hero">
        <div className="hero-row">
          <div>
            <h1>حياكة</h1>
            <p>تعلّمي الكروشيه خطوة بخطوة</p>
          </div>
          <button className="round-btn light" aria-label="حجم الخط" onClick={() => setBigText((bigText + 1) % 3)}>
            <Icon d={I.text} />
          </button>
        </div>
        <div className="hero-progress">
          <div className="ring" style={{ ['--p' as string]: pct }}><span>{pct}%</span></div>
          <div>
            <b>أنهيتِ {done.length} من {total} درس</b>
            <span>{pct === 0 ? 'هيا نبدأ من الدرس الأول 🧶' : pct === 100 ? 'أنهيتِ كل الدروس! أصبحتِ محترفة 💜' : 'أكملي، أنتِ تتقدمين بشكل رائع!'}</span>
          </div>
        </div>
      </header>

      <div className="content plan">
        {(lastLesson || nextLesson) && (
          <button className="card continue" onClick={() => (lastLesson && !done.includes(lastLesson.id) ? open(lastLesson.id, last!.step) : nextLesson && open(nextLesson.id))}>
            <div className="mini-art"><Art k={(lastLesson && !done.includes(lastLesson.id) ? lastLesson : nextLesson!).art} /></div>
            <div>
              <span className="muted">{lastLesson && !done.includes(lastLesson.id) ? 'أكملي من حيث توقفتِ' : 'الدرس التالي'}</span>
              <b>{(lastLesson && !done.includes(lastLesson.id) ? lastLesson : nextLesson!).title}</b>
            </div>
            <span className="go"><Icon d={I.play} size={22} /></span>
          </button>
        )}

        <div className="chips" role="tablist">
          <button className={'chip ' + (stage === 'all' ? 'on' : '')} onClick={() => setStage('all')}>الكل</button>
          {STAGES.map((s) => (
            <button key={s.id} className={'chip ' + (stage === s.id ? 'on' : '')} onClick={() => setStage(s.id)}>{s.title}</button>
          ))}
        </div>

        {STAGES.filter((s) => stage === 'all' || stage === s.id).map((s, si) => {
          const ls = LESSONS.filter((l) => l.stage === s.id)
          const d = ls.filter((l) => done.includes(l.id)).length
          return (
            <section key={s.id} className="stage">
              <div className="stage-head">
                <span className="stage-num">{si + 1}</span>
                <div>
                  <h2>{s.title}</h2>
                  <span className="muted">{s.sub} · {d}/{ls.length}</span>
                </div>
              </div>
              <div className="path">
                {ls.map((l, k) => {
                  const isDone = done.includes(l.id)
                  return (
                    <button key={l.id} className={'lesson-card ' + (isDone ? 'done' : '')} onClick={() => open(l.id)}>
                      <span className="dot">{isDone ? <Icon d={I.check} size={20} /> : k + 1}</span>
                      <div className="lc-art"><Art k={l.art} /></div>
                      <div className="lc-text">
                        <b>{l.title}</b>
                        <span className="muted">{l.sub} · {l.mins} دقايق</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

// ───────── القاموس ─────────
function Dict({ openLesson, toast }: { openLesson: (id: string) => void; toast: (m: string) => void }) {
  const [sel, setSel] = useState<Stitch | null>(null)
  useBack(!!sel, () => setSel(null))
  const [line, setLine] = useState('*sc 2, inc* rep 6 times (24)')
  const tr = useMemo(() => translatePattern(line), [line])
  if (sel) {
    return (
      <div className="screen">
        <header className="lesson-top">
          <button className="round-btn" aria-label="رجوع" onClick={() => setSel(null)}><Icon d={I.back} /></button>
          <div className="lesson-title"><h1>{sel.name}</h1><span dir="ltr">{sel.us} · {sel.usFull}</span></div>
        </header>
        <div className="content stitch-detail">
          <div className="detail-visual">
            <div className="art-box">{sel.anim && ANIMS[sel.anim] ? <StitchAnim id={sel.anim} /> : <Art k={sel.id === 'mr' ? 'magicring' : sel.id} />}</div>
          </div>
          <div className="detail-text">
          <SpeakBtn k={`st:${sel.id}`} text={`${sel.name}. ${sel.what} ${sel.how.join('، ')}`} onNoVoice={() => toast('الصوت العربي غير مثبّت في الهاتف.')} big />
          <p className="step-text">{sel.what}</p>
          {sel.alt && <p className="muted">تُسمّى أيضاً: {sel.alt}</p>}
          <div className="card names">
            <div><span className="muted">أمريكي</span><b dir="ltr">{sel.us}</b></div>
            <div><span className="muted">بريطاني</span><b dir="ltr">{sel.uk ?? '—'}</b></div>
            <div><span className="muted">الرمز</span><svg viewBox="-30 -30 60 60" width={52} height={52}><Sym k={sel.symbol} x={0} y={0} s={1} c="#6A4BB3" /></svg></div>
          </div>
          <ol className="how">{sel.how.map((h) => <li key={h}>{h}</li>)}</ol>
          {sel.lesson && lessonById(sel.lesson)?.video && <VideoCard v={lessonById(sel.lesson)!.video!} />}
          {sel.lesson && <button className="btn primary big" onClick={() => openLesson(sel.lesson!)}>افتحي الدرس كاملاً</button>}
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="screen">
      <header className="hero small"><h1>القاموس</h1><p>كل غرزة: اسمها ورمزها واختصارها</p></header>
      <div className="content dict">
        <div className="card translator">
          <b>ترجمة سطر من الباترون</b>
          <span className="muted">اكتبي أو الصقي سطراً من أي باترون إنجليزي</span>
          <textarea dir="ltr" value={line} onChange={(e) => setLine(e.target.value)} rows={2} />
          <p className="tr-out">
            {tr.parts.map((p, k) => p.ar ? <span key={k} className="tr-chip"><span dir="ltr">{p.text}</span><small>{p.ar}</small></span> : <span key={k} dir="ltr" className="tr-raw">{p.text}</span>)}
          </p>
          {tr.notes.length > 0 && <ul className="tr-notes">{tr.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
        </div>
        <div className="dict-list">
          {STITCHES.map((s) => (
            <button key={s.id} className="dict-row" onClick={() => setSel(s)}>
              <svg viewBox="-30 -30 60 60" width={46} height={46} className="dict-sym"><Sym k={s.symbol} x={0} y={0} s={0.9} c="#6A4BB3" /></svg>
              <div><b>{s.name}</b><span className="muted">{s.what}</span></div>
              <span className="abbr" dir="ltr">{s.us}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ───────── العداد ─────────
function Counters({ counters, setCounters, activeId, setActiveId, ask }: {
  counters: Counter[]; setCounters: (f: (c: Counter[]) => Counter[]) => void
  activeId: string | null; setActiveId: (id: string | null) => void; ask: (q: string, yes: () => void) => void
}) {
  const [name, setName] = useState('')
  const active = counters.find((c) => c.id === activeId) ?? counters[0]
  const upd = (patch: Partial<Counter>) => active && setCounters((cs) => cs.map((c) => (c.id === active.id ? { ...c, ...patch, updated: Date.now() } : c)))
  const buzz = () => { try { navigator.vibrate?.(15) } catch { /* */ } }
  return (
    <div className="screen">
      <header className="hero small"><h1>العداد</h1><p>اضغطي بعد كل صف حتى لا تضيعي</p></header>
      <div className={'content counters ' + (active ? 'has-active' : '')}>
        {counters.length > 0 && (
          <div className="chips">
            {counters.map((c) => (
              <button key={c.id} className={'chip ' + (active?.id === c.id ? 'on' : '')} onClick={() => setActiveId(c.id)}>{c.name}</button>
            ))}
          </div>
        )}
        {active ? (
          <>
            <div className="card big-counter">
              <span className="muted">الصف</span>
              <div className="count-num">{active.rows}</div>
              <div className="count-btns">
                <button className="round-btn xl soft" aria-label="إنقاص صف" onClick={() => upd({ rows: Math.max(0, active.rows - 1) })}><Icon d={I.minus} size={34} /></button>
                <button className="round-btn xxl primary" aria-label="زيادة صف" onClick={() => { buzz(); upd({ rows: active.rows + 1, sts: 0 }) }}><Icon d={I.plus} size={48} /></button>
              </div>
            </div>
            <div className="card small-counter">
              <div><span className="muted">الغرز في هذا الصف</span><b className="sts">{active.sts}</b></div>
              <div className="count-btns">
                <button className="round-btn soft" aria-label="إنقاص غرزة" onClick={() => upd({ sts: Math.max(0, active.sts - 1) })}><Icon d={I.minus} /></button>
                <button className="round-btn primary" aria-label="زيادة غرزة" onClick={() => { buzz(); upd({ sts: active.sts + 1 }) }}><Icon d={I.plus} /></button>
              </div>
            </div>
            <div className="row-actions">
              <button className="btn soft" onClick={() => ask(`هل تريدين تصفير عداد «${active.name}»؟`, () => upd({ rows: 0, sts: 0 }))}>تصفير</button>
              <button className="btn danger" onClick={() => ask(`هل تريدين حذف عداد «${active.name}»؟`, () => { setCounters((cs) => cs.filter((c) => c.id !== active.id)); setActiveId(null) })}><Icon d={I.trash} size={20} /> حذف</button>
            </div>
          </>
        ) : (
          <div className="empty"><Art k="tools-yarn" /><p>لا يوجد عداد بعد. اكتبي اسم المشروع وأنشئي عداداً.</p></div>
        )}
        <div className="card add-counter">
          <b>عداد جديد</b>
          <div className="add-row">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً: لفاف بنفسجي" />
            <button className="btn primary" disabled={!name.trim()} onClick={() => {
              const c: Counter = { id: String(Date.now()), name: name.trim(), rows: 0, sts: 0, updated: Date.now() }
              setCounters((cs) => [...cs, c]); setActiveId(c.id); setName('')
            }}>إضافة</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ───────── المواد ─────────
function Materials({ have, setHave, open }: { have: Record<string, number[]>; setHave: (f: (h: Record<string, number[]>) => Record<string, number[]>) => void; open: (id: string) => void }) {
  const projects = LESSONS.filter((l) => l.materials)
  return (
    <div className="screen">
      <header className="hero small"><h1>المواد</h1><p>ضعي علامة على ما لديكِ قبل أن تبدئي</p></header>
      <div className="content mats">
        {projects.map((p) => {
          const h = have[p.id] ?? []
          const all = h.length === p.materials!.length
          return (
            <div key={p.id} className="card mat-card">
              <div className="mat-head">
                <div className="mini-art"><Art k={p.art} /></div>
                <div><b>{p.title}</b><span className={'pill ' + (all ? 'ok' : 'warn')}>{all ? 'كل شيء جاهز' : `${h.length}/${p.materials!.length}`}</span></div>
              </div>
              {p.materials!.map((m, k) => {
                const on = h.includes(k)
                return (
                  <label key={m} className={'check-row ' + (on ? 'on' : '')}>
                    <input type="checkbox" checked={on} onChange={() => setHave((x) => ({ ...x, [p.id]: on ? h.filter((v) => v !== k) : [...h, k] }))} />
                    <span className="box">{on && <Icon d={I.check} size={18} />}</span>
                    {m}
                  </label>
                )
              })}
              <button className="btn soft" onClick={() => open(p.id)}>افتحي الدرس</button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ───────── التطبيق ─────────
export default function App() {
  const [tab, setTab] = usePersisted<Tab>('tab', 'plan')
  const [done, setDone] = usePersisted<string[]>('done', [])
  const [last, setLast] = usePersisted<{ id: string; step: number } | null>('last', null)
  const [counters, setCounters] = usePersisted<Counter[]>('counters', [])
  const [activeCounter, setActiveCounter] = usePersisted<string | null>('activeCounter', null)
  const [have, setHave] = usePersisted<Record<string, number[]>>('have', {})
  const [bigText, setBigText] = usePersisted<number>('textSize', 1)
  const [autoVoice, setAutoVoice] = usePersisted<boolean>('autoVoice', true)
  const [lesson, setLesson] = useState<{ id: string; step: number } | null>(null)
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<{ q: string; yes: () => void } | null>(null)

  useEffect(() => {
    document.documentElement.style.setProperty('--fs', ['18px', '20px', '23px'][bigText] ?? '20px')
  }, [bigText])

  // زر الرجوع بالأندرويد
  const backRef = useRef<() => void>(() => {})
  backRef.current = () => {
    if (confirm) setConfirm(null)
    else if (backStack.length) backStack[backStack.length - 1]()
    else if (lesson) setLesson(null)
    else if (tab !== 'plan') setTab('plan')
    else CapApp.exitApp()
  }
  useEffect(() => {
    const p = CapApp.addListener('backButton', () => backRef.current())
    return () => { p.then((h) => h.remove()) }
  }, [])

  const toast = (m: string) => { setToastMsg(m); setTimeout(() => setToastMsg(null), 3500) }
  const open = (id: string, step = 0) => setLesson({ id, step })
  const L = lesson ? lessonById(lesson.id) : null

  const openCounterFor = (l: Lesson) => {
    let c = counters.find((x) => x.name === l.title)
    if (!c) {
      c = { id: String(Date.now()), name: l.title, rows: 0, sts: 0, updated: Date.now() }
      setCounters((cs) => [...cs, c!])
    }
    setActiveCounter(c.id); setLesson(null); setTab('counter')
  }

  return (
    <div className={'app ' + (L ? 'in-lesson' : 'with-tabs')}>
      {L ? (
        <LessonView
          key={L.id}
          lesson={L}
          startStep={lesson!.step}
          done={done.includes(L.id)}
          onStep={(s) => setLast({ id: L.id, step: s })}
          onDone={() => setDone((d) => (d.includes(L.id) ? d : [...d, L.id]))}
          onClose={() => setLesson(null)}
          toast={toast}
          onCounter={() => openCounterFor(L)}
          autoVoice={autoVoice}
          setAutoVoice={setAutoVoice}
        />
      ) : (
        <>
          {tab === 'plan' && <Plan done={done} last={last} open={open} bigText={bigText} setBigText={setBigText} />}
          {tab === 'dict' && <Dict openLesson={(id) => open(id)} toast={toast} />}
          {tab === 'counter' && <Counters counters={counters} setCounters={setCounters} activeId={activeCounter} setActiveId={setActiveCounter} ask={(q, yes) => setConfirm({ q, yes })} />}
          {tab === 'materials' && <Materials have={have} setHave={setHave} open={open} />}
          <nav className="tabbar">
            {([['plan', 'المخطط'], ['dict', 'القاموس'], ['counter', 'العداد'], ['materials', 'المواد']] as [Tab, string][]).map(([k, n]) => (
              <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)} aria-current={tab === k}>
                <span className="ti"><Icon d={I[k]} /></span>
                <span>{n}</span>
              </button>
            ))}
          </nav>
        </>
      )}
      {toastMsg && (
        <div className="toast" role="status">
          {toastMsg}
          {toastMsg.includes('الصوت') && <button onClick={openVoiceInstall}>تثبيت</button>}
        </div>
      )}
      {confirm && (
        <div className="sheet-bg" onClick={() => setConfirm(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <p>{confirm.q}</p>
            <div className="row-actions">
              <button className="btn soft" onClick={() => setConfirm(null)}>لا</button>
              <button className="btn primary" onClick={() => { confirm.yes(); setConfirm(null) }}>نعم</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
