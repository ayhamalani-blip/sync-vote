// The SYNC 2027 stakeholder questionnaire — the completed mind map catalog.
// Structure: the partners' mind map as completed in
// ~/workspace/your_files/sync2027-mindmap-completed/completed-mindmap.md —
// 7 areas, 170 static cards: v3.0 Cards 1–77 (wording verbatim from the
// approved questionnaire), proposed Cards 78–132 (wording verbatim from
// the Web Summit Qatar comparison, §7), new Cards 133–143 (Gap List B,
// N1–N8, and the later audience batch), and Cards 144–194, the rebuilt
// Program ideas section: 47 activity cards in ONE format — an activity
// name plus one short line, rated Must have / Nice to have / Not needed
// (Ayham's programme rebuild, from نور's Web Summit study filtered to
// SYNC's scale, plus the Syria-specific activities), preceded by four
// foundational cards Ayham named compulsory and outside that count:
// Expert Clinics and One-to-one meeting tables (gate cards), the
// multiple-choice card asking which lounges SYNC should have, and
// the single-choice card asking how many meetup areas (two, three
// or four) SYNC should have (the lounges and meetup areas themselves
// also keep their own activity cards). The old programme
// cards (35 of them) are gone; their stored votes stay in the database
// but no longer belong to any card. On top of the static catalog,
// stakeholders can suggest their own cards (see suggestedCardDef below):
// those live in the database, not here, and join the same areas.
// Per the document's standing rules, money/concrete-count cards
// (39, 54, 69, 71, 72, 73, 87, 90) are numeric input, and salary
// stays linked to geography via Card 70. Card 59 (ticket prices) is a
// pricing matrix: one price per attendee category. Governance items
// (sanctions screening, security level) are NOT cards and never
// appear here.

export type Lang = "en" | "ar";
export type BiText = { en: string; ar: string };

export type CardForm =
  | "gate"
  | "preference"
  | "multi"
  | "target"
  | "threshold"
  | "expectation"
  | "ranking"
  | "number"
  | "open"
  | "commitment"
  | "matrix";

/** What a numeric card's typed figure means: dollars, dollars per month, or a plain count. */
export type CardUnit = "usd" | "usdMonth" | "count";

export interface AreaDef {
  id: string;
  name: BiText;
  sub: BiText;
  color: string;
  soft: string;
  icon: string;
}

export interface ItemDef {
  id: string;
  area: string;
  name: BiText;
  /** True for the 9 items proposed in Gap List A (not in the partners' original map). */
  proposed?: boolean;
}

export interface CardDef {
  id: number;
  area: string;
  item: string;
  form: CardForm;
  q: BiText;
  options?: BiText[];
  note?: BiText;
  hint?: BiText;
  /** Numeric cards only: the unit of the typed figure. */
  unit?: CardUnit;
  /** Matrix cards only: the row categories (one price is picked per row). */
  matrixRows?: BiText[];
  /** Matrix cards only: the price columns, as dollar amounts. */
  matrixCols?: number[];
  /** Matrix cards only: extra non-price columns after the prices
   * (e.g. "By invitation", "Free"). A row's pick indexes the price
   * columns first, then these. */
  matrixExtraCols?: BiText[];
  /** Gate cards whose third option reads "Not possible" instead of "Not needed". */
  notPossible?: boolean;
  /** Stakeholder-suggested cards only: the name of the stakeholder who proposed this card. */
  suggestedBy?: string;
}

export const AREAS: AreaDef[] = [
  {
    id: "direction",
    name: { en: "Direction", ar: "الاتجاه" },
    sub: { en: "What SYNC 2027 is for: purpose, message and positioning.", ar: "ما هو هدف SYNC 2027: الغاية والرسالة والتموضع." },
    color: "#38b6d3",
    soft: "#e6f5fa",
    icon: "compass",
  },
  {
    id: "audiences",
    name: { en: "Audiences", ar: "الجمهور" },
    sub: {
      en: "Who takes part: founders, investors, governments, countries and talent.",
      ar: "من يشارك: رواد الأعمال المؤسسون والمستثمرون والحكومات والدول والكفاءات.",
    },
    color: "#2f7fb8",
    soft: "#e6f1f9",
    icon: "users",
  },
  {
    id: "program",
    name: { en: "Program ideas", ar: "أفكار البرنامج" },
    sub: {
      en: "What happens on stage and on the floor: tracks, pitching, exhibition and the app.",
      ar: "ما يحدث على المسرح وفي القاعة: المسارات والعروض والمعرض والتطبيق.",
    },
    color: "#0d9488",
    soft: "#e0f4f1",
    icon: "lightbulb",
  },
  {
    id: "mcom",
    name: { en: "Marketing & Communication", ar: "التسويق والتواصل" },
    sub: {
      en: "The stories SYNC tells, and how it reaches and invites people.",
      ar: "القصص التي ترويها SYNC، وكيف تصل إلى الناس وتدعوهم.",
    },
    color: "#17a05e",
    soft: "#e2f4ea",
    icon: "megaphone",
  },
  {
    id: "operation",
    name: { en: "Operation", ar: "التشغيل" },
    sub: {
      en: "Money, venue, infrastructure, tickets and the team that runs it.",
      ar: "المال والمكان والبنية التحتية والتذاكر والفريق الذي يدير كل ذلك.",
    },
    color: "#c9a227",
    soft: "#f7f0d7",
    icon: "building",
  },
  {
    id: "impact",
    name: { en: "Impact Measurement & KPIs", ar: "قياس الأثر ومؤشرات الأداء" },
    sub: {
      en: "What success means in numbers: jobs, funding, and whether SYNC keeps working after the summit.",
      ar: "ما معنى النجاح بالأرقام: الوظائف والتمويل، وهل تستمر SYNC في العمل بعد القمة.",
    },
    color: "#7c3aed",
    soft: "#f0eafc",
    icon: "target",
  },
  {
    id: "next",
    name: { en: "Next steps", ar: "الخطوات التالية" },
    sub: {
      en: "What happens after this vote: the portal and each stakeholder's commitment.",
      ar: "ما يحدث بعد هذا التصويت: البوابة والتزام كل صاحب مصلحة.",
    },
    color: "#0e7a45",
    soft: "#e2f2e9",
    icon: "flag",
  },
];

export const ITEMS: ItemDef[] = [
  // ── Direction ────────────────────────────────────────────────────
  { id: "journey", area: "direction", name: { en: "A clear journey per audience", ar: "رحلة واضحة لكل فئة من الحضور" } },
  { id: "employer-focus", area: "direction", name: { en: "Keep employer focus and job fair", ar: "الحفاظ على تركيز أصحاب العمل ومعرض الوظائف" } },
  { id: "stories-jobs", area: "direction", name: { en: "Stories tied to 25,000 jobs", ar: "قصص مرتبطة بـ25,000 وظيفة" } },
  { id: "big-tech-go", area: "direction", name: { en: "Syria is the GO to place for Big Tech", ar: "سوريا هي الوجهة المفضلة لشركات التقنية الكبرى" } },
  { id: "priority-sectors", area: "direction", proposed: true, name: { en: "Priority sectors", ar: "القطاعات ذات الأولوية" } },
  // ── Audiences ────────────────────────────────────────────────────
  { id: "employers-talent", area: "audiences", name: { en: "Employers and talent", ar: "أصحاب العمل والكفاءات" } },
  { id: "startups-investors", area: "audiences", name: { en: "Startups and investors & Eco System", ar: "الشركات الناشئة والمستثمرون والمنظومة" } },
  { id: "government", area: "audiences", name: { en: "Government", ar: "الحكومة" } },
  { id: "global-tech", area: "audiences", name: { en: "Global and major tech companies", ar: "شركات التقنية العالمية والكبرى" } },
  { id: "students-youth", area: "audiences", name: { en: "Students and youth", ar: "الطلاب والشباب" } },
  { id: "countries-pavilions", area: "audiences", proposed: true, name: { en: "Participating countries & pavilions", ar: "الدول المشاركة والأجنحة الوطنية" } },
  // ── Program ideas (rebuilt: foundations + activity groups) ───────
  { id: "foundations", area: "program", name: { en: "The foundations", ar: "الأساسيات" } },
  { id: "stage-content", area: "program", name: { en: "Stage & content", ar: "المسرح والمحتوى" } },
  { id: "startups-competitions", area: "program", name: { en: "Startups & competitions", ar: "الشركات الناشئة والمسابقات" } },
  { id: "investors-networking", area: "program", name: { en: "Investors & networking", ar: "المستثمرون والتشبيك" } },
  { id: "tracks", area: "program", name: { en: "Tracks", ar: "المسارات" } },
  { id: "people-programmes", area: "program", name: { en: "People programmes", ar: "برامج الفئات" } },
  { id: "floor-exhibition", area: "program", name: { en: "Floor & exhibition", ar: "القاعة والمعرض" } },
  { id: "evening", area: "program", name: { en: "Evening programme", ar: "البرنامج المسائي" } },
  { id: "syria-activities", area: "program", name: { en: "Made for Syria", ar: "أنشطة خاصة بسوريا" } },
  // ── Marketing & Communication ────────────────────────────────────
  { id: "stories-connect", area: "mcom", name: { en: "The Stories That Connect Us", ar: "القصص التي تصلنا ببعض" } },
  { id: "local-needs", area: "mcom", name: { en: "Start from local needs", ar: "الانطلاق من الحاجات المحلية" } },
  { id: "experts-abroad", area: "mcom", name: { en: "Experts abroad with local peers", ar: "خبراء الخارج مع نظرائهم المحليين" } },
  { id: "personal-agenda", area: "mcom", name: { en: "Personal agenda per visitor", ar: "أجندة شخصية لكل زائر" } },
  { id: "impact-labs", area: "mcom", name: { en: "Impact Labs follow up for a year", ar: "متابعة مختبرات الأثر لمدة سنة" } },
  { id: "wit", area: "mcom", name: { en: "WIT", ar: "النساء في التقنية" } },
  { id: "invitation", area: "mcom", proposed: true, name: { en: "Invitation & outreach", ar: "الدعوة والتواصل" } },
  // ── Operation ────────────────────────────────────────────────────
  { id: "days", area: "operation", name: { en: "Two or three days?", ar: "يومان أم ثلاثة؟" } },
  { id: "citywide", area: "operation", name: { en: "Citywide venues (After Party)?", ar: "أماكن في أنحاء المدينة (الحفل الختامي)؟" } },
  { id: "summit-type", area: "operation", name: { en: "Summit, exhibition or job fair?", ar: "قمة أم معرض أم معرض وظائف؟" } },
  { id: "budget", area: "operation", name: { en: "Budget and sponsor timing? CRM @ Fundraising Team & Setup", ar: "الميزانية وتوقيت الرعاة؟ إدارة علاقات العملاء لدى فريق جمع التمويل والإعداد" } },
  { id: "success", area: "operation", name: { en: "What's Success like", ar: "كيف يبدو النجاح" } },
  { id: "venue-experience", area: "operation", proposed: true, name: { en: "Venue & guest experience", ar: "المكان وتجربة الضيوف" } },
  { id: "infrastructure", area: "operation", proposed: true, name: { en: "Host infrastructure & readiness", ar: "بنية الاستضافة وجاهزيتها" } },
  { id: "tickets", area: "operation", proposed: true, name: { en: "Tickets & pricing", ar: "التذاكر والأسعار" } },
  { id: "team", area: "operation", proposed: true, name: { en: "Team, leadership & volunteers", ar: "الفريق والقيادة والمتطوعون" } },
  // ── Next steps ───────────────────────────────────────────────────
  { id: "define-success", area: "impact", name: { en: "Define success", ar: "تحديد النجاح" } },
  { id: "real-outcomes", area: "impact", name: { en: "Real outcomes: jobs, meetings, money", ar: "نتائج حقيقية: وظائف ولقاءات ومال" } },
  { id: "valued-and-present", area: "impact", name: { en: "Valued by attendees, the world present", ar: "تقدير الحضور وحضور العالم" } },
  { id: "tracking-reporting", area: "impact", name: { en: "Tracking and reporting", ar: "التتبع والنشر" } },
  { id: "framework", area: "next", name: { en: "Rasha: develop the framework", ar: "رشا: تطوير الإطار" } },
  { id: "comment", area: "next", name: { en: "All: comment before next session", ar: "الجميع: التعليق قبل الجلسة التالية" } },
  { id: "portal", area: "next", name: { en: "Idea: SYNC portal as event app", ar: "فكرة: بوابة SYNC كتطبيق للفعالية" } },
  { id: "commitments", area: "next", proposed: true, name: { en: "Stakeholder commitments", ar: "التزامات أصحاب المصلحة" } },
  // ── Stakeholder-suggested cards (one group per area) ─────────────
  // Cards a stakeholder suggests join the section they chose under
  // this item; the cards themselves live in the database (see
  // suggestedCardDef), never in the static CARDS list.
  { id: "suggested-direction", area: "direction", name: { en: "Suggested by stakeholders", ar: "اقترحها أصحاب المصلحة" } },
  { id: "suggested-audiences", area: "audiences", name: { en: "Suggested by stakeholders", ar: "اقترحها أصحاب المصلحة" } },
  { id: "suggested-program", area: "program", name: { en: "Suggested by stakeholders", ar: "اقترحها أصحاب المصلحة" } },
  { id: "suggested-mcom", area: "mcom", name: { en: "Suggested by stakeholders", ar: "اقترحها أصحاب المصلحة" } },
  { id: "suggested-operation", area: "operation", name: { en: "Suggested by stakeholders", ar: "اقترحها أصحاب المصلحة" } },
  { id: "suggested-next", area: "next", name: { en: "Suggested by stakeholders", ar: "اقترحها أصحاب المصلحة" } },
];

