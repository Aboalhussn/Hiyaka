// قاموس الغرز: الاسم العراقي/العربي + الاختصار الأمريكي والبريطاني + رمز المخطط
export type SymbolKey =
  | 'ch' | 'slst' | 'sc' | 'hdc' | 'dc' | 'tr' | 'inc' | 'dec' | 'mr' | 'sp' | 'blo' | 'flo'

export interface Stitch {
  id: string
  name: string          // الاسم اللي تستخدمه
  alt?: string          // أسماء ثانية
  us: string            // الاختصار الأمريكي (أغلب الباترونات)
  usFull: string
  uk?: string           // الاختصار البريطاني
  symbol: SymbolKey
  anim?: string         // مفتاح الرسم المتحرك
  lesson?: string       // رقم الدرس
  what: string          // شرح بسطر
  how: string[]         // الخطوات المختصرة
}

export const STITCHES: Stitch[] = [
  {
    id: 'ch', name: 'سلسلة', alt: 'غرزة سلسلة / جنزير', us: 'ch', usFull: 'chain', uk: 'ch', symbol: 'ch',
    anim: 'ch', lesson: 'chain',
    what: 'أساس كل شغل. حلقات وحدة ورا وحدة مثل الجنزير.',
    how: ['لفّي الخيط على السنارة (لفّة)', 'اسحبيه من الحلقة اللي على السنارة', 'صارت عندج غرزة سلسلة وحدة'],
  },
  {
    id: 'slst', name: 'غرزة منزلقة', alt: 'غرزة مخفية / سحب', us: 'sl st', usFull: 'slip stitch', uk: 'ss', symbol: 'slst',
    anim: 'slst', lesson: 'slipst',
    what: 'أقصر غرزة. نستخدمها حتى نسكّر الدائرة أو نمشي بدون ما نعلّي.',
    how: ['دخّلي السنارة بالغرزة', 'لفّي الخيط', 'اسحبيه من الغرزة ومن الحلقة اللي على السنارة مرة وحدة'],
  },
  {
    id: 'sc', name: 'حشو', alt: 'عامود قصير / عامود بدون لفة', us: 'sc', usFull: 'single crochet', uk: 'dc', symbol: 'sc',
    anim: 'sc', lesson: 'sc',
    what: 'غرزة قصيرة ومتماسكة. أكثر غرزة تنستخدم بالدمى والشنط.',
    how: ['دخّلي السنارة بالغرزة', 'لفّي واسحبي — صار عندج حلقتين', 'لفّي واسحبي من الحلقتين'],
  },
  {
    id: 'hdc', name: 'نصف عامود', alt: 'نص عامود', us: 'hdc', usFull: 'half double crochet', uk: 'htr', symbol: 'hdc',
    anim: 'hdc', lesson: 'hdc',
    what: 'أطول من الحشو وأقصر من العامود. حلوة للفاف والطواقي.',
    how: ['لفّي الخيط على السنارة', 'دخّلي بالغرزة ولفّي واسحبي — 3 حلقات', 'لفّي واسحبي من الـ3 حلقات مرة وحدة'],
  },
  {
    id: 'dc', name: 'عامود بلفة', alt: 'عامود / عمود', us: 'dc', usFull: 'double crochet', uk: 'tr', symbol: 'dc',
    anim: 'dc', lesson: 'dc',
    what: 'غرزة طويلة وتطلع الشغل بسرعة. موجودة بأغلب الورد والمفارش.',
    how: ['لفّة وحدة على السنارة', 'دخّلي بالغرزة ولفّي واسحبي — 3 حلقات', 'لفّي واسحبي من حلقتين', 'لفّي واسحبي من آخر حلقتين'],
  },
  {
    id: 'tr', name: 'عامود بلفتين', alt: 'عامود طويل', us: 'tr', usFull: 'treble crochet', uk: 'dtr', symbol: 'tr',
    anim: 'tr', lesson: 'tr',
    what: 'أطول من عامود بلفة. نستخدمه بالبتلات الطويلة والمفارش.',
    how: ['لفّتين على السنارة', 'دخّلي ولفّي واسحبي — 4 حلقات', 'لفّي واسحبي من حلقتين — 3 مرات'],
  },
  {
    id: 'inc', name: 'زيادة', us: 'inc', usFull: 'increase', uk: 'inc', symbol: 'inc', lesson: 'inc',
    what: 'غرزتين بنفس المكان، حتى يكبر الشغل.',
    how: ['سوّي غرزة', 'سوّي غرزة ثانية بنفس الفتحة'],
  },
  {
    id: 'dec', name: 'تنقيص', alt: 'تقليل', us: 'dec', usFull: 'decrease (sc2tog)', uk: 'dec', symbol: 'dec', lesson: 'dec',
    what: 'نخلي غرزتين يصيرن وحدة، حتى يصغر الشغل.',
    how: ['دخّلي بالغرزة الأولى واسحبي حلقة', 'دخّلي بالثانية واسحبي حلقة — 3 حلقات', 'لفّي واسحبي من الـ3 حلقات'],
  },
  {
    id: 'mr', name: 'الحلقة السحرية', alt: 'الدائرة السحرية', us: 'MR', usFull: 'magic ring', uk: 'MR', symbol: 'mr', lesson: 'magicring',
    what: 'بداية الشغل الدائري بدون فتحة بالنص.',
    how: ['لفّي الخيط على صابعج دائرة', 'سوّي الغرز داخل الدائرة', 'اسحبي الطرف حتى تتسكّر'],
  },
  {
    id: 'sp', name: 'فراغ (فتحة سلسلة)', us: 'ch-sp', usFull: 'chain space', uk: 'ch-sp', symbol: 'sp',
    what: 'الفتحة اللي تكوّنها السلسلة. نشتغل داخلها مو بالغرز.',
    how: ['دخّلي السنارة تحت السلسلة كلها مو بغرزة وحدة'],
  },
  {
    id: 'blo', name: 'الحلقة الخلفية فقط', us: 'BLO', usFull: 'back loop only', uk: 'BLO', symbol: 'blo',
    what: 'تدخلين بالخيط الورّاني بس، يطلع خط بارز حلو.',
    how: ['كل غرزة فوكها خيطين مثل حرف V', 'دخّلي بالخيط البعيد عنج بس'],
  },
  {
    id: 'flo', name: 'الحلقة الأمامية فقط', us: 'FLO', usFull: 'front loop only', uk: 'FLO', symbol: 'flo',
    what: 'تدخلين بالخيط القريب عليج بس.',
    how: ['دخّلي بالخيط القريب عليج بس'],
  },
]

