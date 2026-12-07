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
    what: 'أساس كل عمل. حلقات متتالية مثل السلسلة المعدنية.',
    how: ['لفّي الخيط على الإبرة (لفّة)', 'اسحبيه من الحلقة التي على الإبرة', 'أصبحت لديكِ غرزة سلسلة واحدة'],
  },
  {
    id: 'slst', name: 'غرزة منزلقة', alt: 'غرزة مخفية / سحب', us: 'sl st', usFull: 'slip stitch', uk: 'ss', symbol: 'slst',
    anim: 'slst', lesson: 'slipst',
    what: 'أقصر غرزة. نستعملها لإغلاق الدائرة أو للانتقال دون أن يرتفع العمل.',
    how: ['أدخلي الإبرة في الغرزة', 'لفّي الخيط', 'اسحبيه من الغرزة ومن الحلقة التي على الإبرة معاً'],
  },
  {
    id: 'sc', name: 'غرزة الحشو', alt: 'عمود قصير / عمود بدون لفة', us: 'sc', usFull: 'single crochet', uk: 'dc', symbol: 'sc',
    anim: 'sc', lesson: 'sc',
    what: 'غرزة قصيرة ومتماسكة، وهي الأكثر استعمالاً في الدمى والشنط.',
    how: ['أدخلي الإبرة في الغرزة', 'لفّي واسحبي — أصبح على الإبرة حلقتان', 'لفّي واسحبي من الحلقتين'],
  },
  {
    id: 'hdc', name: 'نصف عمود', alt: 'نصف عامود', us: 'hdc', usFull: 'half double crochet', uk: 'htr', symbol: 'hdc',
    anim: 'hdc', lesson: 'hdc',
    what: 'أطول من الحشو وأقصر من العمود. مناسبة للفاف والطواقي.',
    how: ['لفّي الخيط على الإبرة', 'أدخلي في الغرزة ولفّي واسحبي — 3 حلقات', 'لفّي واسحبي من الحلقات الثلاث معاً'],
  },
  {
    id: 'dc', name: 'عمود بلفة', alt: 'عمود / عامود بلفة', us: 'dc', usFull: 'double crochet', uk: 'tr', symbol: 'dc',
    anim: 'dc', lesson: 'dc',
    what: 'غرزة طويلة تُنجز العمل بسرعة، وتوجد في أغلب الورود والمفارش.',
    how: ['لفّة واحدة على الإبرة', 'أدخلي في الغرزة ولفّي واسحبي — 3 حلقات', 'لفّي واسحبي من حلقتين', 'لفّي واسحبي من آخر حلقتين'],
  },
  {
    id: 'tr', name: 'عمود بلفتين', alt: 'عمود طويل', us: 'tr', usFull: 'treble crochet', uk: 'dtr', symbol: 'tr',
    anim: 'tr', lesson: 'tr',
    what: 'أطول من العمود بلفة. نستعمله في البتلات الطويلة والمفارش.',
    how: ['لفّتان على الإبرة', 'أدخلي ولفّي واسحبي — 4 حلقات', 'لفّي واسحبي من حلقتين — 3 مرات'],
  },
  {
    id: 'inc', name: 'زيادة', us: 'inc', usFull: 'increase', uk: 'inc', symbol: 'inc', lesson: 'inc',
    what: 'غرزتان في المكان نفسه، لكي يكبر العمل.',
    how: ['اصنعي غرزة', 'اصنعي غرزة ثانية في الفتحة نفسها'],
  },
  {
    id: 'dec', name: 'نقصان', alt: 'تقليل', us: 'dec', usFull: 'decrease (sc2tog)', uk: 'dec', symbol: 'dec', lesson: 'dec',
    what: 'نجعل غرزتين غرزة واحدة، لكي يصغر العمل.',
    how: ['أدخلي في الغرزة الأولى واسحبي حلقة', 'أدخلي في الثانية واسحبي حلقة — 3 حلقات', 'لفّي واسحبي من الحلقات الثلاث'],
  },
  {
    id: 'mr', name: 'الحلقة السحرية', alt: 'الدائرة السحرية', us: 'MR', usFull: 'magic ring', uk: 'MR', symbol: 'mr', lesson: 'magicring',
    what: 'بداية العمل الدائري دون فتحة في الوسط.',
    how: ['لفّي الخيط على إصبعك دائرة', 'اصنعي الغرز داخل الدائرة', 'اسحبي الطرف حتى تنغلق'],
  },
  {
    id: 'sp', name: 'فراغ (فتحة سلسلة)', us: 'ch-sp', usFull: 'chain space', uk: 'ch-sp', symbol: 'sp',
    what: 'الفتحة التي تكوّنها السلسلة. نعمل داخلها وليس في الغرز.',
    how: ['أدخلي الإبرة تحت السلسلة كلها وليس في غرزة واحدة'],
  },
  {
    id: 'blo', name: 'الحلقة الخلفية فقط', us: 'BLO', usFull: 'back loop only', uk: 'BLO', symbol: 'blo',
    what: 'تدخلين في الخيط الخلفي فقط، فيظهر خط بارز جميل.',
    how: ['فوق كل غرزة خيطان يشبهان حرف V', 'أدخلي في الخيط البعيد عنكِ فقط'],
  },
  {
    id: 'flo', name: 'الحلقة الأمامية فقط', us: 'FLO', usFull: 'front loop only', uk: 'FLO', symbol: 'flo',
    what: 'تدخلين في الخيط القريب منكِ فقط.',
    how: ['أدخلي في الخيط القريب منكِ فقط'],
  },
]