export const FORM_LABELS: Record<CardForm, BiText> = {
  gate: { en: "Gate", ar: "بوابة" },
  preference: { en: "Your preference", ar: "تفضيلك" },
  multi: { en: "Multiple choice", ar: "اختيار متعدد" },
  target: { en: "Your target", ar: "هدفك" },
  threshold: { en: "Success threshold", ar: "حدّ النجاح" },
  expectation: { en: "Realistic expectation", ar: "توقعك الواقعي" },
  ranking: { en: "Ranking", ar: "ترتيب" },
  number: { en: "Your target", ar: "هدفك" },
  open: { en: "Open text", ar: "نص مفتوح" },
  commitment: { en: "Your commitment", ar: "التزامك" },
  matrix: { en: "Pricing matrix", ar: "مصفوفة الأسعار" },
};

export const GATE_OPTIONS: { must: BiText; nice: BiText; notNeeded: BiText; notPossible: BiText } = {
  must: { en: "Must have", ar: "ضروري" },
  nice: { en: "Nice to have", ar: "جيد أن يوجد" },
  notNeeded: { en: "Not needed", ar: "غير مطلوب" },
  notPossible: { en: "Not possible", ar: "غير ممكن" },
};

const t = (en: string, ar: string): BiText => ({ en, ar });
const opts = (a: BiText, b: BiText, c: BiText): BiText[] => [a, b, c];