// اختصارات الباترون الشائعة (للمترجم)
export const ABBR: { k: string; ar: string }[] = [
  { k: 'sl st', ar: 'غرزة منزلقة' },
  { k: 'ch-sp', ar: 'فتحة السلسلة' },
  { k: 'sc2tog', ar: 'تنقيص (حشوتين سوا)' },
  { k: 'dc2tog', ar: 'تنقيص (عامودين سوا)' },
  { k: 'hdc', ar: 'نصف عامود' },
  { k: 'inc', ar: 'زيادة (غرزتين بنفس المكان)' },
  { k: 'dec', ar: 'تنقيص' },
  { k: 'ch', ar: 'سلسلة' },
  { k: 'sc', ar: 'حشو' },
  { k: 'dc', ar: 'عامود بلفة' },
  { k: 'tr', ar: 'عامود بلفتين' },
  { k: 'MR', ar: 'الحلقة السحرية' },
  { k: 'BLO', ar: 'الحلقة الخلفية بس' },
  { k: 'FLO', ar: 'الحلقة الأمامية بس' },
  { k: 'st', ar: 'غرزة' },
  { k: 'sts', ar: 'غرز' },
  { k: 'sk', ar: 'فوّتي (اتركي)' },
  { k: 'yo', ar: 'لفّي الخيط' },
  { k: 'rep', ar: 'كرّري' },
  { k: 'rnd', ar: 'الدورة' },
  { k: 'Rnd', ar: 'الدورة' },
  { k: 'Row', ar: 'الصف' },
  { k: 'row', ar: 'الصف' },
  { k: 'join', ar: 'سكّري الدائرة بغرزة منزلقة' },
  { k: 'turn', ar: 'اقلبي الشغل' },
  { k: 'tog', ar: 'سوا' },
  { k: 'next', ar: 'الجاية' },
  { k: 'each', ar: 'كل' },
  { k: 'in', ar: 'بـ' },
  { k: 'times', ar: 'مرات' },
  { k: 'around', ar: 'للآخر الدورة' },
  { k: 'across', ar: 'لآخر الصف' },
  { k: 'same', ar: 'نفس' },
  { k: 'first', ar: 'أول' },
  { k: 'top', ar: 'راس' },
  { k: 'beg', ar: 'البداية' },
  { k: 'FO', ar: 'اقطعي الخيط وسكّري' },
  { k: 'htr', ar: 'نصف عامود (بريطاني)' },
  { k: 'dtr', ar: 'عامود بلفتين (بريطاني)' },
  { k: 'ss', ar: 'منزلقة (بريطاني)' },
  { k: 'cl', ar: 'عنقود' },
  { k: 'picot', ar: 'بيكو' },
  { k: 'FPdc', ar: 'عامود أمامي' },
  { k: 'BPdc', ar: 'عامود خلفي' },
  { k: 'RS', ar: 'الوجه' },
  { k: 'WS', ar: 'الظهر' },
  { k: 'end', ar: 'آخر' },
  { k: 'from hook', ar: 'من السنارة' },
  { k: 'to end', ar: 'للآخر' },
]