// اختصارات الباترون الشائعة (للمترجم)
export const ABBR: { k: string; ar: string }[] = [
  { k: 'sl st', ar: 'غرزة منزلقة' },
  { k: 'ch-sp', ar: 'فتحة السلسلة' },
  { k: 'sc2tog', ar: 'نقصان (غرزتا حشو معاً)' },
  { k: 'dc2tog', ar: 'نقصان (عمودان معاً)' },
  { k: 'hdc', ar: 'نصف عمود' },
  { k: 'inc', ar: 'زيادة (غرزتان في المكان نفسه)' },
  { k: 'dec', ar: 'نقصان' },
  { k: 'ch', ar: 'سلسلة' },
  { k: 'sc', ar: 'حشو' },
  { k: 'dc', ar: 'عمود بلفة' },
  { k: 'tr', ar: 'عمود بلفتين' },
  { k: 'MR', ar: 'الحلقة السحرية' },
  { k: 'BLO', ar: 'الحلقة الخلفية فقط' },
  { k: 'FLO', ar: 'الحلقة الأمامية فقط' },
  { k: 'st', ar: 'غرزة' },
  { k: 'sts', ar: 'غرز' },
  { k: 'sk', ar: 'تجاوزي' },
  { k: 'yo', ar: 'لفّي الخيط' },
  { k: 'rep', ar: 'كرّري' },
  { k: 'rnd', ar: 'الدورة' },
  { k: 'Rnd', ar: 'الدورة' },
  { k: 'Row', ar: 'الصف' },
  { k: 'row', ar: 'الصف' },
  { k: 'join', ar: 'أغلقي الدائرة بغرزة منزلقة' },
  { k: 'turn', ar: 'اقلبي العمل' },
  { k: 'tog', ar: 'معاً' },
  { k: 'next', ar: 'التالية' },
  { k: 'each', ar: 'كل' },
  { k: 'in', ar: 'في' },
  { k: 'times', ar: 'مرات' },
  { k: 'around', ar: 'حتى آخر الدورة' },
  { k: 'across', ar: 'حتى آخر الصف' },
  { k: 'same', ar: 'نفسها' },
  { k: 'first', ar: 'أول' },
  { k: 'top', ar: 'رأس' },
  { k: 'beg', ar: 'البداية' },
  { k: 'FO', ar: 'اقطعي الخيط وأنهي العمل' },
  { k: 'htr', ar: 'نصف عمود (بريطاني)' },
  { k: 'dtr', ar: 'عمود بلفتين (بريطاني)' },
  { k: 'ss', ar: 'منزلقة (بريطاني)' },
  { k: 'cl', ar: 'عنقود' },
  { k: 'picot', ar: 'بيكو' },
  { k: 'FPdc', ar: 'عمود أمامي' },
  { k: 'BPdc', ar: 'عمود خلفي' },
  { k: 'RS', ar: 'الوجه' },
  { k: 'WS', ar: 'الظهر' },
  { k: 'end', ar: 'آخر' },
  { k: 'from hook', ar: 'من الإبرة' },
  { k: 'to end', ar: 'حتى النهاية' },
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
  if (/\b(htr|dtr|ss)\b/.test(s)) notes.push('هذا باترون بريطاني! dc عندهم = حشو، و tr = عمود بلفة.')
  if (/\*/.test(s)) notes.push('النجمة * : ما بين النجمتين يتكرر.')
  if (/\(\d+\)\s*$/.test(s.trim())) notes.push('الرقم بين قوسين في النهاية = عدد الغرز في نهاية هذا الصف.')
  if (/\[|\]/.test(s)) notes.push('الأقواس [ ] : مجموعة غرز تُعاد بالعدد المكتوب بعدها.')
  if (/\(.*[a-z].*\)\s*in/i.test(s)) notes.push('الغرز بين القوسين ( ) كلها تُعمل في المكان نفسه.')
  const m = s.match(/(\d+)\s*(sc|hdc|dc|tr)\s+in\s+(?:the\s+)?(?:same|next|each)/i)
  if (m) notes.push(`«${m[0]}» يعني ${m[1]} غرز في الفتحة نفسها.`)
  const t = s.match(/(?:x\s*|×\s*)(\d+)|(\d+)\s*times/i)
  if (t) notes.push(`كرّري ${t[1] ?? t[2]} مرات.`)
  return { parts, notes }
}