export const CARDS: CardDef[] = [
  // ══ AREA 1 — Direction ══════════════════════════════════════════
  // ── A clear journey per audience ──
  {
    id: 10, area: "direction", item: "journey", form: "multi",
    q: t("How should people who cannot travel take part?", "كيف يشارك من لا يستطيع السفر؟"),
    options: opts(
      t("Full live stream of all stages, free", "بث مباشر كامل لكل المسارح، مجاناً"),
      t("Live stream of the main stage only, free", "بث مباشر للمسرح الرئيسي فقط، مجاناً"),
      t("Recordings published after the summit", "تسجيلات تُنشر بعد القمة"),
    ),
  },
  {
    id: 121, area: "direction", item: "journey", form: "preference",
    q: t("The app should organise attendees into communities (by sector, country, interest) that meet at the summit.", "هل يجب أن ينظم التطبيق الحضور في مجتمعات (حسب القطاع أو الدولة أو الاهتمام) تلتقي في القمة؟"),
    options: opts(
      t("Yes — communities with a scheduled meetup each, with chatting", "نعم — مجتمعات لكل منها لقاء مجدول، مع محادثة"),
      t("Yes — communities for chat only", "نعم — مجتمعات للمحادثة فقط"),
      t("No — profiles and search are enough", "لا — الملفات والبحث يكفيان"),
    ),
  },
  // ── Keep employer focus and job fair ──
  { id: 131, area: "direction", item: "employer-focus", form: "gate", q: t("SYNC's mission is 25,000 tech jobs. Should companies hiring Syrian talent have a programme at SYNC 2027 — employer booths, talent meetings, live vacancies?", "مهمة SYNC هي 25,000 وظيفة تقنية. هل يجب أن يكون للشركات التي توظف الكفاءات السورية برنامج في SYNC 2027 — أجنحة أصحاب عمل ولقاءات كفاءات ووظائف شاغرة مباشرة؟") , note: t("A dedicated programme for companies that hire Syrian tech talent: booths where they present themselves, meetings with candidates, and live job vacancies at the summit.", "برنامج مخصص للشركات التي توظف الكفاءات التقنية السورية: أجنحة تعرض فيها نفسها ولقاءات مع المرشحين ووظائف شاغرة مباشرة في القمة.") },
  {
    id: 132, area: "direction", item: "employer-focus", form: "threshold",
    q: t("What success threshold are we aiming for on jobs?", "ما هو حد النجاح الذي نتطلع إليه في الوظائف؟"),
    options: opts(
      t("Every exhibiting employer holds talent meetings and posts live vacancies", "كل صاحب عمل عارض يعقد لقاءات كفاءات وينشر وظائف شاغرة"),
      t("At least 250 job interviews held at the summit in total", "إجراء 250 مقابلة عمل على الأقل في القمة"),
      t("500 job interviews and above held at the summit in total", "إجراء 500 مقابلة عمل وما فوق في القمة"),
    ),
  },
  {
    id: 141, area: "direction", item: "employer-focus", form: "threshold",
    q: t("What success threshold are we aiming for on matchmaking?", "ما هو حد النجاح الذي نتطلع إليه في الـ matchmaking؟"),
    options: opts(
      t("At least 1 meeting per attendee", "لقاء واحد على الأقل لكل حاضر"),
      t("At least 1.5 meetings per attendee", "لقاء ونص على الأقل لكل حاضر"),
      t("At least 2 meetings per attendee", "لقاءان على الأقل لكل حاضر"),
    ),
  },
  // ── Stories tied to 25,000 jobs ──
  {
    id: 3, area: "direction", item: "stories-jobs", form: "ranking",
    q: t("Rank SYNC 2027's purposes", "رتّب أهداف SYNC 2027"),
    options: opts(
      t("Syrian founders reach markets", "وصول رواد الأعمال المؤسسين السوريين إلى الأسواق"),
      t("Big tech enters the Syrian market", "دخول شركات التقنية الكبرى إلى السوق السورية"),
      t("Investment flows into Syrian tech", "تدفق الاستثمار إلى التقنية السورية"),
    ),
    hint: t("Tap the three purposes in order: 1st, 2nd, 3rd.", "اضغط الأهداف الثلاثة بالترتيب: الأول، الثاني، الثالث."),
  },
  {
    id: 135, area: "direction", item: "stories-jobs", form: "ranking",
    q: t("The stories SYNC tells — on stage, in the campaign, in the film — should centre on:", "القصص التي ترويها SYNC — على المسرح وفي الحملة وفي الفيلم — يجب أن تتمحور حول:"),
    options: opts(
      t("People: Syrians who got real tech jobs and changed their lives", "الناس: سوريون حصلوا على وظائف تقنية حقيقية وتغيرت حياتهم"),
      t("Founders: Syrian startups winning markets and investment", "رواد الأعمال المؤسسون: شركات سورية ناشئة تفوز بالأسواق والاستثمار"),
      t("The country: Syria's tech capability, presented to the world", "البلد: قدرة سوريا التقنية، تُقدَّم إلى العالم"),
    ),
  },
  // ── Syria is the GO to place for Big Tech ──
  {
    id: 20, area: "direction", item: "big-tech-go", form: "threshold",
    q: t("How many global big-tech companies must take part for SYNC to count as a success?", "كم عدد شركات التقنية العالمية الكبرى التي يجب أن تشارك لتُعدّ SYNC ناجحة؟"),
    options: opts(
      t("At least three companies", "ثلاث شركات على الأقل"),
      t("At least five companies", "خمس شركات على الأقل"),
      t("At least ten companies", "عشر شركات على الأقل"),
    ),
    note: t("Big tech = Microsoft, Google, Meta, Amazon class.", "شركات تقنية كبرى من فئة مايكروسوفت وغوغل وميتا وأمازون."),
  },
  // ── Priority sectors (proposed item) ──
  {
    id: 93, area: "direction", item: "priority-sectors", form: "ranking",
    q: t("Rank the sectors SYNC 2027 should prioritise — tap your top three in order. (The top-ranked sectors drive Cards 94–99.)", "رتّب القطاعات ذات الأولوية لسوريا — اضغط أهم ثلاثة بالترتيب. (القطاعات الفائزة تقود البطاقات 94–99.)"),
    options: [
      t("Fintech & payments", "التقنية المالية والمدفوعات"),
      t("Edtech & workforce learning", "تقنية التعليم وتعلم القوى العاملة"),
      t("Healthtech & medtech", "التقنية الصحية والطبية"),
      t("Agritech & food", "التقنية الزراعية والغذاء"),
      t("ICT, SaaS & AI", "الاتصالات والبرمجيات والذكاء الاصطناعي"),
      t("Energy & cleantech", "الطاقة والتقنية النظيفة"),
      t("E-commerce & logistics", "التجارة الإلكترونية واللوجستيات"),
      t("Creative, media & gaming", "الإبداع والإعلام والألعاب"),
      t("Govtech & digital government", "التقنية الحكومية والحكومة الرقمية"),
      t("Reconstruction & built-environment tech", "تقنيات الإعمار والبيئة المبنية"),
      t("Transport technology", "تقنيات النقل"),
      t("Robotics & automation", "الروبوتات والأتمتة"),
      t("Cybersecurity", "الأمن السيبراني"),
      t("Water technology", "تقنيات المياه"),
      t("Biotechnology", "التقنيات الحيوية"),
      t("Tourism & travel technology", "تقنيات السياحة والسفر"),
      t("Sports technology", "التقنيات الرياضية"),
    ],
  },
  {
    id: 98, area: "direction", item: "priority-sectors", form: "target",
    q: t("What share of startup places should be reserved for the top-3 priority sectors?", "النسبة المحجوزة من أماكن الشركات للقطاعات الثلاثة الأعلى في البطاقة 93:"),
    options: opts(
      t("30% of places", "30% من الأماكن"),
      t("50% of places", "50% من الأماكن"),
      t("No reservation — open competition for all places", "بدون حجز — منافسة مفتوحة على كل الأماكن"),
    ),
  },

  // ══ AREA 2 — Audiences ══════════════════════════════════════════
  // ── Employers and talent ──
  {
    id: 133, area: "audiences", item: "employers-talent", form: "preference",
    q: t("Talent — Syrian tech professionals looking for work — should take part in SYNC 2027 as:", "الكفاءات — المهنيون التقنيون السوريون الباحثون عن عمل — يجب أن يشاركوا في SYNC 2027 بصفة:"),
    options: opts(
      t("A job-fair audience in their own right: CV/profile in the app, talent meetings with employers", "جمهور معرض وظائف بحد ذاته: سيرة ذاتية وملف في التطبيق ولقاءات كفاءات مع أصحاب العمل"),
      t("Regular attendees, with access to employer booths and live vacancies", "حضور عاديون، مع إمكان الوصول إلى أجنحة أصحاب العمل والوظائف الشاغرة المباشرة"),
      t("Invited by employers only — no open talent attendance", "بدعوة من أصحاب العمل فقط — بدون حضور مفتوح للكفاءات"),
    ),
  },
  // ── Startups and investors & Eco System ──
  {
    id: 16, area: "audiences", item: "startups-investors", form: "target",
    q: t("What share of in-person attendees should be founders?", "ما نسبة رواد الأعمال المؤسسين من الحضور المباشر؟"),
    options: opts(
      t("3% at least", "ثلاثة بالمئة على الأقل"),
      t("5% at least", "خمسة بالمئة على الأقل"),
      t("10% at least", "عشرة بالمئة على الأقل"),
    ),
  },
  {
    id: 17, area: "audiences", item: "startups-investors", form: "expectation",
    q: t("How many Spark-stage founders do you realistically expect at SYNC 2027?", "كم عدد رواد الأعمال المؤسسين في مرحلة الفكرة الذين تتوقعهم واقعياً في SYNC 2027؟"),
    options: opts(t("50 at least", "خمسون على الأقل"), t("100 at least", "مئة على الأقل"), t("150 at least", "مئة وخمسون على الأقل")),
    note: t("Spark stage = pre-seed / idea-to-first-product founders.", "مرحلة الفكرة = رواد الأعمال المؤسسون قبل التمويل الأولي / من الفكرة إلى أول منتج."),
  },
  {
    id: 18, area: "audiences", item: "startups-investors", form: "expectation",
    q: t("How many Scale-stage founders do you realistically expect at SYNC 2027?", "كم عدد رواد الأعمال المؤسسين في مرحلة النمو الذين تتوقعهم واقعياً في SYNC 2027؟"),
    options: opts(t("25 at least", "خمسة وعشرون على الأقل"), t("50 at least", "خمسون على الأقل"), t("75 at least", "خمسة وسبعون على الأقل")),
    note: t("Scale = revenue-generating / raising Series A or later.", "مرحلة النمو = رواد الأعمال المؤسسون الذين لديهم إيرادات / يجمعون جولة A أو أبعد."),
  },
  {
    id: 19, area: "audiences", item: "startups-investors", form: "threshold",
    q: t("How many investors must attend for SYNC 2027 to count as a success?", "كم عدد المستثمرين الذين يجب أن يحضروا لتُعدّ SYNC 2027 ناجحة؟"),
    options: opts(t("25 investors at least", "خمسة وعشرون مستثمراً على الأقل"), t("50 investors at least", "خمسون مستثمراً على الأقل"), t("80 investors at least", "ثمانون مستثمراً على الأقل")),
  },
  {
    id: 21, area: "audiences", item: "startups-investors", form: "target",
    q: t("What share of in-person guests should be Syrian diaspora?", "ما نسبة المغتربين السوريين من الحضور المباشر؟"),
    options: opts(
      t("10% of in-person guests", "10% من الحضور المباشر"),
      t("20% of in-person guests", "20% من الحضور المباشر"),
      t("30% of in-person guests", "30% من الحضور المباشر"),
    ),
  },
  {
    id: 33, area: "audiences", item: "startups-investors", form: "target",
    q: t("What should the investor mix be?", "ما مزيج المستثمرين المطلوب؟"),
    options: opts(
      t("VC-led: 70% VC, 30% angels and family offices", "بقيادة الصناديق: 70% صناديق، 30% أفراد ومكاتب عائلية"),
      t("Balanced: 50% VC, 50% angels and family offices", "متوازن: 50% صناديق، 50% أفراد ومكاتب عائلية"),
      t("Angel-led: 30% VC, 70% angels and family offices", "بقيادة الأفراد: 30% صناديق، 70% أفراد ومكاتب عائلية"),
    ),
  },
  { id: 86, area: "audiences", item: "startups-investors", form: "gate", q: t("Should accelerators, incubators, co-working hubs and ecosystem support organisations have a formal programme at SYNC 2027 (not just attend)?", "هل يجب أن يكون للمسرعات والحاضنات ومساحات العمل المشترك ومنظمات دعم المنظومة برنامج رسمي في SYNC 2027 (لا مجرد حضور)؟") , note: t("Accelerators, incubators, co-working hubs and support organisations taking an active role in the programme — running sessions and activities — rather than only attending as guests.", "المسرعات والحاضنات ومساحات العمل المشترك ومنظمات الدعم تأخذ دوراً فعّالاً في البرنامج: تدير جلسات وأنشطة، بدل الحضور كضيوف فقط.") },
  {
    id: 87, area: "audiences", item: "startups-investors", form: "number", unit: "count",
    q: t("Type the number of accelerators, incubators, hubs and support organisations SYNC should recruit as programme partners.", "اكتب عدد المسرعات والحاضنات والمساحات ومنظمات الدعم التي يجب أن تستقطبها SYNC كشركاء برنامج."),
  },
  {
    id: 88, area: "audiences", item: "startups-investors", form: "preference",
    q: t("Enablers' primary role at SYNC should be:", "ما الدور الأساسي للمنظمات الداعمة في القمة؟"),
    options: opts(
      t("Bring cohorts: each enabler brings its best startups to exhibit and pitch", "جلب دفعات: كل منظمة تجلب أفضل شركاتها للعرض والتقديم"),
      t("Teach and mentor: run clinics, workshops and Mentor Hours", "التعليم والإرشاد: تشغيل العيادات والورش وساعات الإرشاد"),
      t("Both equally: cohorts + teaching", "كلاهما بالتساوي: دفعات + تعليم"),
    ),
  },
  {
    id: 89, area: "audiences", item: "startups-investors", form: "target",
    q: t("What share of exhibiting startups should arrive through enabler cohorts?", "نسبة الشركات العارضة القادمة عبر دفعات المسرعات والحاضنات من منطقة رواد الأعمال المؤسسين:"),
    options: opts(
      t("10% at least", "عشرة بالمئة على الأقل"),
      t("15% at least", "خمسة عشر بالمئة على الأقل"),
      t("20% at least", "عشرون بالمئة على الأقل"),
    ),
  },
  {
    id: 90, area: "audiences", item: "startups-investors", form: "number", unit: "count",
    q: t("Type the number of experts SYNC should recruit to give bookable Mentor Hours.", "اكتب عدد الخبراء الذين يجب أن تستقطبهم SYNC لتقديم ساعات إرشاد قابلة للحجز."),
  },
  {
    id: 92, area: "audiences", item: "startups-investors", form: "open",
    q: t("Name up to 3 accelerators, incubators, hubs or support organisations you / your institution can personally bring into the SYNC programme — and what each would run.", "اذكر حتى 3 مسرعات أو حاضنات أو مساحات أو منظمات دعم يمكنك أنت / مؤسستك جلبها شخصياً إلى برنامج SYNC — وماذا ستدير كل منها (دفعة، عيادة، مسار، تحكيم)."),
  },
  {
    id: 104, area: "audiences", item: "startups-investors", form: "preference",
    q: t("Startups should be recruited and selected by:", "كيف تُستقطب الشركات الناشئة وتُختار؟"),
    options: opts(
      t("Open application, scored and selected (WSQ model)", "طلبات مفتوحة، تُقيّم بالنقاط وتُختار"),
      t("Enabler and partner nominations only", "ترشيحات المنظمات الداعمة والشركاء فقط"),
      t("Mix: open application + nomination fast-track", "مزيج: طلبات مفتوحة + مسار سريع للترشيحات"),
    ),
  },
  {
    id: 105, area: "audiences", item: "startups-investors", form: "preference",
    q: t("Investors should be recruited by:", "كيف يُستقطب المستثمرون؟"),
    options: opts(
      t("Accreditation: investors apply, SYNC verifies, accepted investors attend free", "اعتماد: يتقدم المستثمرون، تتحقق SYNC، والمقبولون يحضرون مجاناً"),
      t("Personal invitation only, by the host committee", "دعوة شخصية فقط من اللجنة المستضيفة"),
      t("Open paid investor ticket", "تذكرة مستثمر مدفوعة ومفتوحة"),
    ),
  },
  {
    id: 127, area: "audiences", item: "startups-investors", form: "multi",
    q: t("Partners (not only sponsors) should be able to:", "ماذا يمكن للشركاء (لا الرعاة فقط) أن يفعلوا؟"),
    options: opts(
      t("Host masterclasses and exhibit on the floor", "استضافة دروس متقدمة والعرض في القاعة"),
      t("Exhibit only", "العرض فقط"),
      t("Logo and stage mentions only", "الشعار والذكر على المسرح فقط"),
    ),
  },
  // ── Government ──
  { id: 84, area: "audiences", item: "government", form: "gate", q: t("Should SYNC host one Syrian pavilion that presents Syria's ecosystem — ministries, free zones, universities, Syrian startups — to foreign guests in one place?", "هل يجب أن تستضيف SYNC جناحاً سورياً واحداً يقدم منظومة سوريا — الوزارات والمناطق الحرة والجامعات والشركات السورية — للضيوف الأجانب في مكان واحد؟") , note: t("One pavilion presenting Syria's whole tech ecosystem — ministries, free zones, universities and Syrian startups — together in a single place for foreign guests.", "جناح واحد يقدم منظومة التقنية السورية كاملة: الوزارات والمناطق الحرة والجامعات والشركات السورية الناشئة، مجتمعة في مكان واحد أمام الضيوف الأجانب.") },
  { id: 63, area: "audiences", item: "government", form: "gate", q: t("Government in the room (one-window pavilion)", "الحكومة حاضرة (جناح النافذة الواحدة)") , note: t("The government present at the summit inside one shared pavilion, where companies and guests handle their official matters in a single place instead of visiting separate offices.", "الحكومة حاضرة في القمة داخل جناح واحد مشترك، تنجز فيه الشركات والضيوف معاملاتهم الرسمية في مكان واحد بدل زيارة مكاتب منفصلة.") },
  {
    id: 65, area: "audiences", item: "government", form: "preference",
    q: t("Government presence at SYNC should be:", "حضور الحكومة في SYNC يجب أن يكون:"),
    options: opts(
      t("One shared one-window pavilion", "جناح نافذة واحدة مشترك"),
      t("Separate ministry booths", "أجنحة منفصلة لكل وزارة"),
      t("No government pavilion", "بدون جناح حكومي"),
    ),
  },
  {
    id: 66, area: "audiences", item: "government", form: "preference",
    q: t("The one-window pavilion's core must include:", "الأساس الذي يجب أن يضمه جناح النافذة الواحدة:"),
    options: opts(
      t("Ministries + central bank + investment authority", "الوزارات + المصرف المركزي + هيئات الاستثمار"),
      t("Ministries + investment authority", "الوزارات + هيئات الاستثمار"),
      t("Ministries only", "الوزارات فقط"),
    ),
  },
  {
    id: 142, area: "audiences", item: "government", form: "preference",
    q: t("Should Damascus University count as one of the government institutions inside the one-window pavilion?", "هل تُعتبر جامعة دمشق واحدة من المؤسسات الحكومية ضمن جناح النافذة الواحدة؟"),
    options: opts(
      t("Yes — a government institution within the one-window pavilion", "نعم — مؤسسة حكومية ضمن جناح النافذة الواحدة"),
      t("No — a separate pavilion with private companies and private universities", "لا — جناح منفصل مع الشركات الخاصة والجامعات الخاصة"),
      t("Part of the training zone", "جزء من منطقة التدريب"),
    ),
  },
  {
    id: 74, area: "audiences", item: "government", form: "open",
    q: t("Name the government institutions you consider essential inside the one-window pavilion.", "اذكر المؤسسات الحكومية التي تراها أساسية داخل جناح النافذة الواحدة."),
    hint: t("Free text: institution names only.", "نص حر: أسماء المؤسسات فقط."),
  },
  {
    id: 143, area: "audiences", item: "government", form: "multi",
    q: t("Should SYNC 2027 offer a fast-track platform inside the exhibition to register tech companies holding a Syrian commercial licence — so a person from outside Syria can found a company in Syria on the same day they are at the exhibition?", "هل يجب أن تقدم SYNC 2027 منصة سريعة داخل المعرض لتسجيل الشركات التقنية الحاصلة على سجل تجاري سوري — بحيث يستطيع شخص من خارج سوريا تأسيس شركة في سوريا في اليوم نفسه الذي يحضر فيه المعرض؟"),
    options: opts(
      t("Full incorporation completed on site", "تأسيس مكتمل"),
      t("Preliminary approval", "موافقة مبدئية"),
      t("Information and guidance only", "معلومات وإرشاد فقط"),
    ),
  },
  {
    id: 82, area: "audiences", item: "government", form: "preference",
    q: t("Foreign government delegations should come to SYNC as:", "بأي دور يجب أن تحضر الوفود الحكومية الأجنبية؟"),
    options: opts(
      t("Participants: speakers on the policy track + bilateral meetings", "مشاركون: متحدثون في مسار السياسات + لقاءات ثنائية"),
      t("Exhibitors only: pavilions, no official programme role", "عارضون فقط: أجنحة بدون دور رسمي في البرنامج"),
      t("Observers: attend and learn, no formal role", "مراقبون: حضور وتعرف بدون دور رسمي"),
    ),
  },
  {
    id: 85, area: "audiences", item: "government", form: "ranking",
    q: t("What outcome do you think the one-window pavilion should deliver? Rank them.", "ما النتيجة المرجوة برأيك من جناح النافذة الواحدة؟"),
    options: opts(
      t("An information centre serving all visitors", "مركز معلومات لتقديم المعلومات لكل الزوار"),
      t("Studying and receiving views to shape Syria's technology policies", "دراسة واستقبال الآراء لصياغة سياسات التقانة في سوريا"),
      t("Meeting participating companies and institutions to form government partnerships", "الاجتماع مع الشركات والمؤسسات المشاركة لتكوين شراكات حكومية"),
    ),
  },
  // ── Global and major tech companies ──
  {
    id: 126, area: "audiences", item: "global-tech", form: "preference",
    q: t("Corporates and enterprises should be invited as:", "بأي صفة تُدعى الشركات الكبرى والمؤسسات؟"),
    options: opts(
      t("Buyers: corporate innovation/procurement meetings with startups", "مشترون: لقاءات ابتكار ومشتريات مؤسسية مع الشركات الناشئة"),
      t("Exhibitors and sponsors only", "عارضون ورعاة فقط"),
      t("Speakers only", "متحدثون فقط"),
    ),
  },
  // ── Students and youth ──
  {
    id: 34, area: "audiences", item: "students-youth", form: "preference",
    q: t("The university track should be:", "مسار الجامعات يجب أن يكون:"),
    options: opts(
      t("A full parallel track for students, all days", "مساراً موازياً كاملاً للطلاب في كل الأيام"),
      t("One dedicated university day", "يوماً واحداً مخصصاً للجامعات"),
      t("Student access to all regular sessions, no separate track", "دخول الطلاب إلى كل الجلسات العادية بدون مسار منفصل"),
    ),
  },
  {
    id: 91, area: "audiences", item: "students-youth", form: "preference",
    q: t("Universities and research institutes should take part as:", "إضافة إلى إرسال الطلاب، يجب أن تشارك الجامعات ومعاهد البحث بصفة:"),
    options: opts(
      t("Exhibitors: research and spin-off showcase next to startups", "عارضون: عرض للأبحاث والشركات المنبثقة بجانب الشركات الناشئة"),
      t("Programme partners: co-host the university track and workshops", "شركاء برنامج: استضافة مشتركة لمسار الجامعات والورش"),
      t("Both: exhibit + co-host", "كلاهما: عرض + استضافة مشتركة"),
    ),
  },
  // ── Participating countries & pavilions (proposed item) ──
  { id: 78, area: "audiences", item: "countries-pavilions", form: "gate", q: t("Should foreign countries exhibit at SYNC 2027 in national pavilions (each country presenting its startups and ecosystem under its own flag)?", "هل يجب أن تعرض الدول الأجنبية في SYNC 2027 ضمن أجنحة وطنية (كل دولة تقدم شركاتها ومنظومتها تحت علمها)؟") , note: t("Countries exhibiting under their own flag, each presenting its startups and ecosystem in its own pavilion, the way countries do at large international summits.", "دول تعرض تحت علمها، وكل دولة تقدم شركاتها ومنظومتها في جناحها الخاص، كما يحدث في القمم الدولية الكبيرة.") },
  {
    id: 79, area: "audiences", item: "countries-pavilions", form: "target",
    q: t("How many countries should SYNC 2027 target for official participation (delegations or pavilions)?", "كم دولة يجب أن تستهدف SYNC 2027 لمشاركة رسمية (وفود أو أجنحة)؟"),
    options: opts(t("10 countries", "10 دول"), t("20 countries", "20 دولة"), t("30 countries", "30 دولة")),
  },
  {
    id: 80, area: "audiences", item: "countries-pavilions", form: "preference",
    q: t("Who should organise each country's pavilion?", "من يجب أن ينظم جناح كل دولة؟"),
    options: opts(
      t("Its trade/investment agency or embassy", "وكالة التجارة والاستثمار أو سفارة الدولة"),
      t("Its startup ecosystem organisations and chambers", "منظمات منظومة الشركات الناشئة والغرف التجارية فيها"),
      t("A joint team: government agency + ecosystem organisations", "فريق مشترك: جهة حكومية + منظمات المنظومة"),
    ),
  },
  {
    id: 81, area: "audiences", item: "countries-pavilions", form: "preference",
    q: t("A country pavilion's main job should be:", "ما الوظيفة الأساسية للجناح الوطني؟"),
    options: opts(
      t("Showcase that country's startups to investors", "عرض شركات تلك الدولة أمام المستثمرين"),
      t("A trade & investment desk: meetings, market entry, deals", "مكتب تجارة واستثمار: لقاءات ودخول سوق وصفقات"),
      t("Both equally: showcase floor + working desk", "كلاهما بالتساوي: عرض + مكتب عمل"),
    ),
  },
  {
    id: 83, area: "audiences", item: "countries-pavilions", form: "preference",
    q: t("Should the programme include invitations from participating countries to meet outside the framework of the country's designated pavilion?", "هل يجب أن يتضمن البرنامج دعوات من الدول للتلاقي خارج إطار الجناح المخصص للدولة؟"),
    options: opts(
      t("Yes — countries may hold their own meetup areas and organise meetups in their country's name", "نعم — يمكن للدول إقامة مناطق لقاء خاصة بها وتنظيم لقاءات باسم الدولة"),
      t("Yes — country meetups, but only inside SYNC's shared meetup areas", "نعم — لقاءات للدول، لكن فقط داخل مناطق اللقاء المشتركة في SYNC"),
      t("No — country activities stay inside the country's designated pavilion", "لا — تبقى أنشطة الدول داخل الجناح المخصص للدولة"),
    ),
  },

  // ══ AREA 3 — Program ideas (rebuilt) ════════════════════════════
  // ONE format for every activity: the activity name plus one short
  // line, rated Must have / Nice to have / Not needed (the gate form).
  // No detail or sub-questions inside any activity card. The four
  // foundations come first: Ayham named them compulsory, outside the
  // activity count — Expert Clinics and the One-to-one meeting tables
  // as their own gate cards, which lounges SYNC should have as a
  // multiple-choice card, and how many meetup areas (two, three or
  // four) as a single-choice card (the lounges and meetup areas
  // themselves also hold activity cards below, in Floor & exhibition
  // and in Investors & networking).
  // ── The foundations ──
  {
    id: 191, area: "program", item: "foundations", form: "gate",
    q: t("Expert clinics", "عيادات الخبراء"),
    note: t("Attendees book short one-to-one advice sessions with experts.", "يحجز الحضور جلسات استشارية فردية قصيرة مع الخبراء."),
  },
  {
    id: 192, area: "program", item: "foundations", form: "gate",
    q: t("One-to-one meeting tables", "طاولات اللقاءات الفردية"),
    note: t("Dedicated tables where attendees hold their one-to-one meetings.", "طاولات مخصصة يعقد فيها الحضور لقاءاتهم الفردية."),
  },
  {
    id: 193, area: "program", item: "foundations", form: "multi",
    q: t("Which lounges should SYNC have?", "أيّ الصالات يجب أن تتوفر في SYNC؟"),
    options: [
      t("Startup Lounge", "صالة الشركات الناشئة"),
      t("Investors Lounge", "صالة المستثمرين"),
      t("VIP Lounge", "صالة كبار الشخصيات"),
      t("Partners Lounge", "صالة الشركاء"),
    ],
  },
  {
    id: 194, area: "program", item: "foundations", form: "target",
    q: t("How many meetup areas should SYNC have?", "كم عدد مناطق اللقاءات التي يجب أن تتوفر في SYNC؟"),
    options: opts(
      t("Two", "اثنتان"),
      t("Three", "ثلاث"),
      t("Four", "أربع"),
    ),
  },
  // ── Stage & content ──
  {
    id: 144, area: "program", item: "stage-content", form: "gate",
    q: t("Centre Stage", "المسرح الرئيسي"),
    note: t("The main stage for the summit's biggest moments.", "المسرح الرئيسي لأهم لحظات القمة."),
  },
  {
    id: 145, area: "program", item: "stage-content", form: "gate",
    q: t("Opening Night", "ليلة الافتتاح"),
    note: t("The official opening evening that launches the summit.", "أمسية الافتتاح الرسمية التي تنطلق بها القمة."),
  },
  {
    id: 146, area: "program", item: "stage-content", form: "gate",
    q: t("Keynote talks", "الكلمات الرئيسية"),
    note: t("Big talks from headline speakers on the main themes.", "كلمات كبرى من متحدثين بارزين حول المواضيع الأساسية."),
  },
  {
    id: 147, area: "program", item: "stage-content", form: "gate",
    q: t("Solo talks", "الأحاديث الفردية"),
    note: t("One speaker, one idea, presented on stage.", "متحدث واحد وفكرة واحدة تُعرض على المسرح."),
  },
  {
    id: 148, area: "program", item: "stage-content", form: "gate",
    q: t("Panel discussions", "جلسات النقاش"),
    note: t("Several experts debating one topic, moderated.", "عدة خبراء يناقشون موضوعاً واحداً بإدارة محاور."),
  },
  {
    id: 149, area: "program", item: "stage-content", form: "gate",
    q: t("Fireside chats", "الحوارات الهادئة"),
    note: t("A relaxed one-to-one conversation with a leading figure.", "حوار هادئ فردي مع شخصية بارزة."),
  },
  {
    id: 150, area: "program", item: "stage-content", form: "gate",
    q: t("Audience Q&A sessions", "جلسات أسئلة الجمهور"),
    note: t("Attendees ask the speakers their questions directly.", "الحضور يطرحون أسئلتهم على المتحدثين مباشرة."),
  },
  {
    id: 151, area: "program", item: "stage-content", form: "gate",
    q: t("Masterclasses", "الدروس المتقدمة"),
    note: t("Deep-dive teaching sessions led by experts.", "جلسات تعليمية معمّقة يقودها خبراء."),
  },
  {
    id: 152, area: "program", item: "stage-content", form: "gate",
    q: t("Workshops", "ورش العمل"),
    note: t("Hands-on sessions where attendees build and practise.", "جلسات عملية يبني فيها الحضور ويتدرّبون."),
  },
  {
    id: 153, area: "program", item: "stage-content", form: "gate",
    q: t("Roundtables", "الطاولات المستديرة"),
    note: t("Small moderated discussions around one table and one topic.", "نقاشات صغيرة مُدارة حول طاولة وموضوع واحد."),
  },
  {
    id: 154, area: "program", item: "stage-content", form: "gate",
    q: t("Live podcast recordings", "تسجيل البودكاست المباشر"),
    note: t("Podcasts recorded live on stage in front of an audience.", "بودكاست يُسجَّل مباشرة على المسرح أمام الجمهور."),
  },
  // ── Startups & competitions ──
  {
    id: 155, area: "program", item: "startups-competitions", form: "gate",
    q: t("Founders pitching competition (PITCH)", "مسابقة عروض رواد الأعمال المؤسسين (PITCH)"),
    note: t("Startups pitch live on stage for the top prize.", "شركات ناشئة تعرض مباشرة على المسرح للفوز بالجائزة الكبرى."),
  },
  {
    id: 156, area: "program", item: "startups-competitions", form: "gate",
    q: t("Startup programme", "برنامج الشركات الناشئة"),
    note: t("One single programme tier for all participating startups.", "برنامج واحد بفئة واحدة لكل الشركات الناشئة المشاركة."),
  },
  {
    id: 157, area: "program", item: "startups-competitions", form: "gate",
    q: t("Startup exhibition stands", "أجنحة عرض الشركات الناشئة"),
    note: t("Stands where startups exhibit their products on the floor.", "أجنحة تعرض فيها الشركات الناشئة منتجاتها في القاعة."),
  },
  {
    id: 158, area: "program", item: "startups-competitions", form: "gate",
    q: t("Startup showcase", "عرض الشركات الناشئة"),
    note: t("Selected startups demo their products on a showcase stage.", "شركات مختارة تعرض منتجاتها على مسرح عرض."),
  },
  {
    id: 159, area: "program", item: "startups-competitions", form: "gate",
    q: t("Impact startups showcase", "عرض شركات الأثر الناشئة"),
    note: t("A showcase for startups solving social and reconstruction problems.", "عرض للشركات التي تحل مشاكل اجتماعية ومشاكل الإعمار."),
  },
  {
    id: 160, area: "program", item: "startups-competitions", form: "gate",
    q: t("Hackathon", "الهاكاثون"),
    note: t("Developers build working solutions in a timed competition.", "مطورون يبنون حلولاً عاملة في مسابقة محددة الوقت."),
  },
  // ── Investors & networking ──
  {
    id: 161, area: "program", item: "investors-networking", form: "gate",
    q: t("Pre-scheduled investor-to-startup meetings", "لقاءات مجدولة مسبقاً بين المستثمرين والشركات الناشئة"),
    note: t("Meetings between investors and startups, booked before the summit.", "لقاءات بين المستثمرين والشركات الناشئة تُحجز قبل القمة."),
  },
  {
    id: 162, area: "program", item: "investors-networking", form: "gate",
    q: t("Investor-meets-investor meetings", "لقاءات المستثمرين ببعضهم"),
    note: t("Scheduled meetings where investors meet each other.", "لقاءات مجدولة يلتقي فيها المستثمرون ببعضهم."),
  },
  {
    id: 163, area: "program", item: "investors-networking", form: "gate",
    q: t("App-based curated matchmaking", "الربط المنسّق عبر التطبيق"),
    note: t("The app matches attendees and proposes meetings between them.", "التطبيق يطابق الحضور ويقترح اللقاءات بينهم."),
  },
  {
    id: 164, area: "program", item: "investors-networking", form: "gate",
    q: t("Meetup areas", "مناطق اللقاء"),
    note: t("Dedicated meetup areas on the exhibition floor, with a rolling meetup every 30 minutes.", "مناطق لقاء مخصصة في قاعة المعرض، بلقاءات متتابعة كل 30 دقيقة."),
  },
  {
    id: 165, area: "program", item: "investors-networking", form: "gate",
    q: t("Community and country meetups", "لقاءات المجتمعات والدول"),
    note: t("Meetups for communities, and for attendees from the same country.", "لقاءات للمجتمعات وللحضور من الدولة نفسها."),
  },
  {
    id: 166, area: "program", item: "investors-networking", form: "gate",
    q: t("Mentor hours", "ساعات الإرشاد"),
    note: t("Bookable one-to-one time with experienced experts.", "وقت فردي قابل للحجز مع خبراء ذوي خبرة."),
  },
  // ── Tracks ──
  {
    id: 167, area: "program", item: "tracks", form: "gate",
    q: t("AI track", "مسار الذكاء الاصطناعي"),
    note: t("A full track of sessions on artificial intelligence.", "مسار كامل من الجلسات حول الذكاء الاصطناعي."),
  },
  {
    id: 168, area: "program", item: "tracks", form: "gate",
    q: t("Fintech track", "مسار التقنية المالية"),
    note: t("A full track of sessions on financial technology.", "مسار كامل من الجلسات حول التقنية المالية."),
  },
  {
    id: 169, area: "program", item: "tracks", form: "gate",
    q: t("Energy, water and reconstruction technology track", "مسار تقنيات الطاقة والمياه وإعادة الإعمار"),
    note: t("A track on the technology of energy, water and rebuilding.", "مسار حول تقنيات الطاقة والمياه وإعادة الإعمار."),
  },
  {
    id: 170, area: "program", item: "tracks", form: "gate",
    q: t("Government and policy track", "مسار الحكومة والسياسات"),
    note: t("A track on government and policy for the tech sector.", "مسار حول الحكومة والسياسات لقطاع التقنية."),
  },
  {
    id: 171, area: "program", item: "tracks", form: "gate",
    q: t("Commerce and consumer track", "مسار التجارة والمستهلك"),
    note: t("A track on commerce and consumer businesses.", "مسار حول التجارة والأعمال الموجهة للمستهلك."),
  },
  {
    id: 172, area: "program", item: "tracks", form: "gate",
    q: t("Future of work track", "مسار مستقبل العمل"),
    note: t("A track on how work and jobs are changing.", "مسار حول تغيّر العمل والوظائف."),
  },
  // ── People programmes ──
  {
    id: 173, area: "program", item: "people-programmes", form: "gate",
    q: t("Developer programme", "برنامج المطورين"),
    note: t("A dedicated programme for developers and engineers.", "برنامج مخصص للمطورين والمهندسين."),
  },
  {
    id: 174, area: "program", item: "people-programmes", form: "gate",
    q: t("Women in Tech programme and lounge", "برنامج النساء في التقنية وصالتهن"),
    note: t("A programme and a lounge for women in technology.", "برنامج وصالة للنساء في التقنية."),
  },
  {
    id: 175, area: "program", item: "people-programmes", form: "gate",
    q: t("Students and young talent programme", "برنامج الطلاب والكفاءات الشابة"),
    note: t("A programme for students and young talent.", "برنامج للطلاب والكفاءات الشابة."),
  },
  {
    id: 176, area: "program", item: "people-programmes", form: "gate",
    q: t("Universities and research showcase", "عرض الجامعات والأبحاث"),
    note: t("Universities and research centres present their work.", "الجامعات ومراكز الأبحاث تعرض أعمالها."),
  },
  // ── Floor & exhibition ──
  {
    id: 177, area: "program", item: "floor-exhibition", form: "gate",
    q: t("Exhibition floor", "قاعة المعرض"),
    note: t("The main exhibition floor, where organisations present themselves.", "قاعة المعرض الرئيسية، حيث تعرض المنظمات نفسها."),
  },
  {
    id: 178, area: "program", item: "floor-exhibition", form: "gate",
    q: t("Country pavilions", "أجنحة الدول"),
    note: t("National pavilions for the participating countries.", "أجنحة وطنية للدول المشاركة."),
  },
  {
    id: 179, area: "program", item: "floor-exhibition", form: "gate",
    q: t("Partner stands and activations", "أجنحة الشركاء وفعالياتهم"),
    note: t("Stands and live activations run by partners and sponsors.", "أجنحة وفعاليات مباشرة يديرها الشركاء والرعاة."),
  },
  {
    id: 180, area: "program", item: "floor-exhibition", form: "gate",
    q: t("Food area and food trucks", "منطقة الطعام وعربات الطعام"),
    note: t("A food area with food trucks serving the attendees.", "منطقة طعام وعربات طعام تخدم الحضور."),
  },
  {
    id: 181, area: "program", item: "floor-exhibition", form: "gate",
    q: t("Investor lounge", "صالة المستثمرين"),
    note: t("A dedicated lounge where investors can meet and work.", "صالة مخصصة يلتقي فيها المستثمرون ويعملون."),
  },
  {
    id: 182, area: "program", item: "floor-exhibition", form: "gate",
    q: t("Startup lounge", "صالة الشركات الناشئة"),
    note: t("A dedicated lounge where startups can meet and work.", "صالة مخصصة تلتقي فيها الشركات الناشئة وتعمل."),
  },
  {
    id: 183, area: "program", item: "floor-exhibition", form: "gate",
    q: t("Media village and press conferences", "القرية الإعلامية والمؤتمرات الصحفية"),
    note: t("A media village with press conferences and interviews.", "قرية إعلامية بمؤتمرات صحفية ومقابلات."),
  },
  // ── Evening programme ──
  {
    id: 184, area: "program", item: "evening", form: "gate",
    q: t("Night Summit", "قمة الليل"),
    note: t("The official after-hours evening programme — also a revenue source for the exhibition, not just social.", "البرنامج المسائي الرسمي بعد ساعات المعرض — وهو أيضاً مصدر دخل للمعرض، لا مجرد فعالية اجتماعية."),
  },
  {
    id: 185, area: "program", item: "evening", form: "gate",
    q: t("Sponsored evening receptions", "حفلات الاستقبال المسائية برعاية الرعاة"),
    note: t("Evening receptions hosted by sponsors.", "حفلات استقبال مسائية يستضيفها الرعاة."),
  },
  // ── Made for Syria ──
  {
    id: 186, area: "program", item: "syria-activities", form: "gate",
    q: t("The one-window government pavilion", "جناح النافذة الواحدة الحكومي"),
    note: t("One government pavilion where companies handle their official matters in one place.", "جناح حكومي واحد تنجز فيه الشركات معاملاتها الرسمية في مكان واحد."),
  },
  {
    id: 187, area: "program", item: "syria-activities", form: "gate",
    q: t("Same-day company registration desk", "مكتب تسجيل الشركات في اليوم نفسه"),
    note: t("A desk inside the exhibition that registers a company on the same day.", "مكتب داخل المعرض يسجّل الشركة في اليوم نفسه."),
  },
  {
    id: 188, area: "program", item: "syria-activities", form: "gate",
    q: t("Government-to-company partnership meetings", "لقاءات الشراكة بين الحكومة والشركات"),
    note: t("Organised meetings to form partnerships between government and companies.", "لقاءات منظمة لبناء شراكات بين الحكومة والشركات."),
  },
  {
    id: 189, area: "program", item: "syria-activities", form: "gate",
    q: t("Syrian diaspora track and meetups", "مسار المغتربين السوريين ولقاءاتهم"),
    note: t("A track and meetups for the Syrian diaspora.", "مسار ولقاءات للمغتربين السوريين."),
  },
  {
    id: 190, area: "program", item: "syria-activities", form: "gate",
    q: t("Jobs fair with real on-site job interviews", "معرض وظائف بمقابلات عمل حقيقية في المكان"),
    note: t("A jobs fair where employers hold real job interviews on site.", "معرض وظائف تجري فيه الشركات مقابلات عمل حقيقية في المكان."),
  },

  // ══ AREA 4 — Marketing & Communication ══════════════════════════
  // ── Expected media team size (Ayham, 2026-12-28: first card of the section) ──
  {
    id: 197, area: "mcom", item: "team-size", form: "number", unit: "count",
    q: t("The expected size of the marketing and communications team?", "الحجم المتوقع لفريق التسويق والتواصل؟"),
  },
  // ── The Stories That Connect Us ──
  {
    id: 4, area: "mcom", item: "stories-connect", form: "preference",
    q: t("Which single message should lead every SYNC 2027 announcement?", "ما الرسالة الوحيدة التي يجب أن تتصدر كل إعلانات SYNC 2027؟"),
    options: opts(
      t("Access to Syria's founders and investors, in one place", "الوصول إلى رواد الأعمال المؤسسين في سوريا ومستثمريها في مكان واحد"),
      t("Syria is open for business and investment", "سوريا مفتوحة للأعمال والاستثمار"),
      t("Syrian talent, at home and worldwide, on one stage", "الكفاءات السورية في الداخل والعالم على مسرح واحد"),
    ),
  },
  {
    id: 60, area: "mcom", item: "stories-connect", form: "preference",
    q: t("SYNC's brand tone should be:", "نبرة هوية SYNC يجب أن تكون:"),
    options: opts(
      t("Bold and global: Syria on the world tech map", "جريئة وعالمية: سوريا على خريطة التقنية العالمية"),
      t("Warm and community-led: founders and diaspora together", "دافئة ومجتمعية: رواد الأعمال المؤسسون والمغتربون معاً"),
      t("Professional and business-first: deals, data and results", "احترافية وعملية أولاً: صفقات وبيانات ونتائج"),
    ),
  },
  // ── Start from local needs ──
  {
    id: 138, area: "mcom", item: "local-needs", form: "preference",
    q: t("SYNC's stories and content should start from:", "قصص SYNC ومحتواها يجب أن ينطلقا من:"),
    options: opts(
      t("Local needs: the problems Syrians live with, and the tech solving them", "الحاجات المحلية: المشاكل التي يعيشها السوريون والتقنية التي تحلها"),
      t("Global tech trends, localised for Syria", "اتجاهات التقنية العالمية، مُكيَّفة مع سوريا"),
      t("Diaspora success stories, brought home", "قصص نجاح المغتربين، تُعاد إلى الوطن"),
    ),
  },
  // ── Experts abroad with local peers ──
  {
    id: 75, area: "mcom", item: "experts-abroad", form: "open",
    q: t("Name diaspora networks or communities you can personally open doors to.", "اذكر شبكات أو مجتمعات المغتربين التي يمكنك شخصياً فتح الأبواب إليها."),
    hint: t("Free text: network / community name, country, and your connection to it.", "نص حر: اسم الشبكة / المجتمع، البلد، وعلاقتك بها."),
  },
  {
    id: 118, area: "mcom", item: "experts-abroad", form: "ranking",
    q: t("Headline speakers should also appear in:", "إضافة إلى حديثهم على المسرح، يجب أن يظهر المتحدثون الرئيسيون في:"),
    options: opts(
      t("A press conference / Q&A right after their talk", "مؤتمر صحفي وأسئلة وأجوبة بعد حديثهم مباشرة"),
      t("A recorded podcast/interview in the media studio", "بودكاست أو مقابلة مسجلة في الاستوديو الإعلامي"),
      t("Stage talk only", "حديث المسرح فقط"),
    ),
  },
  // ── Personal agenda per visitor ──
  {
    id: 139, area: "mcom", item: "personal-agenda", form: "preference",
    q: t("Every visitor's agenda at SYNC 2027 should be:", "أجندة كل زائر في SYNC 2027 يجب أن تكون:"),
    options: opts(
      t("Personal: built by the app from the visitor's role, sector and goals, updated live", "شخصية: يبنيها التطبيق من دور الزائر وقطاعه وأهدافه، وتُحدَّث مباشرة"),
      t("Personal but hand-built: the visitor picks sessions; the app only reminds", "شخصية لكن مبنية يدوياً: الزائر يختار الجلسات والتطبيق يذكّر فقط"),
      t("One standard agenda for everyone, printed and in the app", "أجندة موحدة واحدة للجميع، مطبوعة وفي التطبيق"),
    ),
  },
  // ── Impact Labs follow up for a year ──
  {
    id: 35, area: "mcom", item: "impact-labs", form: "threshold",
    q: t("How many deals or MoUs should be signed at SYNC for it to count as a success?", "كم صفقة أو مذكرة تفاهم يجب أن تُوقّع في SYNC لتُعدّ ناجحة؟"),
    options: opts(t("At least 10 deals / MoUs", "10 صفقات / مذكرات على الأقل"), t("At least 25 deals / MoUs", "25 صفقة / مذكرة على الأقل"), t("At least 50 deals / MoUs", "50 صفقة / مذكرة على الأقل")),
  },
  {
    id: 36, area: "mcom", item: "impact-labs", form: "threshold",
    q: t("How many signed deals or MoUs from SYNC meetings should there be by month 6?", "كم صفقة أو مذكرة موقعة من لقاءات SYNC يجب أن تكون بعد 6 أشهر؟"),
    options: opts(t("At least 3 by month 6", "3 على الأقل بعد 6 أشهر"), t("At least 8 by month 6", "8 على الأقل بعد 6 أشهر"), t("At least 15 by month 6", "15 على الأقل بعد 6 أشهر")),
    note: t("Counted only if reported back to SYNC by both sides.", "تُحتسب فقط إذا أبلغ عنها الطرفان لـ SYNC."),
  },
  {
    id: 37, area: "mcom", item: "impact-labs", form: "threshold",
    q: t("How many signed deals or MoUs from SYNC meetings should there be by month 12?", "كم صفقة أو مذكرة موقعة من لقاءات SYNC يجب أن تكون بعد 12 شهراً؟"),
    options: opts(t("At least 6 by month 12", "6 على الأقل بعد 12 شهراً"), t("At least 15 by month 12", "15 على الأقل بعد 12 شهراً"), t("At least 25 by month 12", "25 على الأقل بعد 12 شهراً")),
    note: t("Counted only if reported back to SYNC by both sides.", "تُحتسب فقط إذا أبلغ عنها الطرفان لـ SYNC."),
  },
  {
    id: 38, area: "mcom", item: "impact-labs", form: "preference",
    q: t("When should SYNC follow up on measuring the impact of the summit meetings?", "متى يجب أن تتابع SYNC قياس الأثر للقاءات القمة؟"),
    options: opts(
      t("No follow-up", "لا متابعة"),
      t("Every 3 months", "كل 3 أشهر"),
      t("Every 6 months", "كل 6 أشهر"),
    ),
  },
  {
    id: 39, area: "mcom", item: "impact-labs", form: "number", unit: "usd",
    q: t("The value of deals completed at SYNC for SYNC to count as a success:", "قيمة الصفقات المنجزة في SYNC لتُعتبر SYNC ناجحة:"),
    hint: t("Write the value you hope for.", "اكتب القيمة التي ترتجيها."),
  },
  {
    id: 99, area: "mcom", item: "impact-labs", form: "threshold",
    q: t("How many signed deals/MoUs in the priority sectors count as success?", "من الصفقات المعدودة في البطاقة 35، كم يجب أن يكون في القطاعات الثلاثة ذات الأولوية؟"),
    options: opts(
      t("At least one third", "الثلث على الأقل"),
      t("At least half", "النصف على الأقل"),
      t("No sector condition on deals", "بدون شرط قطاعي على الصفقات"),
    ),
  },
  // ── WIT ──
  {
    id: 22, area: "mcom", item: "wit", form: "target",
    q: t("What share of startup places should go to women-led startups?", "ما نسبة أماكن الشركات الناشئة التي يجب أن تذهب لشركات تقودها نساء؟"),
    options: opts(
      t("At least 10% of startup places", "10% من أماكن الشركات الناشئة على الأقل"),
      t("At least 20% of startup places", "20% من أماكن الشركات الناشئة على الأقل"),
      t("At least 35% of startup places", "35% من أماكن الشركات الناشئة وما فوق"),
    ),
  },
  {
    id: 125, area: "mcom", item: "wit", form: "preference",
    q: t("Women in tech at SYNC should be:", "إضافة إلى نسبة الشركات بقيادة نساء، يجب أن تكون “النساء في التقنية” في SYNC:"),
    options: opts(
      t("A programme: a women-in-tech pavilion, meetups and panels, in addition to the main stages", "برنامجاً: جناح للنساء في التقنية ولقاءات وجلسات، بالإضافة إلى المسارح الرئيسية"),
      t("Visibility only: women speakers and founders featured on main stages", "إبرازاً فقط: متحدثات ورائدات الأعمال المؤسسات على المسارح الرئيسية"),
      t("The share target is enough", "هدف النسبة يكفي"),
    ),
  },
  // ── Invitation & outreach (proposed item) ──
  {
    id: 100, area: "mcom", item: "invitation", form: "multi",
    q: t("SYNC 2027's invitation model should be:", "ما نموذج الدعوة في SYNC 2027؟"),
    options: opts(
      t("Mixed: curated invitations for guests of honour + open application for startups/attendees", "مزيج: دعوات منسقة لضيوف الشرف + طلبات مفتوحة للشركات والحضور"),
      t("Invitation-only, fully curated", "بدعوات فقط، منسق بالكامل"),
      t("Open: anyone can apply or buy a ticket", "مفتوح: أي شخص يمكنه التقديم أو شراء تذكرة"),
    ),
  },
  {
    id: 101, area: "mcom", item: "invitation", form: "multi",
    q: t("Invitations should be issued mainly by:", "باسم من تصدر الدعوات أساساً؟"),
    options: opts(
      t("SYNC and the host committee", "SYNC واللجنة المستضيفة"),
      t("Partners and enablers, each inviting their own networks", "الشركاء والمنظمات الداعمة، كلٌّ يدعو شبكته"),
      t("Government channels: ministries and embassies", "القنوات الحكومية: الوزارات والسفارات"),
    ),
  },
  {
    id: 102, area: "mcom", item: "invitation", form: "ranking",
    q: t("The main channel to reach international targets should be:", "القناة الأساسية للوصول إلى المستهدفين الدوليين:"),
    options: opts(
      t("Partner and diaspora networks carry the invitation on our behalf", "شبكات الشركاء والمغتربين تحمل الدعوة بالنيابة عنا"),
      t("Direct outreach by the SYNC team to named companies and people", "تواصل مباشر من فريق SYNC مع شركات وأشخاص بالاسم"),
      t("A public media campaign + open call", "حملة إعلامية عامة + دعوة مفتوحة"),
    ),
  },
  {
    id: 103, area: "mcom", item: "invitation", form: "preference",
    q: t("Invitations should go out in waves:", "توقيت موجات الدعوة؟"),
    hint: t("In line with your expectations for the size of the marketing and communications team.", "بما يتناسب مع توقعاتك لحجم فريق التسويق والتواصل"),
    options: opts(
      t("Three waves: anchor guests 9 months out, programme guests 6 months, open call 3 months", "ثلاث موجات: الضيوف الأساسيون قبل 9 أشهر، ضيوف البرنامج قبل 6، الدعوة المفتوحة قبل 3"),
      t("Two waves: invited guests 6 months out, open call 3 months", "موجتان: المدعوون قبل 6 أشهر، الدعوة المفتوحة قبل 3"),
      t("One wave: everyone 6 months out", "موجة واحدة: الجميع قبل 6 أشهر"),
    ),
  },
  { id: 106, area: "mcom", item: "invitation", form: "gate", q: t("Should SYNC run pre-summit events in diaspora and partner cities (e.g. Berlin, Dubai, Riyadh, Silicon Valley) to recruit guests and delegations?", "هل يجب أن تنظم SYNC فعاليات تمهيدية في مدن المغتربين والشركاء (برلين، دبي، الرياض، وادي السيليكون) لاستقطاب الضيوف والوفود؟") , note: t("Smaller SYNC events held before the summit in cities where the Syrian diaspora and partners live, to build interest and bring delegations and guests to Syria for the main event.", "فعاليات أصغر لـ SYNC تُقام قبل القمة في مدن المغتربين السوريين والشركاء، لبناء الاهتمام وجلب الوفود والضيوف إلى سوريا للحدث الرئيسي.") },

  // ══ AREA 5 — Operation ══════════════════════════════════════════
  // ── Two or three days? ──
  {
    id: 5, area: "operation", item: "days", form: "preference",
    q: t("Should SYNC keep the same dates every year, so it enters international summit calendars?", "هل يجب أن تحافظ SYNC على المواعيد نفسها كل سنة لتدخل تقويم القمم الدولية؟"),
    options: opts(
      t("Yes — same dates every year", "نعم — المواعيد نفسها كل سنة"),
      t("Same quarter every year, exact dates flexible", "الربع نفسه كل سنة، والتواريخ الدقيقة مرنة"),
      t("No — choose the best window each year", "لا — اختيار أفضل فترة كل سنة"),
    ),
  },
  {
    id: 7, area: "operation", item: "days", form: "preference",
    q: t("In which quarter should SYNC 2027 be held?", "في أي ربع من السنة يجب أن تُقام SYNC 2027؟"),
    options: opts(
      t("Q2 2027 (April–June)", "الربع الثاني 2027 (نيسان–حزيران)"),
      t("Q3 2027 (July–September)", "الربع الثالث 2027 (تموز–أيلول)"),
      t("Q4 2027 (October–December)", "الربع الرابع 2027 (تشرين الأول–كانون الأول)"),
    ),
  },
  {
    id: 8, area: "operation", item: "days", form: "preference",
    q: t("How many days should SYNC 2027 run?", "كم يوماً يجب أن تستمر SYNC 2027؟"),
    options: opts(t("1 day", "يوم واحد"), t("2 days", "يومان"), t("3 days", "3 أيام")),
  },
  // ── Citywide venues (After Party)? ──
  {
    id: 6, area: "operation", item: "citywide", form: "preference",
    q: t("Which city hosts SYNC 2027?", "ما المدينة التي تستضيف SYNC 2027؟"),
    options: opts(
      t("Damascus", "دمشق"),
      t("Aleppo", "حلب"),
      t("Another Syrian city", "مدينة سورية أخرى"),
    ),
  },
  {
    id: 41, area: "operation", item: "citywide", form: "preference",
    q: t("What venue type should SYNC 2027 use?", "ما نوع المكان الذي يجب أن تستخدمه SYNC 2027؟"),
    options: opts(
      t("Convention centre", "مركز مؤتمرات"),
      t("Hotel complex", "مجمع فندقي"),
      t("Indoor–outdoor hybrid", "مزيج داخلي وخارجي"),
    ),
  },
  {
    id: 42, area: "operation", item: "citywide", form: "preference",
    q: t("Venue capacity should be:", "سعة المكان يجب أن تكون:"),
    options: opts(
      t("Matched to expected guests (little headroom)", "مطابقة للحضور المتوقع (هامش صغير)"),
      t("Expected guests + 50% headroom", "الحضور المتوقع + 50% هامش"),
      t("The largest available venue, regardless of expected guests", "أكبر مكان متاح بغض النظر عن الحضور المتوقع"),
    ),
    note: t("Absolute capacity follows from the guest number plus this headroom — it is not voted separately.", "السعة المطلقة تُشتق من عدد الضيوف زائد هذا الهامش — لا تُصوَّت منفصلاً."),
  },
  {
    id: 69, area: "operation", item: "team", form: "number", unit: "count",
    q: t("Full-time team size 30 days before the summit?", "حجم الفريق المتفرغ قبل القمة بـ30 يوماً؟"),
    note: t("The ramp before this point is set in the operating plan, not voted.", "التدرج قبل هذه النقطة يُحدد في خطة التشغيل، لا بالتصويت."),
  },
  // ── Summit, exhibition or job fair? ──
  { id: 1, area: "operation", item: "summit-type", form: "gate", notPossible: true, q: t("Summit scale — a summit planned at the size set in this area", "حجم القمة — قمة مخططة بالحجم المحدد في هذا القسم") , note: t("SYNC planned as a full-scale international summit: thousands of guests, several stages and a full exhibition, not a small conference.", "SYNC مخططة كقمة دولية كاملة الحجم: آلاف الضيوف ومسارح متعددة ومعرض كامل، لا كمؤتمر صغير.") },
  { id: 2, area: "operation", item: "summit-type", form: "gate", q: t("Neutral and open stage", "مسرح محايد ومفتوح") , note: t("A stage where speakers of all backgrounds and viewpoints can present, with no politics on stage, and without the stage belonging to any one side or sponsor.", "مسرح يستطيع فيه المتحدثون من كل الخلفيات ووجهات النظر أن يعرضوا، دون أي سياسة على المسرح، ودون أن ينتمي المسرح إلى طرف أو راعٍ واحد.") },
  {
    id: 9, area: "operation", item: "summit-type", form: "target",
    q: t("How many in-person guests should SYNC 2027 plan for?", "كم عدد الحضور المباشر الذي يجب أن تخطط له SYNC 2027؟"),
    options: opts(t("At least 5,000 guests", "5,000 ضيف على الأقل"), t("At least 10,000 guests", "10,000 ضيف على الأقل"), t("At least 15,000 guests", "15,000 ضيف على الأقل")),
  },
  // ── Budget and sponsor timing? CRM @ Fundraising Team & Setup ──
  {
    id: 54, area: "operation", item: "budget", form: "number", unit: "usd",
    q: t("What total budget should SYNC 2027 plan on?", "ما الميزانية الكلية التي يجب أن تخطط لها SYNC 2027؟"),
  },
  {
    id: 55, area: "operation", item: "budget", form: "ranking",
    q: t("The largest share of funding should come from:", "أكبر حصة من التمويل يجب أن تأتي من:"),
    options: opts(t("Sponsors", "الرعاة"), t("Ticket sales", "مبيعات التذاكر"), t("Partners and government", "الشركاء والحكومة")),
  },
  {
    id: 56, area: "operation", item: "budget", form: "target",
    q: t("What share of the budget should be spent inside Syria?", "ما نسبة الميزانية التي يجب أن تُنفق داخل سوريا؟"),
    options: opts(
      t("At least 50% spent inside Syria", "50% تُنفق داخل سوريا على الأقل"),
      t("At least 70% spent inside Syria", "70% تُنفق داخل سوريا على الأقل"),
      t("At least 90% spent inside Syria", "90% تُنفق داخل سوريا على الأقل"),
    ),
  },
  {
    id: 57, area: "operation", item: "budget", form: "target",
    q: t("How many paying sponsors should SYNC target?", "كم عدد الرعاة الدافعين الذين يجب أن تستهدفهم SYNC؟"),
    options: opts(t("At least 10 sponsors", "10 رعاة على الأقل"), t("At least 20 sponsors", "20 راعياً على الأقل"), t("At least 30 sponsors", "30 راعياً على الأقل")),
  },
  // ── What's Success like ──
  {
    id: 30, area: "operation", item: "success", form: "threshold",
    q: t("How many investor meetings must each founder hold for SYNC to count as a success?", "كم لقاءً مع مستثمرين يجب أن يعقده كل رائد أعمال مؤسس لتُعدّ SYNC ناجحة؟"),
    options: opts(
      t("At least 2 meetings per founder", "لقاءان لكل رائد أعمال مؤسس على الأقل"),
      t("At least 3 meetings per founder", "3 لقاءات لكل رائد أعمال مؤسس على الأقل"),
      t("At least 5 meetings per founder", "5 لقاءات لكل رائد أعمال مؤسس على الأقل"),
    ),
    note: t("The total number of meetings is computed from this answer — it is not voted separately.", "العدد الكلي للقاءات يُحسب من هذه الإجابة — لا يُصوَّت عليه منفصلاً."),
  },
  {
    id: 117, area: "operation", item: "success", form: "target",
    q: t("How many accredited media should SYNC 2027 target?", "ما هدف الإعلاميين المعتمدين؟"),
    options: opts(t("At least 50 media", "50 إعلامياً على الأقل"), t("At least 100 media", "100 إعلامي على الأقل"), t("At least 200 media", "200 إعلامي على الأقل")),
  },
  {
    id: 119, area: "operation", item: "success", form: "target",
    q: t("How many speakers should SYNC 2027 target in total?", "ما هدف عدد المتحدثين الإجمالي؟"),
    options: opts(t("At least 80 speakers", "80 متحدثاً على الأقل"), t("At least 150 speakers", "150 متحدثاً على الأقل"), t("At least 250 speakers", "250 متحدثاً على الأقل")),
  },
  // ── Venue & guest experience (proposed item) ──
  { id: 40, area: "operation", item: "venue-experience", form: "gate", q: t("Dedicated lounges", "صالات مخصصة") , note: t("Separate comfortable spaces at the venue, each for a specific group — startups, investors, VIPs and partners — to meet, talk and work away from the exhibition floor.", "مساحات مريحة منفصلة في المكان، كل واحدة لمجموعة محددة: الشركات الناشئة والمستثمرون وكبار الضيوف والشركاء، للقاء والحديث والعمل بعيداً عن قاعة المعرض.") },
  {
    id: 43, area: "operation", item: "venue-experience", form: "preference",
    q: t("Main-stage production level?", "مستوى إنتاج المسرح الرئيسي؟"),
    options: opts(
      t("Flagship: full LED wall, broadcast lighting", "رائد: جدار LED كامل وإضاءة بث"),
      t("Professional: LED backdrop, standard lighting", "احترافي: خلفية LED وإضاءة عادية"),
      t("Simple: projection screens, basic lighting", "بسيط: شاشات عرض وإضاءة أساسية"),
    ),
  },
  {
    id: 44, area: "operation", item: "venue-experience", form: "preference",
    q: t("Guest experience standard?", "مستوى تجربة الحضور؟"),
    options: opts(
      t("Full service: meals, lounges and concierge included", "خدمة كاملة: وجبات وصالات وخدمة مرافقة"),
      t("Core service: coffee breaks, water and seating areas", "خدمة أساسية: استراحات قهوة وماء ومناطق جلوس"),
      t("Self-service: food trucks and paid catering on site", "خدمة ذاتية: عربات طعام وضيافة مدفوعة في الموقع"),
    ),
  },
  {
    id: 45, area: "operation", item: "venue-experience", form: "preference",
    q: t("SYNC should cover hotel and transfers for:", "يجب أن تغطي SYNC الفنادق والتنقلات لـ:"),
    options: opts(
      t("VIPs and speakers", "كبار الضيوف والمتحدثين"),
      t("Speakers only", "المتحدثين فقط"),
      t("Neither — guests arrange their own; SYNC negotiates rates", "لا أحد — الحضور يرتبون بأنفسهم وSYNC تتفاوض على الأسعار"),
    ),
  },
  {
    id: 46, area: "operation", item: "venue-experience", form: "preference",
    q: t("Investor lounge entry should be limited to:", "دخول صالة المستثمرين يجب أن يقتصر على:"),
    options: opts(
      t("Accredited investors only", "المستثمرين المعتمدين فقط"),
      t("Investors + founders with a booked meeting", "المستثمرين + رواد الأعمال المؤسسين الذين لديهم لقاء محجوز"),
      t("Investors + all founders", "المستثمرين + كل رواد الأعمال المؤسسين"),
    ),
  },
  {
    id: 47, area: "operation", item: "venue-experience", form: "preference",
    q: t("Step-free access should cover:", "الوصول بدون درجات يجب أن يغطي:"),
    options: opts(
      t("All halls and stages", "كل القاعات والمسارح"),
      t("All public halls (backstage excepted)", "كل القاعات العامة (عدا الكواليس)"),
      t("Main halls and meeting rooms", "القاعات الرئيسية وقاعات اللقاءات"),
    ),
  },
  {
    id: 48, area: "operation", item: "venue-experience", form: "preference",
    q: t("Prayer and family provision at the venue?", "تجهيزات الصلاة والعائلة في المكان؟"),
    options: opts(
      t("Prayer rooms + family room with childcare corner", "غرف صلاة + غرفة عائلات مع ركن رعاية أطفال"),
      t("Prayer rooms only", "غرف صلاة فقط"),
      t("One shared quiet room", "غرفة هدوء مشتركة واحدة"),
    ),
  },
  {
    id: 49, area: "operation", item: "venue-experience", form: "preference",
    q: t("SYNC's waste standard should be:", "معيار النفايات في SYNC يجب أن يكون:"),
    options: opts(
      t("Plastic-free and paperless (digital-first)", "بدون بلاستيك وبدون ورق (رقمي أولاً)"),
      t("Plastic-free, printed essentials only", "بدون بلاستيك، ومطبوعات أساسية فقط"),
      t("Standard event practice, recycling bins provided", "ممارسة الفعاليات العادية مع حاويات إعادة تدوير"),
    ),
  },
  {
    id: 195, area: "operation", item: "venue-experience", form: "multi",
    q: t("Exhibition entrances should include:", "مداخل المعرض يجب أن تشمل:"),
    options: [
      t("A main entrance for everyone", "مدخل رئيسي للجميع"),
      t("A separate entrance for VIPs", "مدخل خاص لكبار الشخصيات"),
      t("A separate entrance for exhibitors", "مدخل خاص للعارضين"),
      t("A separate entrance for speakers and media", "مدخل خاص للمتحدثين والإعلام"),
    ],
  },
  {
    id: 196, area: "operation", item: "venue-experience", form: "multi",
    q: t("Badge scanners should be placed at:", "ماسحات الشارات يجب أن تكون عند:"),
    options: opts(
      t("The entrances", "المداخل"),
      t("The lounge entrances", "مداخل الصالات"),
      t("The meetup areas", "مناطق اللقاءات"),
    ),
  },

  {
    id: 206, area: "operation", item: "venue-experience", form: "preference",
    q: t("Should SYNC provide soundproof internet meeting booths?", "هل يجب أن توفّر SYNC كبائن اجتماعات معزولة ومتصلة بالإنترنت؟"),
    options: [
      t("Not needed", "غير ضروري"),
      t("2 booths", "كبينتان"),
      t("4 booths", "4 كبائن"),
      t("6 booths", "6 كبائن"),
    ],
    note: t("Small enclosed booths inside the venue where a guest can take an online call or meeting in quiet, away from the exhibition noise.", "كبائن صغيرة مغلقة داخل المكان، يدخلها الضيف ليجري مكالمة أو اجتماعاً عبر الإنترنت بهدوء، بعيداً عن ضجيج المعرض."),
  },
  // ── Host infrastructure & readiness (proposed item) ──
  {
    id: 107, area: "operation", item: "infrastructure", form: "preference",
    q: t("Venue internet for streaming and the app must be guaranteed by:", "من يضمن الاتصال؟"),
    options: opts(
      t("A contracted telecom partner, with a written SLA and a backup link", "شريك اتصالات متعاقد، باتفاق مستوى خدمة مكتوب وخط احتياطي"),
      t("The venue's own infrastructure, tested before signing", "بنية المكان نفسه، تُختبر قبل التوقيع"),
      t("A government guarantee via the telecom ministry", "ضمان حكومي عبر وزارة الاتصالات"),
    ),
  },
  {
    id: 108, area: "operation", item: "infrastructure", form: "target",
    q: t("The connectivity standard SYNC should contract for is:", "المعيار الأدنى للاتصال في المكان:"),
    options: opts(
      t("Full: every stage streamed live + app and meetings running for all guests", "كامل: بث مباشر لكل المسارح + التطبيق واللقاءات لكل الحضور"),
      t("Core: main stage streamed live + app running; other stages recorded", "أساسي: بث المسرح الرئيسي + التطبيق؛ وبقية المسارح تُسجل"),
      t("Basic: app and meetings only; streams published after", "أساسي أدنى: التطبيق واللقاءات فقط؛ والبث يُنشر لاحقاً"),
    ),
  },
  {
    id: 109, area: "operation", item: "infrastructure", form: "preference",
    q: t("Power backup for stages, streams and the media centre should be:", "احتياط الطاقة للمسارح والبث والمركز الإعلامي؟"),
    options: opts(
      t("Full backup: generators/UPS sized for the whole venue, tested under load", "احتياط كامل: مولدات وبطاريات بحجم المكان كله، مختبرة تحت الحمل"),
      t("Critical-only backup: stages, stream and media centre", "احتياط للحرج فقط: المسارح والبث والمركز الإعلامي"),
      t("Venue standard, no special provision", "معيار المكان العادي بدون تجهيز خاص"),
    ),
  },
  {
    id: 110, area: "operation", item: "infrastructure", form: "preference",
    q: t("The media centre at SYNC 2027 should be:", "ما نطاق المركز الإعلامي في SYNC 2027؟"),
    options: opts(
      t("Full media village: press workroom, interview/podcast studio, broadcast positions, accreditation desk", "قرية إعلامية كاملة: قاعة عمل للصحافة، استوديو مقابلات وبودكاست، مواقع بث، مكتب اعتماد"),
      t("Press workroom + interview rooms", "قاعة عمل للصحافة + غرف مقابلات"),
      t("A press desk only", "مكتب صحافة فقط"),
    ),
  },
  {
    id: 111, area: "operation", item: "infrastructure", form: "preference",
    q: t("Live production (cameras, broadcast crew, streaming engineers) should come from:", "من ينتج البث؟"),
    options: opts(
      t("A contracted professional broadcast partner", "شريك بث احترافي متعاقد"),
      t("Syrian media partners and national broadcasters", "شركاء إعلام سوريون والبث الوطني"),
      t("A mixed crew: partner leads, Syrian teams shadow and learn", "طاقم مختلط: الشريك يقود والفرق السورية ترافق وتتعلم"),
    ),
  },
  {
    id: 112, area: "operation", item: "infrastructure", form: "preference",
    q: t("Mobile coverage for thousands of guests should be secured by:", "كيف تُؤمّن تغطية الجوال لآلاف الضيوف؟"),
    options: opts(
      t("Temporary capacity from Syrian operators at the venue + visitor SIM/eSIM at arrival", "سعة مؤقتة من المشغلين السوريين في المكان + شريحة زائر عند الوصول"),
      t("Venue Wi-Fi only, operators informed", "واي فاي المكان فقط مع إعلام المشغلين"),
      t("No special provision", "بدون تجهيز خاص"),
    ),
  },
  {
    id: 113, area: "operation", item: "infrastructure", form: "preference",
    q: t("Foreign guests' payment basics (cards, cash, currency) should be handled by:", "كيف تُدار أساسيات دفع الضيوف الأجانب (بطاقات، نقد، عملة)؟"),
    options: opts(
      t("A summit payment solution: prepaid summit card/app wallet + card acceptance at venue vendors", "حل دفع للقمة: بطاقة قمة مسبقة الدفع أو محفظة تطبيق + قبول بطاقات لدى بائعي المكان"),
      t("Cash points and exchange desks at the venue, guidance in the app", "نقاط نقد وصرف في المكان وإرشاد في التطبيق"),
      t("Guests arrange their own", "الضيوف يدبرون أنفسهم"),
    ),
  },
  {
    id: 114, area: "operation", item: "infrastructure", form: "preference",
    q: t("Infrastructure readiness should be proven by:", "متى يجب إثبات الجاهزية لا وعدها؟"),
    options: opts(
      t("A full load test 30 days before: stream, app, power failure drill", "اختبار حمل كامل قبل 30 يوماً: بث وتطبيق وتدريب على انقطاع الكهرباء"),
      t("A technical rehearsal 7 days before", "بروفة تقنية قبل 7 أيام"),
      t("Provider assurances are enough", "تكفي تأكيدات المزودين"),
    ),
  },
  // ── Tickets & pricing (proposed item) ──
  {
    id: 58, area: "operation", item: "tickets", form: "preference",
    q: t("Ticket type for the public?", "نوع التذاكر للجمهور؟"),
    options: opts(
      t("Invite-only", "بدعوات فقط"),
      t("Paid public tickets", "تذاكر عامة مدفوعة"),
      t("Mixed: invited guests + paid public tickets", "مزيج: ضيوف مدعوون + تذاكر عامة مدفوعة"),
    ),
  },
  {
    id: 130, area: "operation", item: "tickets", form: "multi",
    q: t("Besides the general ticket, what other registration packages should there be?", "بالإضافة للتذاكر العامة، ماهي باقات التسجيل الأخرى؟"),
    options: [
      t("A VIP tier (lounges, catering, hosted meetings) + free accredited investor/media passes", "فئة كبار ضيوف (صالات وضيافة ولقاءات مستضافة) + بطاقات مجانية للمستثمرين والإعلاميين المعتمدين"),
      t("A VIP tier only", "فئة كبار ضيوف فقط"),
      t("One ticket type for everyone", "نوع تذكرة واحد للجميع"),
      t("Student package", "باقة الطلاب"),
      t("Company package", "باقة الشركات"),
      t("Founder package", "باقة رواد الأعمال المؤسسين"),
      t("Investor package", "باقة المستثمرين"),
      t("Government institutions package", "باقة المؤسسات الحكومية"),
      t("Media package", "باقة الإعلاميين"),
    ],
  },

  {
    id: 59, area: "operation", item: "tickets", form: "matrix",
    q: t("Standard public ticket price?", "سعر التذكرة العامة العادية؟"),
    matrixRows: [
      t("Students", "طلاب"),
      t("Companies", "شركات"),
      t("Founders", "رواد الأعمال المؤسسين"),
      t("Investors", "مستثمرون"),
      t("Government institutions", "مؤسسات حكومية"),
      t("Media", "إعلاميون"),
      t("General public", "الجمهور العام"),
    ],
    matrixCols: [20, 50, 100, 150, 250, 500, 1000],
    matrixExtraCols: [t("By invitation", "دعوات"), t("Free", "مجاناً")],
  },  // ── Team, leadership & volunteers (proposed item) ──
  { id: 64, area: "operation", item: "team", form: "gate", q: t("Volunteer programme", "برنامج المتطوعين") , note: t("Trained volunteers who help run the summit on the ground: guiding guests, staffing desks and stages, and supporting the team during the event days.", "متطوعون مدرَّبون يساعدون في تشغيل القمة على الأرض: إرشاد الضيوف وتغطية المكاتب والمسارح ودعم الفريق خلال أيام الحدث.") },
  {
    id: 207, area: "operation", item: "team", form: "preference",
    q: t("When should the volunteers' training start?", "متى يجب أن يبدأ تدريب المتطوعين؟"),
    options: [
      t("Two months before the summit", "قبل القمة بشهرين"),
      t("One month before the summit", "قبل القمة بشهر"),
      t("Two weeks before the summit", "قبل القمة بأسبوعين"),
      t("During the summit days, as short on-site training", "خلال أيام القمة، كتدريب سريع في الموقع"),
    ],
    note: t("Training the volunteers for their roles — reception, guiding guests, helping in the halls and organising — so every volunteer knows their task before the guests arrive.", "تدريب المتطوعين على أدوارهم: الاستقبال وإرشاد الضيوف والمساعدة في القاعات والتنظيم، حتى يعرف كل متطوع مهمته قبل وصول الضيوف."),
  },
  {
    id: 67, area: "operation", item: "team", form: "multi",
    q: t("Besides SYNC's management, should there be an expanded host committee?", "بالإضافة لإدارة SYNC، هل يوجد لجنة مستضيفة موسعة؟"),
    options: [
      t("Ministry of Communications", "وزارة الاتصالات"),
      t("Ministry of Foreign Affairs", "وزارة الخارجية"),
      t("Damascus University", "جامعة دمشق"),
      t("The Investment Authority", "هيئة الاستثمار"),
      t("Ministry of Expatriates", "وزارة المغتربين"),
      t("Certain embassies", "سفارات معينة"),
      t("Founding entrepreneurs", "رواد الأعمال المؤسسون"),
      t("Private universities", "جامعات خاصة"),
      t("Sponsors", "الرعاة"),
    ],
    note: t("An expanded committee that supports SYNC's management with hosting, official relations and opening doors to the participating bodies.", "لجنة موسعة تدعم إدارة SYNC في الاستضافة والعلاقات الرسمية وفتح الأبواب أمام الجهات المشاركة."),
  },
  {
    id: 68, area: "operation", item: "team", form: "preference",
    q: t("Final decisions on SYNC should rest with:", "القرارات النهائية في SYNC يجب أن تكون بيد:"),
    options: opts(
      t("The host committee chair + a small executive board (7)", "رئيس اللجنة المستضيفة + مجلس تنفيذي صغير (7)"),
      t("The full host committee, by vote", "اللجنة المستضيفة كاملة بالتصويت"),
      t("The executive team, with the committee advising", "الفريق التنفيذي، واللجنة مستشارة"),
    ),
  },
  {
    id: 70, area: "operation", item: "team", form: "target",
    q: t("Where should the core executive team be based?", "أين يجب أن يتمركز الفريق التنفيذي الأساسي؟"),
    options: opts(
      t("Based inside Syria", "متمركز داخل سوريا"),
      t("Based outside Syria", "متمركز خارج سوريا"),
      t("Hybrid: part inside Syria, part outside Syria", "هجين: جزء داخل سوريا وجزء خارجها"),
    ),
    note: t("Answer this before the two salary cards — salary follows location. You cannot pay someone living in America a Syria salary.", "أجب عن هذا قبل بطاقتي الراتب — الراتب يتبع الموقع. لا يمكن دفع راتب سوريا لمن يعيش في أمريكا."),
  },
  {
    id: 71, area: "operation", item: "team", form: "number", unit: "usdMonth",
    q: t("Average monthly salary for team members based inside Syria?", "متوسط الراتب الشهري لأعضاء الفريق المتمركزين داخل سوريا؟"),
    note: t("The average monthly salary, in US dollars, for team members based inside Syria — the location question comes earlier in this section.", "متوسط الراتب الشهري بالدولار الأمريكي لأعضاء الفريق المتمركزين داخل سوريا — وسؤال الموقع يأتي قبل هذا في هذا القسم."),
  },
  {
    id: 72, area: "operation", item: "team", form: "number", unit: "usdMonth",
    q: t("Average monthly salary for team members based outside Syria?", "متوسط الراتب الشهري لأعضاء الفريق المتمركزين خارج سوريا؟"),
    note: t("The average monthly salary, in US dollars, for team members based outside Syria, where living costs are higher.", "متوسط الراتب الشهري بالدولار الأمريكي لأعضاء الفريق المتمركزين خارج سوريا، حيث كلفة المعيشة أعلى."),
  },
  {
    id: 73, area: "operation", item: "team", form: "number", unit: "count",
    q: t("How many volunteers should SYNC recruit and train?", "كم عدد المتطوعين الذين يجب أن تستقطبهم SYNC وتدربهم؟"),
  },
  {
    id: 76, area: "operation", item: "team", form: "open",
    q: t("Nominate up to 3 people or institutions for the host committee.", "رشّح حتى 3 أشخاص أو مؤسسات للجنة المستضيفة."),
    hint: t("Free text: name, institution, and why them — in one line each.", "نص حر: الاسم والمؤسسة والسبب — في سطر واحد لكل ترشيح."),
  },

  // ══ AREA 6 — Impact Measurement & KPIs (added 2026-12-28, from the approved proposal document) ══
  {
    id: 198, area: "impact", item: "define-success", form: "ranking",
    q: t("Rank SYNC 2027's goals — what should count most when we judge whether SYNC succeeded?", "رتّب أهداف SYNC 2027 — ما الذي يجب أن يهمّ أكثر عندما نحكم إن كانت SYNC ناجحة؟"),
    options: [
      t("Jobs created for Syrian talent", "وظائف تُخلق للكفاءات السورية"),
      t("Deals and partnerships signed", "صفقات وشراكات تُوقَّع"),
      t("Investment raised by Syrian startups", "استثمارات تجمعها الشركات الناشئة السورية"),
      t("Syria seen internationally as a tech destination", "سوريا تُرى دولياً كوجهة تقنية"),
      t("A community that stays active after the summit", "مجتمع يبقى نشطاً بعد القمة"),
    ],
  },
  {
    id: 199, area: "impact", item: "real-outcomes", form: "preference",
    q: t("How many jobs should actually be filled within 12 months of SYNC, through connections made at SYNC, for SYNC to be considered successful?", "كم وظيفة يجب أن تُشغل فعلياً خلال 12 شهراً من SYNC، عبر علاقات نشأت في SYNC، لتُعتبر SYNC ناجحة؟"),
    options: opts(
      t("At least 250 jobs filled", "على الأقل 250 وظيفة تُشغل"),
      t("At least 500 jobs filled", "على الأقل 500 وظيفة تُشغل"),
      t("At least 1,000 jobs filled", "على الأقل 1000 وظيفة تُشغل"),
    ),
  },
  {
    id: 200, area: "impact", item: "real-outcomes", form: "preference",
    q: t("What share of the curated 1-to-1 meetings at SYNC should lead to a real second meeting within 90 days?", "ما نسبة اللقاءات الفردية المنظّمة في SYNC التي يجب أن تؤدي إلى لقاء ثانٍ حقيقي خلال 90 يوماً؟"),
    options: opts(
      t("At least 10%", "على الأقل 10%"),
      t("At least 20%", "على الأقل 20%"),
      t("At least 30%", "على الأقل 30%"),
    ),
  },
  {
    id: 201, area: "impact", item: "real-outcomes", form: "preference",
    q: t("How much funding should startups raise within 12 months of SYNC, from investors they first met at SYNC, for SYNC to be considered successful?", "كم تمويل يجب أن تجمعه الشركات الناشئة خلال 12 شهراً من SYNC، من مستثمرين التقتهم أول مرة في SYNC، لتُعتبر SYNC ناجحة؟"),
    options: opts(
      t("At least $1 million in total", "على الأقل مليون دولار بالمجموع"),
      t("At least $5 million in total", "على الأقل 5 ملايين دولار بالمجموع"),
      t("At least $10 million in total", "على الأقل 10 ملايين دولار بالمجموع"),
    ),
  },
  {
    id: 202, area: "impact", item: "valued-and-present", form: "preference",
    q: t("What share of attendees should say they would attend SYNC again and recommend it to a colleague?", "ما نسبة الحضور الذين يجب أن يقولوا إنهم سيحضرون SYNC مجدداً ويوصون بها زميلاً لهم؟"),
    options: opts(
      t("At least 70%", "على الأقل 70%"),
      t("At least 80%", "على الأقل 80%"),
      t("At least 90%", "على الأقل 90%"),
    ),
  },
  {
    id: 203, area: "impact", item: "valued-and-present", form: "preference",
    q: t("What share of SYNC attendees should come from outside Syria?", "ما نسبة حضور SYNC الذين يجب أن يأتوا من خارج سوريا؟"),
    options: opts(
      t("At least 15%", "على الأقل 15%"),
      t("At least 25%", "على الأقل 25%"),
      t("At least 35%", "على الأقل 35%"),
    ),
  },
  {
    id: 204, area: "impact", item: "tracking-reporting", form: "preference",
    q: t("For how long after the summit should SYNC keep measuring the impact of the meetings and connections made at SYNC?", "لأي مدة بعد القمة يجب أن تستمر SYNC في قياس أثر اللقاءات والعلاقات التي نشأت فيها؟"),
    options: opts(
      t("6 months after the summit", "6 أشهر بعد القمة"),
      t("12 months after the summit", "12 شهراً بعد القمة"),
      t("24 months after the summit", "24 شهراً بعد القمة"),
    ),
  },
  {
    id: 205, area: "impact", item: "tracking-reporting", form: "multi",
    q: t("Which impact results should SYNC publish publicly after the summit?", "ما نتائج الأثر التي يجب أن تنشرها SYNC علناً بعد القمة؟"),
    options: [
      t("Jobs filled through SYNC", "الوظائف التي شُغلت عبر SYNC"),
      t("Deals signed and funding raised", "الصفقات الموقعة والتمويل المجموع"),
      t("Attendance and international share", "الحضور والنسبة الدولية"),
      t("Attendee satisfaction score", "درجة رضا الحضور"),
      t("Nothing — keep results internal only", "لا شيء — إبقاء النتائج داخلية فقط"),
    ],
  },

  // ══ AREA 6 — Next steps ═════════════════════════════════════════
  // ── Idea: SYNC portal as event app ──
  {
    id: 140, area: "next", item: "portal", form: "preference",
    q: t("The SYNC portal should be:", "بوابة SYNC يجب أن تكون:"),
    options: opts(
      t("A year-round portal — jobs, community, content — with the summit as its biggest moment", "بوابة على مدار السنة — وظائف ومجتمع ومحتوى — والقمة لحظتها الأكبر"),
      t("The summit app only: live before and during the event, dormant after", "تطبيق القمة فقط: حي قبل الفعالية وخلالها، وخامل بعدها"),
      t("Both, phased: summit app for 2027, growing into the year-round portal after", "كلاهما على مراحل: تطبيق قمة لـ2027، ثم ينمو ليصبح البوابة الدائمة بعدها"),
    ),
  },
  // ── Stakeholder commitments (proposed item) ──
  {
    id: 77, area: "next", item: "commitments", form: "commitment",
    q: t("What will you / your institution contribute to SYNC 2027?", "ما الذي ستقدمه أنت / مؤسستك إلى SYNC 2027؟"),
    hint: t("For example: sponsor, bring investors, host a track or clinic, speak, open government doors, media partnership, venue or services in kind. Write only what you can actually deliver.", "مثال: رعاية، جلب مستثمرين، استضافة مسار أو عيادة، التحدث، فتح أبواب حكومية، شراكة إعلامية، مكان أو خدمات عينية. اكتب فقط ما يمكنك تقديمه فعلياً."),
  },
];