/** يحوّل سطر باترون إنكليزي لشرح عربي مفهوم */
export function translatePattern(line: string): { parts: { text: string; ar?: string }[]; notes: string[] } {
  const keys = [...ABBR].sort((a, b) => b.k.length - a.k.length)
  const parts: { text: string; ar?: string }[] = []
  const notes: string[] = []
  let i = 0
  const s = line
  while (i < s.length) {
    let matched = false
    for (const a of keys) {
      const seg = s.slice(i, i + a.k.length)
      const before = i === 0 ? ' ' : s[i - 1]
      const after = s[i + a.k.length] ?? ' '
      const caseOk = ['MR', 'BLO', 'FLO', 'FO', 'FPdc', 'BPdc', 'RS', 'WS'].includes(a.k) ? seg === a.k : seg.toLowerCase() === a.k.toLowerCase()
      if (caseOk && !/[a-zA-Z]/.test(before) && !/[a-zA-Z]/.test(after)) {
        parts.push({ text: seg, ar: a.ar })
        i += a.k.length
        matched = true
        break
      }
    }
    if (!matched) {
      const last = parts[parts.length - 1]
      if (last && !last.ar) last.text += s[i]
      else parts.push({ text: s[i] })
      i++
    }
  }
  if (/\b(htr|dtr|ss)\b/.test(s)) notes.push('هذا باترون بريطاني! dc عندهم = حشو، و tr = عامود بلفة.')
  if (/\*/.test(s)) notes.push('النجمة * : الشي اللي بين النجمتين تكرّريه.')
  if (/\(\d+\)\s*$/.test(s.trim())) notes.push('الرقم بين قوسين بالآخر = عدد الغرز اللي لازم يطلع عندج بنهاية هذا الصف.')
  if (/\[|\]/.test(s)) notes.push('الأقواس [ ] : مجموعة غرز تنعاد بالعدد اللي بعدها.')
  if (/\(.*[a-z].*\)\s*in/i.test(s)) notes.push('الغرز اللي بين قوسين ( ) كلها تنشغل بنفس المكان.')
  const m = s.match(/(\d+)\s*(sc|hdc|dc|tr)\s+in\s+(?:the\s+)?(?:same|next|each)/i)
  if (m) notes.push(`«${m[0]}» يعني ${m[1]} غرز بنفس الفتحة.`)
  const t = s.match(/(?:x\s*|×\s*)(\d+)|(\d+)\s*times/i)
  if (t) notes.push(`كرّري ${t[1] ?? t[2]} مرات.`)
  return { parts, notes }
}
