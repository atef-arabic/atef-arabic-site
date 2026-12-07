export const STAGES = [
  { id: "primary", name: "المرحلة الابتدائية", short: "ابتدائي" },
  { id: "prep", name: "المرحلة الإعدادية", short: "إعدادي" },
  { id: "secondary", name: "المرحلة الثانوية", short: "ثانوي" },
] as const;

export const BRANCHES = [
  { id: "nahw", name: "النحو" },
  { id: "balagha", name: "البلاغة" },
  { id: "adab", name: "الأدب" },
  { id: "nusus", name: "النصوص" },
  { id: "qiraa", name: "القراءة" },
  { id: "qissa", name: "القصة" },
  { id: "tabeer", name: "التعبير" },
  { id: "imlaa", name: "الإملاء" },
  { id: "listening", name: "الاستماع" },
  { id: "speaking", name: "التحدّث" },
] as const;

export const STAGE_IDS = STAGES.map((s) => s.id) as [string, ...string[]];
export const BRANCH_IDS = BRANCHES.map((b) => b.id) as [string, ...string[]];

export const stageName = (id: string) => STAGES.find((s) => s.id === id)?.name ?? id;
export const stageShort = (id: string) => STAGES.find((s) => s.id === id)?.short ?? id;
export const branchName = (id: string) => id === "general" ? "نموذج شامل" : BRANCHES.find((b) => b.id === id)?.name ?? id;

const ORD = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس"];
const STAGE_ADJ: Record<string, string> = { primary: "الابتدائي", prep: "الإعدادي", secondary: "الثانوي" };
export const GRADE_COUNT: Record<string, number> = { primary: 6, prep: 3, secondary: 3 };
export const gradesOf = (stage: string) =>
  Array.from({ length: GRADE_COUNT[stage] ?? 0 }, (_, i) => ({ id: i + 1, name: `الصف ${ORD[i]} ${STAGE_ADJ[stage] ?? ""}`.trim() }));
export const gradeName = (stage: string, g?: number | null) => (g ? (gradesOf(stage)[g - 1]?.name ?? "") : "");

export const TERMS = [
  { id: 1, name: "ترم أول" },
  { id: 2, name: "ترم تاني" },
] as const;
export const termName = (id: number) => TERMS.find((t) => t.id === id)?.name ?? "";