export const CARD_MAP: ReadonlyMap<number, CardDef> = new Map(CARDS.map((c) => [c.id, c]));
export const AREA_MAP: ReadonlyMap<string, AreaDef> = new Map(AREAS.map((a) => [a.id, a]));
export const ITEM_MAP: ReadonlyMap<string, ItemDef> = new Map(ITEMS.map((i) => [i.id, i]));

/** Cards of one area, grouped under their mind-map items, in document order. */
export function areaGroups(areaId: string): { item: ItemDef; cards: CardDef[] }[] {
  return ITEMS.filter((i) => i.area === areaId)
    .map((item) => ({ item, cards: CARDS.filter((c) => c.item === item.id) }))
    .filter((g) => g.cards.length > 0);
}

/** Detail cards skipped for a stakeholder who votes this gate "Not needed". */
export const GATE_SKIPS: Record<number, number[]> = {
  40: [46],
  63: [65, 66],
  64: [73],
};

/** The options a card presents, in order. Gate cards share one set. */
export function cardOptions(card: CardDef): BiText[] {
  if (card.form === "gate") {
    return [GATE_OPTIONS.must, GATE_OPTIONS.nice, card.notPossible ? GATE_OPTIONS.notPossible : GATE_OPTIONS.notNeeded];
  }
  if (!card.options) throw new Error(`Card ${card.id} has no options`);
  return card.options;
}

/** Cards a stakeholder's path hides, given their own answers (cardId → choice). */
export function hiddenCardIds(answers: ReadonlyMap<number, { kind: string; optionIndex: number | null }>): Set<number> {
  const hidden = new Set<number>();
  for (const [gateId, details] of Object.entries(GATE_SKIPS)) {
    const a = answers.get(Number(gateId));
    if (a && a.kind === "option" && a.optionIndex === 2) {
      for (const d of details) hidden.add(d);
    }
  }
  // Card 59 joins the path unless the stakeholder has ruled it out on
  // Card 58 (Invite-only, or No view). Unanswered, it still counts — the
  // questionnaire has 159 static cards, plus any stakeholder-suggested
  // cards (never hidden by a gate).
  const ticket = answers.get(58);
  if (ticket && (ticket.kind === "noview" || (ticket.kind === "option" && ticket.optionIndex === 0))) {
    hidden.add(59);
  }
  return hidden;
}

/** Numeric values behind option indexes, for the derived figures in Results. */
export const OPTION_VALUES: Record<number, [number, number, number]> = {
  9: [5000, 10000, 15000],
  17: [300, 500, 800],
  18: [50, 100, 200],
  30: [2, 3, 5],
};

/**
 * Stakeholder-suggested cards live in the database, not in CARDS. Their
 * app-wide card id is SUGGESTED_CARD_BASE + the row id, far above every
 * static card id, so a suggested card can never collide with — or be
 * mistaken for — a catalog card. A suggested card sits in the section
 * its proposer chose, carrying the proposer's name; the text is the
 * proposer's own words, shown as written in both languages. Its form
 * is the one its proposer picked: a gate card (Must have / Nice to
 * have / Not needed, plus No view) by default, or a multiple-choice or
 * ranking card over the proposer's own options — encoded exactly like
 * a catalog card of the same form, so voting and aggregation treat it
 * identically. Rows written before the form existed carry no form and
 * read as gate cards.
 */
export const SUGGESTED_CARD_BASE = 100000;

export function suggestedCardDef(row: {
  id: number;
  area: string;
  question: string;
  line: string | null;
  proposerName: string;
  form?: string | null;
  options?: string | null;
}): CardDef {
  const text: BiText = { en: row.question, ar: row.question };
  let form: CardForm = "gate";
  let options: BiText[] | undefined;
  if (row.form === "multi" || row.form === "ranking") {
    let parsed: unknown = null;
    try {
      parsed = row.options ? JSON.parse(row.options) : null;
    } catch {
      parsed = null;
    }
    if (Array.isArray(parsed)) {
      const texts = parsed.filter((o): o is string => typeof o === "string" && o.trim().length > 0);
      if (texts.length >= 2) {
        form = row.form;
        options = texts.map((o) => ({ en: o, ar: o }));
      }
    }
  }
  return {
    id: SUGGESTED_CARD_BASE + row.id,
    area: row.area,
    item: `suggested-${row.area}`,
    form,
    q: text,
    options,
    note: row.line ? { en: row.line, ar: row.line } : undefined,
    suggestedBy: row.proposerName,
  };
}