export const DERIVATION_TOPICS = [
  { id: "active", name: "اسم الفاعل" },
  { id: "passive", name: "اسم المفعول" },
  { id: "intensive", name: "صيغ المبالغة" },
  { id: "time-place", name: "اسما الزمان والمكان" },
  { id: "instrument", name: "اسم الآلة" },
] as const;
export const PRIMARY_TOPICS = [
  { id: "definiteness", name: "النكرة والمعرفة" },
  { id: "hamza-alif", name: "الهمزة المتوسطة على الألف" },
  { id: "five-nouns", name: "الأسماء الخمسة وعلاماتها الإعرابية" },
  { id: "predicate", name: "أنواع الخبر" },
  { id: "kana", name: "كان وأخواتها" },
  { id: "inna", name: "إن وأخواتها" },
  { id: "kana-predicate", name: "أنواع خبر كان وأخواتها" },
  { id: "inna-predicate", name: "أنواع خبر إن وأخواتها" },
  { id: "hamza-waw", name: "الهمزة المتوسطة على الواو" },
  { id: "object", name: "المفعول به" },
  { id: "purpose", name: "المفعول لأجله" },
  { id: "adverbs", name: "إعراب ظرفي الزمان والمكان" },
  { id: "initial-hamza", name: "همزة القطع وألف الوصل" },
  { id: "final-line", name: "الهمزة المتطرفة على السطر" },
  { id: "final-alif", name: "الهمزة المتطرفة على الألف" },
  { id: "al-prefixes", name: "دخول الباء والكاف واللام والفاء على المعرّف بـ«الـ»" },
  { id: "punctuation", name: "علامات الترقيم" },
  { id: "unwritten-sounds", name: "حروف تُنطق ولا تُكتب" },
  { id: "word-classes", name: "أنواع الكلمة" },
  { id: "noun-signs", name: "علامات الاسم" },
  { id: "noun-number", name: "المفرد والمثنّى والجمع" },
  { id: "pronouns", name: "الضمائر" },
  { id: "nominal-parts", name: "ركنا الجملة الاسمية" },
  { id: "nominal-agreement", name: "المبتدأ والخبر: المفرد والمثنّى وأنواع الجمع" },
] as const;
export const PREP_CURRICULUM_TOPICS = [
  { id: "parent-etiquette", name: "آداب التعامل مع الوالدين" },
  { id: "more-than-gold", name: "أغلى من الذهب" },
  { id: "friendship", name: "الصداقة" },
  { id: "youth-salute", name: "تحية للشباب" },
  { id: "fruit-of-reading", name: "ثمرة القراءة" },
  { id: "best-blessings", name: "أفضل النعم" },
  { id: "best-companion", name: "خير جليس" },
  { id: "virtues-crown", name: "تاج الفضائل" },
  { id: "future-machine", name: "بناء المستقبل في عصر الآلة" },
  { id: "craft-in-hand", name: "حرفتك بين يديك" },
  { id: "agri-future", name: "مستقبل مصر في الزراعة" },
  { id: "build-glory", name: "اصنع بيدك مجدك" },
  { id: "text-analysis", name: "تحليل النصوص وتذوّقها" },
  { id: "place-noun", name: "اسم المكان" },
  { id: "time-noun", name: "اسم الزمان" },
  { id: "soft-alif", name: "الألف اللينة" },
  { id: "hamza-start", name: "الهمزة في بداية الكلمة" },
  { id: "hamza-middle", name: "الهمزة في وسط الكلمة" },
  { id: "hamza-end", name: "الهمزة المتطرفة" },
  { id: "persuasive", name: "كتابة نص إقناعي" },
  { id: "press-report", name: "كتابة تقرير صحفي" },
  { id: "public-speaking", name: "التحدّث والإلقاء" },
] as const;
export const PREP_ONE_TERM_ONE_TOPICS = [
  { id: "simile", name: "التشبيه" },
  { id: "statement-creation", name: "الأسلوب الخبري والأسلوب الإنشائي" },
  { id: "sensory-imagery", name: "الصور الحسية" },
  { id: "sentence-relations", name: "العلاقات بين الجمل" },
  { id: "egypt-cradle-science", name: "مصر مهد العلم (أحمد زويل)" },
  { id: "egyptian-legend", name: "أسطورة مصرية (أحمد منسي)" },
  { id: "egyptian-woman-letter", name: "رسالة إلى المرأة المصرية" },
  { id: "face-of-homeland", name: "وجه الوطن" },
  { id: "history-future-museum", name: "تاريخنا… أساس لمستقبلنا (المتحف المصري الكبير)" },
  { id: "made-me-writer", name: "أشياء صنعت مني كاتبًا" },
  { id: "egyptian-champions", name: "بطولات مصرية" },
  { id: "youth-glory-makers", name: "شباب اليوم… صُنّاع الغد" },
  { id: "life-lessons", name: "دروس من الحياة" },
  { id: "mercy-and-science", name: "رحمة تداوي وعلم يضيء (ابن النفيس)" },
  { id: "human-in-tech-age", name: "إنسان في عصر التكنولوجيا" },
  { id: "poetess-prayer", name: "دعاء شاعرة" },
  { id: "parsing-keys", name: "من مفاتيح الإعراب" },
  { id: "transitive-intransitive", name: "الفعل اللازم والفعل المتعدي" },
  { id: "basic-augmented-verb", name: "الفعل المجرد والفعل المزيد" },
  { id: "sound-verb", name: "أنواع الفعل الصحيح" },
  { id: "weak-verb", name: "أنواع الفعل المعتل" },
  { id: "zanna", name: "ظن وأخواتها" },
  { id: "hamza-yaa", name: "الهمزة المتوسطة على الياء" },
  { id: "autobiography", name: "كتابة السيرة الذاتية" },
  { id: "biography", name: "كتابة السيرة الغيرية" },
  { id: "oral-expression", name: "التحدّث" },
] as const;
export const PREP_TOPICS = [...DERIVATION_TOPICS, ...PREP_CURRICULUM_TOPICS];
export const BANK_TOPICS = [...PREP_TOPICS, ...PRIMARY_TOPICS, ...PREP_ONE_TERM_ONE_TOPICS];
export const BANK_TOPIC_IDS = BANK_TOPICS.map((t) => t.id) as [string, ...string[]];
export const topicName = (id: string) => BANK_TOPICS.find((t) => t.id === id)?.name ?? "";
