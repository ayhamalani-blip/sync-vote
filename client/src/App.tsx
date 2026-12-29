import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import {
  BarChart3,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Compass,
  Target,
  Flag,
  Handshake,
  Home,
  Landmark,
  Lightbulb,
  ListChecks,
  Lock,
  Megaphone,
  MessageCircle,
  PenLine,
  Plus,
  Send,
  Star,
  Trash2,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import syncLogo from "./assets/sync-logo.png";
import {
  AREAS,
  AREA_MAP,
  CARDS,
  FORM_LABELS,
  ITEMS,
  ITEM_MAP,
  OPTION_VALUES,
  cardOptions,
  hiddenCardIds,
  suggestedCardDef,
  type AreaDef,
  type BiText,
  type CardDef,
  type CardForm,
  type ItemDef,
  type Lang,
} from "../../server/src/catalog";

const FIELDS = actionFields<typeof Actions>();

type MyVote = ApiResponse<typeof api, "getMyBallot">["votes"][number];
type CardResult = ApiResponse<typeof api, "getResults">["cards"][number];
type NoteReason = "too-big" | "too-small" | "wrong-priority" | "unclear" | "other";
type Tab = "home" | "vote" | "results" | "me" | "owner";

const fmt = (n: number) => new Intl.NumberFormat("en-US").format(n);

const STR_EN = {
    home: "Home",
    vote: "Vote",
    results: "Results",
    me: "Me",
    unansweredOnly: "Unanswered only",
    remainingN: (n: number) => (n === 1 ? "1 card left to answer" : `${n} cards left to answer`),
    pointsN: (n: number) => `${n} pts`,
    welcomeTitle: "What should SYNC 2027 include?",
    welcomeSub: "Vote on each card — one question at a time, in the partners' seven areas. You can change any vote later.",
    answeredOf: (a: number, b: number) => `You answered ${a} of ${b} cards`,
    continueBtn: "Continue",
    startBtn: "Start voting",
    allDone: "All cards answered — thank you",
    areas: "Areas",
    cardOf: (i: number, n: number) => `Card ${i} of ${n}`,
    jumpToCard: "Jump to a card",
    saved: "Saved",
    noView: "No view / not my area",
    addNote: "None of the above",
    needsChange: "Needs change",
    editNote: "None of the above",
    yourNote: "None of the above",
    noteHelp: "None of the options fits? Write your own answer for this card — give it a short title and a description; both appear on the card itself.",
    noteTitle: "Title (max 6 words)",
    noteTitlePlaceholder: "e.g. Tomorrow opens today",
    noteDesc: "Description",
    noteDescPlaceholder: "e.g. Explain in one or two sentences what you propose and why.",
    wordsLeft: (n: number) => (n === 1 ? "1 word left" : `${n} words left`),
    tooManyWords: "The title is over 6 words — shorten it to save.",
    save: "Save",
    cancel: "Cancel",
    remove: "Remove proposal",
    writeComment: "Write a short comment…",
    reasons: {
      "too-big": "Too big",
      "too-small": "Too small",
      "wrong-priority": "Wrong priority",
      unclear: "Unclear",
      other: "Other",
    } as Record<NoteReason, string>,
    back: "Back",
    next: "Next",
    done: "Done",
    reset: "Reset ranking",
    clear: "Clear",
    salaryPlaceholder: "e.g. 1200",
    resultsTitle: "Results",
    votersSoFar: (n: number) => (n === 1 ? "1 stakeholder has voted so far" : `${n} stakeholders have voted so far`),
    noVotesYet: "No votes yet. Results appear here as stakeholders vote.",
    noAnswersYet: "No answers yet",
    leading: "Leading",
    votesN: (n: number) => (n === 1 ? "1 vote" : `${n} votes`),
    noViewN: (n: number) => `No view: ${n}`,
    rankedFirst: (n: number) => `Ranked 1st by ${n}`,
    average: "Average",
    median: "Median",
    answersN: (n: number) => (n === 1 ? "1 answer" : `${n} answers`),
    range: (a: string, b: string) => `From ${a} to ${b}`,
    derivedTitle: "What the votes add up to",
    derivedMeetings: "Total investor–founder meetings",
    derivedMeetingsNote: "Expected founders (Spark + Scale) × meetings per founder",
    derivedCapacity: "Venue capacity to plan for",
    derivedCapacityLargest: "The largest available venue",
    derivedWaiting: "Appears once the size, founder and meeting cards have votes.",
    meTitle: "My votes",
    signOut: "Log out",
    meSub: "Your own answers — tap any card to change it. Votes are changeable anytime.",
    statAnswered: "Answered",
    statNoView: "No view",
    statNotes: "Notes",
    notAnsweredYet: "You haven't answered any cards yet.",
    skippedByGate: "Skipped by your gate vote",
    usdMonth: "USD / month",
    usd: "USD",
    countLabel: "Number",
    countPlaceholder: "e.g. 50",
    saveFailed: "Couldn't save — please try again.",
    loading: "Loading…",
    order: "Your ranking",
    onboardTitle: "Before you start",
    onboardIntro: "Just your name and email — no password, nothing else.",
    onboardReturning: "Been here before? Enter the same email and your earlier answers come back — on any device.",
    nameLabel: "Full name",
    emailLabel: "Email",
    namePlaceholder: "Your name",
    emailPlaceholder: "you@example.com",
    visibilityNote: "Your individual votes will be visible to the organiser.",
    continueToVoting: "Continue to voting",
    nameRequired: "Please enter your name.",
    emailInvalid: "Please enter a valid email address.",
    ownerTab: "People",
    ownerTitle: "Stakeholders",
    ownerSub: "Each person's progress and answers. Only you, the organiser, can see this.",
    ownerEmpty: "No stakeholders have registered yet.",
    ownerAnsweredOf: (a: number, b: number) => `${a} of ${b} cards answered`,
    ownerRemove: "Remove this person",
    ownerRemoveConfirm: (name: string, a: number) =>
      `Remove ${name}? Their ${a} answer${a === 1 ? "" : "s"} will be deleted too. This cannot be undone.`,
    ownerRemoveFirst: "The original organiser account can't be removed.",
    ownerRemoveFailed: "That person could not be removed.",
    cardResults: "How everyone voted",
    noCardVotes: "No votes on this card yet — yours could be the first.",
    notYet: "Not yet",
    votesNow: (n: number) => (n === 1 ? "1 vote now" : `${n} votes now`),
    selectionsNow: (n: number) => (n === 1 ? "1 selection now" : `${n} selections now`),
    answersNow: (n: number) => (n === 1 ? "1 answer now" : `${n} answers now`),
    topAnswer: (label: string, pct: number) => `Top answer so far: ${label}, ${pct}%`,
    averageSoFar: (avg: string) => `Average so far: ${avg}`,
    showStats: "Show full statistics",
    hideStats: "Hide statistics",
    yourProgress: "Your progress",
    cardsAnswered: (a: number, b: number) => `${a} of ${b} cards answered`,
    yourAnswersSoFar: "Your answers so far",
    progressLine: (a: number, b: number, p: number) => `You have answered ${a} of ${b} cards — ${p}%`,
    compareWaiting: "The comparison appears once other stakeholders have voted on the same cards.",
    segTop: "Top",
    segMiddle: "Middle",
    segLower: "Lower",
    answersSummary: (n: number, m: number) => `${n} answers · ${m} same as the team's top answer`,
    liveResults: "Live results",
    teamBySection: "Your results in comparison with the team",
    yourAnswersCompare: "How your answers compare with the team's top answer",
    keyboardHint: "Keyboard: arrow keys move between cards · 1 2 3 to choose",
    locked: "Locked",
    lockedNote: "This section is still locked. It opens for everyone once the organiser opens it.",
    sectionOpen: "Open",
    gatewayTitle: "Section gateway",
    gatewaySub: "Each section opens and locks on its own, in any order, for every stakeholder at once. A locked section cannot be voted on, and its results stay hidden until it opens.",
    lockSection: (name: string) => `Lock ${name}`,
    unlockSection: (name: string) => `Unlock ${name}`,
    suggestCard: "Suggest a card",
    suggestHelp: "Your card goes live at once, in the section you choose, for every stakeholder to vote on. Your name appears on it as its proposer.",
    suggestSection: "Section — choose where the card belongs",
    suggestPickSection: "Choose a section first.",
    suggestQuestion: "The card",
    suggestQuestionPlaceholder: "Write the card in one line — an activity or a question to vote on.",
    suggestQuestionRequired: "Write the card first.",
    suggestLine: "Short line (optional)",
    suggestLinePlaceholder: "One short line that explains the card.",
    suggestType: "Card type",
    suggestTypeGate: "Standard scale — Must have / Nice to have / Not needed",
    suggestTypeMulti: "Multiple choice",
    suggestTypeRanking: "Ranking",
    suggestOptions: "Options",
    suggestOptionPlaceholder: "Write an option",
    suggestAddOption: "Add an option",
    suggestRemoveOption: "Remove option",
    suggestOptionsRequired: "Write at least two options.",
    suggestMultiHelp: "Voters can pick more than one option.",
    suggestRankingHelp: "Voters rank their top three, in order.",
    suggestSubmit: "Add the card for everyone",
    suggestWaitsLocked: "Still locked — the card waits there and opens with the section.",
    suggestedBy: (name: string) => `Suggested by ${name}`,
    assistantTitle: "SYNC Assistant",
    assistantOpen: "Ask the SYNC Assistant",
    assistantAbout: (title: string) => `You're asking about: ${title}`,
    assistantGreeting:
      "Hi! I can explain any card or summit idea in plain words — what it means and what it is asking. I can't tell you how to vote; that choice is yours.",
    assistantPlaceholder: "Ask about this card…",
    assistantQuickMeaning: "What does this card mean?",
    assistantSend: "Send",
    assistantThinking: "Thinking…",
    assistantNotConfigured: "The assistant isn't available yet — it will be switched on soon. If a card is unclear, please ask the organisers.",
    assistantRateLimited: "You've asked a lot of questions in a short time — please wait a little and try again.",
    assistantFailed: "Something went wrong — please try again.",
};

type S = typeof STR_EN;

const STR_AR: S = {
    home: "الرئيسية",
    vote: "تصويت",
    results: "النتائج",
    me: "أنا",
    unansweredOnly: "غير المُجابة فقط",
    remainingN: (n: number) =>
      n === 1 ? "تبقّت بطاقة واحدة" : n === 2 ? "تبقّت بطاقتان" : n <= 10 ? `تبقّى ${n} بطاقات` : `تبقّى ${n} بطاقة`,
    pointsN: (n: number) => `${n} نقطة`,
    welcomeTitle: "ماذا يجب أن يتضمن SYNC 2027؟",
    welcomeSub: "صوّت على كل بطاقة — سؤال واحد في كل مرة، ضمن مجالات الشركاء الستة. يمكنك تغيير أي صوت لاحقاً.",
    answeredOf: (a: number, b: number) => `أجبت على ${a} من ${b} بطاقة`,
    continueBtn: "متابعة",
    startBtn: "ابدأ التصويت",
    allDone: "أجبت على كل البطاقات — شكراً لك",
    areas: "المجالات",
    cardOf: (i: number, n: number) => `بطاقة ${i} من ${n}`,
    jumpToCard: "الانتقال إلى بطاقة",
    saved: "تم الحفظ",
    noView: "لا رأي / ليس مجالي",
    addNote: "لا شيء مما سبق",
    needsChange: "يحتاج تعديل",
    editNote: "لا شيء مما سبق",
    yourNote: "لا شيء مما سبق",
    noteHelp: "ولا خيار مما سبق يناسبك؟ اكتب جوابك الخاص لهذه البطاقة — أعطه عنواناً قصيراً ووصفاً؛ يظهران على البطاقة نفسها.",
    noteTitle: "العنوان (حتى 6 كلمات)",
    noteTitlePlaceholder: "مثال: الغد يبدأ اليوم",
    noteDesc: "الوصف",
    noteDescPlaceholder: "مثال: اشرح في جملة أو جملتين ما تقترحه ولماذا.",
    wordsLeft: (n: number) =>
      n === 0 ? "لا كلمات متبقية" : n === 1 ? "كلمة واحدة متبقية" : n === 2 ? "كلمتان متبقيتان" : `تبقّى ${n} كلمات`,
    tooManyWords: "العنوان أطول من 6 كلمات — اختصره لتتمكن من الحفظ.",
    save: "حفظ",
    cancel: "إلغاء",
    remove: "إزالة الاقتراح",
    writeComment: "اكتب تعليقاً قصيراً…",
    reasons: {
      "too-big": "أكبر من اللازم",
      "too-small": "أصغر من اللازم",
      "wrong-priority": "أولوية خاطئة",
      unclear: "غير واضح",
      other: "أخرى",
    } as Record<NoteReason, string>,
    back: "رجوع",
    next: "التالي",
    done: "تم",
    reset: "إعادة الترتيب",
    clear: "مسح",
    salaryPlaceholder: "مثال: 1200",
    resultsTitle: "النتائج",
    votersSoFar: (n: number) => (n === 1 ? "صوّت صاحب مصلحة واحد حتى الآن" : `صوّت ${n} من أصحاب المصلحة حتى الآن`),
    noVotesYet: "لا أصوات بعد. تظهر النتائج هنا مع تصويت أصحاب المصلحة.",
    noAnswersYet: "لا إجابات بعد",
    leading: "الأعلى",
    votesN: (n: number) => (n === 1 ? "صوت واحد" : `${n} أصوات`),
    noViewN: (n: number) => `لا رأي: ${n}`,
    rankedFirst: (n: number) => `اختاره أولاً ${n}`,
    average: "المتوسط",
    median: "الوسيط",
    answersN: (n: number) => (n === 1 ? "إجابة واحدة" : `${n} إجابات`),
    range: (a: string, b: string) => `من ${a} إلى ${b}`,
    derivedTitle: "ما الذي تجمعه الأصوات",
    derivedMeetings: "مجموع لقاءات المستثمرين ورواد الأعمال المؤسسين",
    derivedMeetingsNote: "رواد الأعمال المؤسسون المتوقعون (مرحلة الفكرة + مرحلة النمو) × اللقاءات لكل رائد أعمال مؤسس",
    derivedCapacity: "سعة المكان المطلوب التخطيط لها",
    derivedCapacityLargest: "أكبر مكان متاح",
    derivedWaiting: "تظهر بعد التصويت على بطاقات الحجم ورواد الأعمال المؤسسين واللقاءات.",
    meTitle: "تصويتي",
    signOut: "تسجيل الخروج",
    meSub: "إجاباتك الخاصة — اضغط أي بطاقة لتغييرها. يمكنك تغيير صوتك في أي وقت.",
    statAnswered: "تمت الإجابة",
    statNoView: "لا رأي",
    statNotes: "تعليقات",
    notAnsweredYet: "لم تجب على أي بطاقة بعد.",
    skippedByGate: "تخطّتها بوابة صوّتَّ عليها",
    usdMonth: "دولار / شهر",
    usd: "دولار أمريكي",
    countLabel: "العدد",
    countPlaceholder: "مثال: 50",
    saveFailed: "تعذّر الحفظ — حاول مجدداً.",
    loading: "جارٍ التحميل…",
    order: "ترتيبك",
    onboardTitle: "قبل أن تبدأ",
    onboardIntro: "اسمك وإيميلك فقط — بلا كلمة سر وبلا أي شيء آخر.",
    onboardReturning: "دخلت من قبل؟ اكتب نفس الإيميل وبترجع لك إجاباتك السابقة — من أي جهاز.",
    nameLabel: "الاسم الكامل",
    emailLabel: "البريد الإلكتروني",
    namePlaceholder: "اكتب اسمك",
    emailPlaceholder: "you@example.com",
    visibilityNote: "ستكون أصواتك الفردية ظاهرة للمنظّم.",
    continueToVoting: "متابعة إلى التصويت",
    nameRequired: "يرجى إدخال الاسم.",
    emailInvalid: "يرجى إدخال بريد إلكتروني صحيح.",
    ownerTab: "الأشخاص",
    ownerTitle: "أصحاب المصلحة",
    ownerSub: "تقدّم كل شخص وإجاباته. لا يرى هذه الصفحة غيرك أنت، المنظّم.",
    ownerEmpty: "لم يسجّل أي صاحب مصلحة بعد.",
    ownerAnsweredOf: (a: number, b: number) => `أجاب على ${a} من ${b} بطاقة`,
    ownerRemove: "حذف هذا الشخص",
    ownerRemoveConfirm: (name: string, a: number) => `حذف ${name}؟ ستُحذف إجاباته (${a}) معه نهائياً، ولا يمكن التراجع.`,
    ownerRemoveFirst: "حساب المنظّم الأصلي لا يمكن حذفه.",
    ownerRemoveFailed: "تعذّر حذف هذا الشخص.",
    cardResults: "كيف صوّت الجميع",
    noCardVotes: "لا أصوات على هذه البطاقة بعد — قد يكون صوتك الأول.",
    notYet: "ليس بعد",
    votesNow: (n: number) => (n === 1 ? "صوت واحد حتى الآن" : `${n} أصوات حتى الآن`),
    selectionsNow: (n: number) => (n === 1 ? "اختيار واحد حتى الآن" : `${n} اختيارات حتى الآن`),
    answersNow: (n: number) => (n === 1 ? "إجابة واحدة حتى الآن" : `${n} إجابات حتى الآن`),
    topAnswer: (label: string, pct: number) => `أعلى إجابة حتى الآن: ${label}، ${pct}%`,
    averageSoFar: (avg: string) => `المتوسط حتى الآن: ${avg}`,
    showStats: "اعرض الإحصائيات الكاملة",
    hideStats: "أخفِ الإحصائيات",
    yourProgress: "تقدّمك",
    cardsAnswered: (a: number, b: number) => `أجبت على ${a} من ${b} بطاقة`,
    yourAnswersSoFar: "إجاباتك حتى الآن",
    progressLine: (a: number, b: number, p: number) => `أجبت على ${a} من أصل ${b} بطاقة — ${p}٪`,
    compareWaiting: "تظهر المقارنة بمجرد أن يصوّت أصحاب مصلحة آخرون على نفس البطاقات.",
    segTop: "الأعلى",
    segMiddle: "الأوسط",
    segLower: "الأدنى",
    answersSummary: (n: number, m: number) => `${n} إجابة · ${m} منها تطابق أعلى إجابة للفريق`,
    liveResults: "النتائج المباشرة",
    teamBySection: "نتائجك بالمقارنة مع الفريق",
    yourAnswersCompare: "كيف تقارن إجاباتك بأعلى إجابة للفريق",
    keyboardHint: "لوحة المفاتيح: الأسهم للتنقّل بين البطاقات · 1 2 3 للاختيار",
    locked: "مقفل",
    lockedNote: "هذا القسم ما زال مقفلاً. يُفتح للجميع عندما يفتحه المنظّم.",
    sectionOpen: "مفتوح",
    gatewayTitle: "فتح الأقسام",
    gatewaySub: "كل مسار يُفتح ويُقفل وحده، بأي ترتيب، لجميع أصحاب المصلحة في الوقت نفسه. المسار المقفل لا يمكن التصويت فيه، وتبقى نتائجه مخفية حتى يُفتح.",
    lockSection: (name: string) => `اقفل ${name}`,
    unlockSection: (name: string) => `افتح ${name}`,
    suggestCard: "اقترح بطاقة",
    suggestHelp: "بطاقتك تظهر فوراً في المسار الذي تختاره، ليصوّت عليها كل أصحاب المصلحة. ويظهر اسمك عليها بصفتك مقترحها.",
    suggestSection: "المسار — اختر أين تنتمي البطاقة",
    suggestPickSection: "اختر المسار أولاً.",
    suggestQuestion: "البطاقة",
    suggestQuestionPlaceholder: "اكتب البطاقة في سطر واحد — نشاط أو سؤال للتصويت.",
    suggestQuestionRequired: "اكتب البطاقة أولاً.",
    suggestLine: "سطر قصير (اختياري)",
    suggestLinePlaceholder: "سطر واحد قصير يشرح البطاقة.",
    suggestType: "نوع البطاقة",
    suggestTypeGate: "المقياس المعتاد — ضروري / جيد أن يوجد / غير مطلوب",
    suggestTypeMulti: "اختيار متعدد",
    suggestTypeRanking: "ترتيب",
    suggestOptions: "الخيارات",
    suggestOptionPlaceholder: "اكتب خياراً",
    suggestAddOption: "أضف خياراً",
    suggestRemoveOption: "احذف الخيار",
    suggestOptionsRequired: "اكتب خيارين على الأقل.",
    suggestMultiHelp: "يمكن للناخبين اختيار أكثر من خيار.",
    suggestRankingHelp: "يُرتّب الناخبون أهم ثلاثة، بالترتيب.",
    suggestSubmit: "أضف البطاقة للجميع",
    suggestWaitsLocked: "ما زال مقفلاً — البطاقة تنتظر هناك وتُفتح مع المسار.",
    suggestedBy: (name: string) => `اقترحها ${name}`,
    assistantTitle: "مساعد SYNC",
    assistantOpen: "اسأل مساعد SYNC",
    assistantAbout: (title: string) => `أنت تسأل عن: ${title}`,
    assistantGreeting:
      "أهلاً! أستطيع أن أشرح لك أي بطاقة أو فكرة من أفكار المؤتمر بكلمات بسيطة — ماذا تعني وماذا تطلب. لا أستطيع أن أقول لك كيف تصوّت؛ الخيار لك.",
    assistantPlaceholder: "اسأل عن هذه البطاقة…",
    assistantQuickMeaning: "ماذا تعني بهذه البطاقة؟",
    assistantSend: "إرسال",
    assistantThinking: "جارٍ التفكير…",
    assistantNotConfigured: "المساعد غير متاح بعد — سيتم تشغيله قريباً. إذا كانت بطاقة غير واضحة، اسأل المنظّمين من فضلك.",
    assistantRateLimited: "سألت أسئلة كثيرة في وقت قصير — انتظر قليلاً وحاول مجدداً من فضلك.",
    assistantFailed: "حدث خطأ ما — حاول مجدداً من فضلك.",
};

const STR: Record<Lang, S> = { en: STR_EN, ar: STR_AR };

/** The ids of the sections the organiser has not opened (gateway). */
function lockedAreaIds(openAreas: readonly string[]): Set<string> {
  const open = new Set(openAreas);
  return new Set(AREAS.filter((a) => !open.has(a.id)).map((a) => a.id));
}

/**
 * One area's cards grouped under their items, in item order — over the
 * full live card list (the static catalog plus stakeholder-suggested
 * cards), so suggested cards group under their area's "Suggested by
 * stakeholders" item exactly like catalog cards group under theirs.
 */
function groupsFor(cards: CardDef[], areaId: string): { item: ItemDef; cards: CardDef[] }[] {
  return ITEMS.filter((i) => i.area === areaId)
    .map((item) => ({ item, cards: cards.filter((c) => c.area === areaId && c.item === item.id) }))
    .filter((g) => g.cards.length > 0);
}

const RESPONDENT_KEY = "sync-vote-respondent";

// The respondent credential is issued by the server (see
// issueRespondentCredential); the client only stores and presents it.
function getStoredRespondentId(): string | null {
  try {
    return localStorage.getItem(RESPONDENT_KEY);
  } catch {
    return null;
  }
}

function storeRespondentId(id: string) {
  try {
    localStorage.setItem(RESPONDENT_KEY, id);
  } catch {
    // storage unavailable; the credential simply won't persist
  }
}

// Profile-avatar initials: the first letter of the first and last words
// of the person's name (a single-word name gives its first two letters).
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return ((parts[0][0] ?? "") + (parts[parts.length - 1][0] ?? "")).toUpperCase();
}

function getInitialLang(): Lang {
  try {
    return localStorage.getItem("sync-vote-lang") === "ar" ? "ar" : "en";
  } catch {
    return "en";
  }
}

const AREA_ICONS: Record<string, typeof CalendarDays> = {
  calendar: CalendarDays,
  users: Users,
  handshake: Handshake,
  building: Building2,
  wallet: Wallet,
  landmark: Landmark,
  pen: PenLine,
  compass: Compass,
  target: Target,
  lightbulb: Lightbulb,
  megaphone: Megaphone,
  flag: Flag,
};

function AreaIcon({ area, size = 22 }: { area: AreaDef; size?: number }) {
  const Icon = AREA_ICONS[area.icon] ?? Circle;
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl"
      style={{ backgroundColor: area.soft, color: area.color, width: size + 20, height: size + 20 }}
      aria-hidden
    >
      <Icon size={size} strokeWidth={1.8} />
    </span>
  );
}

/** The tracking line over the card deck, as a slider (Ayham,
 * 2026-12-29): drag or tap it to jump straight to a card instead of
 * flipping through every card in between. The knob follows the
 * pointer while dragging; the jump itself happens on release, so the
 * deck slides once, to the chosen card. Keyboard: arrows move one
 * card, Home/End jump to the ends. */
function PositionSlider({
  pos,
  total,
  color,
  label,
  rtl,
  onGo,
}: {
  pos: number;
  total: number;
  color: string;
  label: string;
  rtl: boolean;
  onGo: (index: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const ratio = dragRatio ?? (total > 0 ? (pos + 1) / total : 0);
  const ratioFromClientX = (clientX: number): number => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const raw = (clientX - rect.left) / rect.width;
    const clamped = Math.min(1, Math.max(0, raw));
    return rtl ? 1 - clamped : clamped;
  };
  const indexFromRatio = (r: number): number =>
    Math.min(total - 1, Math.max(0, Math.floor(r * total)));
  return (
    <div
      ref={trackRef}
      role="slider"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={Math.max(1, total)}
      aria-valuenow={pos + 1}
      tabIndex={0}
      className="relative mt-1 flex h-7 cursor-pointer touch-none items-center outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-full"
      onPointerDown={(e) => {
        if (total <= 1) return;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        setDragRatio(ratioFromClientX(e.clientX));
      }}
      onPointerMove={(e) => {
        if (dragRatio !== null) setDragRatio(ratioFromClientX(e.clientX));
      }}
      onPointerUp={(e) => {
        if (dragRatio === null) return;
        const idx = indexFromRatio(ratioFromClientX(e.clientX));
        setDragRatio(null);
        onGo(idx);
      }}
      onPointerCancel={() => setDragRatio(null)}
      onKeyDown={(e) => {
        if (total <= 1) return;
        const fwd = rtl ? -1 : 1;
        if (e.key === "ArrowRight") { e.preventDefault(); onGo(pos + fwd); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); onGo(pos - fwd); }
        else if (e.key === "Home") { e.preventDefault(); onGo(0); }
        else if (e.key === "End") { e.preventDefault(); onGo(total - 1); }
      }}
    >
      <div className="relative h-1.5 w-full rounded-full bg-[var(--border)]">
        <div
          className="absolute inset-y-0 rounded-full"
          style={{
            backgroundColor: color,
            width: `${ratio * 100}%`,
            ...(rtl ? { right: 0 } : { left: 0 }),
          }}
        />
        <div
          className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-black/10 bg-white shadow"
          style={
            rtl
              ? { right: `calc(${ratio * 100}% - 8px)` }
              : { left: `calc(${ratio * 100}% - 8px)` }
          }
        />
      </div>
    </div>
  );
}

function ProgressRing({ answered, total, s }: { answered: number; total: number; s: S }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  const pct = total > 0 ? answered / total : 0;
  return (
    <div className="relative h-20 w-20 shrink-0" role="img" aria-label={s.answeredOf(answered, total)}>
      <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--border)" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold">
        {answered}/{total}
      </span>
    </div>
  );
}

/** A typed figure on a numeric card, formatted by the card's unit. */
function fmtAmount(card: CardDef, n: number): string {
  return card.unit === "count" ? fmt(n) : `$${fmt(n)}`;
}

/** A matrix card's price column, labelled in the current language. */
function priceLabel(price: number, lang: Lang): string {
  return lang === "ar" ? `${fmt(price)} دولار` : `$${fmt(price)}`;
}

/** Any matrix column's label: a price, or one of the extra non-price
 * columns (e.g. "By invitation", "Free") that follow the prices. */
function matrixColLabel(card: CardDef, col: number, lang: Lang): string {
  const prices = card.matrixCols ?? [];
  if (col < prices.length) return priceLabel(prices[col] ?? 0, lang);
  const extra = (card.matrixExtraCols ?? [])[col - prices.length];
  return extra ? extra[lang] : "";
}

/** All of a matrix card's columns, as { label, index } in order. */
function matrixColumns(card: CardDef, lang: Lang): { label: string; index: number }[] {
  const prices = card.matrixCols ?? [];
  const extras = card.matrixExtraCols ?? [];
  return [
    ...prices.map((price, i) => ({ label: priceLabel(price, lang), index: i })),
    ...extras.map((x, i) => ({ label: x[lang], index: prices.length + i })),
  ];
}

/** The unit suffix for a numeric card's figures ("" for plain counts). */
function unitSuffix(card: CardDef, s: S): string {
  if (card.unit === "usdMonth") return ` · ${s.usdMonth}`;
  if (card.unit === "usd") return ` · ${s.usd}`;
  return "";
}

/** A vote row carries a note when any of its note parts is set. */
function voteHasNote(vote: MyVote | undefined | null): boolean {
  return !!(vote && (vote.noteTitle || vote.noteReason || vote.noteText));
}

/**
 * The note's lines as shown on the card itself, in Me, and in People: the
 * title first (semibold), then the reason and description on a dimmer line.
 * Notes saved before titles existed have no title — their text is the
 * description, so they still render in full.
 */
function NoteLines({ vote, s }: { vote: MyVote; s: S }) {
  const reason = vote.noteReason ? s.reasons[vote.noteReason] : "";
  const detail = [reason, vote.noteText ?? ""].filter(Boolean).join(" · ");
  return (
    <>
      {vote.noteTitle && <span className="block text-sm font-semibold leading-snug text-[var(--text)]">{vote.noteTitle}</span>}
      {detail && <span className="block">{detail}</span>}
    </>
  );
}

/** The label of a respondent's own answer to a card, for the Me screen. */
function myAnswerLabel(vote: MyVote, card: CardDef, lang: Lang, s: S): string {
  if (vote.kind === "noview") return s.noView;
  if (vote.kind === "option" && vote.optionIndex !== null) {
    return cardOptions(card)[vote.optionIndex]?.[lang] ?? "";
  }
  if (vote.kind === "multi" && vote.selections) {
    const items = cardOptions(card);
    return vote.selections.map((i) => items[i]?.[lang] ?? "").filter(Boolean).join("  ·  ");
  }
  if (vote.kind === "matrix" && vote.matrix) {
    const rows = card.matrixRows ?? [];
    return rows
      .map((row, i) => {
        const col = vote.matrix?.[i];
        return col === null || col === undefined ? "" : `${row[lang]}: ${matrixColLabel(card, col, lang)}`;
      })
      .filter(Boolean)
      .join("  ·  ");
  }
  if (vote.kind === "number" && vote.numberValue !== null) {
    return `${fmtAmount(card, vote.numberValue)}${unitSuffix(card, s)}`;
  }
  if (vote.kind === "text") return vote.textValue ?? "";
  if (vote.kind === "ranking" && vote.ranking) {
    const items = cardOptions(card);
    return vote.ranking.map((item, i) => `${i + 1}. ${items[item]?.[lang] ?? ""}`).join("  ·  ");
  }
  return "";
}

// SYNC brand option colours: deep green, light blue, gold. The SAME three
// colours paint the option buttons (gate cards) and the donut segments and
// legend dots (card donut + Results), so a choice is one colour everywhere.
const SEGMENT_COLORS = ["#0e7a45", "#38b6d3", "#c9a227"];

// Each card visibly carries its type classification as a chip (like the
// reference app's "Preference" / "Support" pills): one colour per form,
// all inside the SYNC palette of greens, light blues and gold.
const FORM_CHIP: Record<CardForm, { color: string; soft: string }> = {
  gate: { color: "#0e7a45", soft: "#e2f2e9" },
  preference: { color: "#2f7fb8", soft: "#e6f1f9" },
  multi: { color: "#2f7fb8", soft: "#e6f1f9" },
  target: { color: "#9a7b1c", soft: "#f7f0d7" },
  threshold: { color: "#0d9488", soft: "#e0f4f1" },
  expectation: { color: "#17a05e", soft: "#e2f4ea" },
  ranking: { color: "#1b7f9e", soft: "#e6f5fa" },
  number: { color: "#9a7b1c", soft: "#f7f0d7" },
  open: { color: "#5c6b62", soft: "#eef4ef" },
  commitment: { color: "#0e7a45", soft: "#e2f2e9" },
  matrix: { color: "#9a7b1c", soft: "#f7f0d7" },
};

// A short helper line under the question, telling the voter what to do
// (like the reference app's descriptions) — but ONLY where it genuinely
// helps: gate, ranking, number and multiple-choice cards, which are not
// self-evident.
// Cards that carry their own note or hint from the questionnaire keep
// those; simple choice cards show no helper line at all (it was noise).
const FORM_HELP: Record<CardForm, BiText> = {
  gate: {
    en: "Say whether SYNC 2027 must have this, whether it would be nice to have, or whether it is not needed.",
    ar: "حدّد ما إذا كان هذا ضرورياً لـ SYNC 2027، أو من الجيد أن يوجد، أو غير مطلوب.",
  },
  preference: {
    en: "Choose the option you prefer.",
    ar: "اختر الخيار الذي تفضّله.",
  },
  multi: {
    en: "Select all that apply — you can choose more than one. Every tap saves.",
    ar: "اختر كل ما ينطبق — يمكنك اختيار أكثر من خيار. كل ضغطة تُحفظ فوراً.",
  },
  target: {
    en: "Choose the target you think SYNC 2027 should aim for.",
    ar: "اختر الهدف الذي ترى أن على SYNC 2027 أن يسعى إليه.",
  },
  threshold: {
    en: "Choose the minimum result that would count as success.",
    ar: "اختر الحد الأدنى من النتائج الذي يُعدّ نجاحاً.",
  },
  expectation: {
    en: "Choose what you realistically expect to happen.",
    ar: "اختر ما تتوقّع حدوثه بشكل واقعي.",
  },
  ranking: {
    en: "Tap items in your order — your first tap is your top choice. Every tap saves at once, and tapping a ranked item again frees its number.",
    ar: "اضغط العناصر بترتيبك — ضغطتك الأولى هي خيارك الأول. كل ضغطة تُحفظ فوراً، والضغط على عنصر مرتّب من جديد يحرّر رقمه.",
  },
  number: {
    en: "Type the amount you think is right.",
    ar: "اكتب المبلغ الذي تراه مناسباً.",
  },
  open: {
    en: "Write your answer in your own words.",
    ar: "اكتب إجابتك بكلماتك الخاصة.",
  },
  matrix: {
    en: "For each kind of attendee, tap the one choice you think fits their ticket: a price, by invitation, or free. Every tap saves.",
    ar: "لكل فئة من الحضور، اضغط الخيار الواحد الذي تراه مناسباً لتذكرتها: سعراً أو دعوات أو مجاناً. كل ضغطة تُحفظ فوراً.",
  },
  commitment: {
    en: "Write what you personally commit to bringing to SYNC 2027.",
    ar: "اكتب ما تلتزم شخصياً بتقديمه لـ SYNC 2027.",
  },
};

function FormChip({ card, lang }: { card: CardDef; lang: Lang }) {
  const chip = FORM_CHIP[card.form];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ backgroundColor: chip.soft, color: chip.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: chip.color }} aria-hidden />
      {FORM_LABELS[card.form][lang]}
    </span>
  );
}

/** A donut whose segments are sized by their values, with a centre label. */
function Donut({
  segments,
  size,
  stroke,
  centerLabel,
  ariaLabel,
}: {
  segments: { value: number; color: string }[];
  size: number;
  stroke: number;
  centerLabel: ReactNode;
  ariaLabel: string;
}) {
  const total = segments.reduce((a, sg) => a + sg.value, 0);
  const r = 40;
  const c = 2 * Math.PI * r;
  let acc = 0;
  const arcs = segments.map((sg) => {
    const frac = total > 0 ? sg.value / total : 0;
    const start = acc;
    acc += frac;
    return { color: sg.color, frac, start };
  });
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={ariaLabel}>
      <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        {arcs
          .filter((a) => a.frac > 0)
          .map((a, i) => {
            const len = Math.max(0, a.frac * c - 2);
            return (
              <circle
                key={i}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={a.color}
                strokeWidth={stroke}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-a.start * c}
              />
            );
          })}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">{centerLabel}</span>
    </div>
  );
}

/** Dashboard, per area: the signed-in voter's own answering progress. */
function AreaDonut({ done, total, color, ariaLabel }: { done: number; total: number; color: string; ariaLabel: string }) {
  const complete = total > 0 && done === total;
  return (
    <Donut
      segments={[
        { value: done, color },
        { value: Math.max(0, total - done), color: "var(--border)" },
      ]}
      size={46}
      stroke={11}
      ariaLabel={ariaLabel}
      centerLabel={
        complete ? (
          <Check size={17} strokeWidth={3} style={{ color }} />
        ) : (
          <span className="text-[10px] font-bold leading-none">
            {done}/{total}
          </span>
        )
      }
    />
  );
}

/**
 * The shared per-card statistics model: how a card's aggregate result
 * splits — by choice (ranking cards by weighted points: 50/35/15 for
 * 1st/2nd/3rd place), or, on number/open/commitment cards, by answered
 * vs not yet. Used by the
 * voting card's own stats band and by the desktop Live results rail, so
 * both always show the same numbers in the same colours.
 */
function statModel(card: CardDef, result: CardResult | undefined, voterCount: number) {
  const isMatrix = card.form === "matrix";
  const isCountCard = card.form === "number" || card.form === "open" || card.form === "commitment" || isMatrix;
  const isRanking = card.form === "ranking";
  // Multiple-choice cards: one voter can select several options, so the
  // counts sum to the number of SELECTIONS, not voters — the donut and
  // legend shares are shares of selections, and the headline counts
  // selections. `answered` still counts voters (result.total).
  const isMulti = card.form === "multi";
  // Count cards (number / open / commitment) carry no options list —
  // asking the catalog for their options throws — and their split is
  // answered vs not yet, so they have no choice values at all.
  const itemCount = isCountCard ? 0 : cardOptions(card).length;
  // Ranking cards are weighted by position (Ayham's weights): a 1st
  // place is worth 50 points, a 2nd place 35, a 3rd place 15. Each
  // item's donut value is its total points across all voters, and its
  // share is its share of the total points — so 2nd and 3rd choices
  // move the donut too, not only first places. `ballots` keeps the
  // plain number of ranking votes for the "N votes now" headline.
  const values = Array.from({ length: itemCount }, (_, i) =>
    isRanking
      ? (result?.rankCounts?.[i]?.[0] ?? 0) * 50 + (result?.rankCounts?.[i]?.[1] ?? 0) * 35 + (result?.rankCounts?.[i]?.[2] ?? 0) * 15
      : (result?.counts?.[i] ?? 0),
  );
  const total = values.reduce((a, b) => a + b, 0);
  const ballots = result?.total ?? 0;
  const leader = total > 0 ? winnerIndex(values) : null;
  const leaderCount = leader !== null ? (values[leader] ?? 0) : 0;
  const leaderPct = total > 0 ? Math.round((leaderCount / total) * 100) : 0;
  // Ranking cards can hold more than three items (Card 93 ranks ten
  // sectors): the three strongest items take the palette colours and
  // any remaining items are grey.
  const byStrength = values.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
  const colorOf = (item: number): string => {
    const rank = byStrength.findIndex((x) => x.i === item);
    return rank >= 0 && rank < 3 ? (SEGMENT_COLORS[rank] ?? "#c3cec6") : "#c3cec6";
  };
  const answered = card.form === "number" ? (result?.numbers?.count ?? 0) : (result?.total ?? 0);
  const pending = Math.max(0, voterCount - answered);
  const answeredPct = voterCount > 0 ? Math.round((answered / voterCount) * 100) : 0;
  return { isCountCard, isMatrix, isRanking, isMulti, values, total, ballots, leader, leaderCount, leaderPct, colorOf, answered, pending, answeredPct };
}

// Colours for the pricing matrix's seven price columns, low to high,
// all inside the SYNC palette family (greens, blues, gold).
const MATRIX_COL_COLORS = ["#0e7a45", "#17a05e", "#38b6d3", "#2f7fb8", "#1b7f9e", "#c9a227", "#9a7b1c", "#7c3aed", "#5c6b62"];

/** The median price chosen in one matrix row, from its per-price counts. */
function matrixMedian(counts: number[], cols: number[]): number | null {
  const n = counts.reduce((a, b) => a + b, 0);
  if (n === 0) return null;
  const target = Math.ceil(n / 2);
  let acc = 0;
  for (let i = 0; i < counts.length; i++) {
    acc += counts[i] ?? 0;
    if (acc >= target) return cols[i] ?? null;
  }
  return null;
}

/**
 * The pricing matrix's aggregate, per attendee row: the median price
 * stakeholders chose for that category, over a segmented bar showing
 * how the row's answers spread across the price columns (with the
 * per-price counts under it). Shared by the voting card's unfolded
 * statistics, the desktop Live results rail and the Results tab.
 */
function MatrixStats({ lang, s, card, result }: { lang: Lang; s: S; card: CardDef; result: CardResult | undefined }) {
  const rows = card.matrixRows ?? [];
  const cols = card.matrixCols ?? [];
  const allCols = matrixColumns(card, lang);
  const counts = result?.matrixCounts ?? null;
  return (
    <ul className="space-y-3.5">
      {rows.map((row, r) => {
        const rowCounts = counts?.[r] ?? [];
        const rowTotal = rowCounts.reduce((a, b) => a + b, 0);
        const median = matrixMedian(rowCounts.slice(0, cols.length), cols);
        return (
          <li key={r}>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-semibold">{row[lang]}</span>
              {median !== null ? (
                <span className="shrink-0 text-xs text-[var(--dim)]">
                  {s.median}: <span className="text-sm font-bold text-[var(--text)]">{priceLabel(median, lang)}</span>
                </span>
              ) : (
                <span className="shrink-0 text-xs text-[var(--dim)]">{s.noAnswersYet}</span>
              )}
            </div>
            {rowTotal > 0 && (
              <>
                <div
                  className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-[var(--border)]"
                  role="img"
                  aria-label={row[lang]}
                >
                  {allCols.map(({ index: c }) => {
                    const n = rowCounts[c] ?? 0;
                    if (n === 0) return null;
                    return (
                      <span
                        key={c}
                        style={{ width: `${(n / rowTotal) * 100}%`, backgroundColor: MATRIX_COL_COLORS[c] ?? "#999999" }}
                      />
                    );
                  })}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                  {allCols
                    .map(({ label, index: c }) => ({ label, n: rowCounts[c] ?? 0 }))
                    .filter((x) => x.n > 0)
                    .map((x) => `${x.label} · ${x.n}`)
                    .join("   ")}
                </p>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The full per-card statistics list: every choice with its count, share
 * and the Leading badge (or, on number/open cards, answered vs not yet
 * plus the live average and range). Rendered inside the voting card's
 * unfolded stats band and in the desktop Live results rail.
 */
function StatsDetail({
  lang,
  s,
  card,
  result,
  voterCount,
}: {
  lang: Lang;
  s: S;
  card: CardDef;
  result: CardResult | undefined;
  voterCount: number;
}) {
  const area = AREA_MAP.get(card.area);
  const areaColor = area?.color ?? "#17a05e";
  const m = statModel(card, result, voterCount);
  if (m.isMatrix) {
    if (m.answered === 0) return <p className="text-center text-sm text-[var(--dim)]">{s.noCardVotes}</p>;
    return <MatrixStats lang={lang} s={s} card={card} result={result} />;
  }
  if (m.isCountCard) {
    if (m.answered === 0) return <p className="text-center text-sm text-[var(--dim)]">{s.noCardVotes}</p>;
    const countRows = [
      { label: s.statAnswered, count: m.answered, color: areaColor },
      { label: s.notYet, count: m.pending, color: "#c3cec6" },
    ];
    return (
      <>
        <ul className="space-y-1.5">
          {countRows.map((row) => (
            <li key={row.label} className="flex items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} aria-hidden />
              <span className="min-w-0 flex-1 leading-snug">{row.label}</span>
              <span className="shrink-0 text-xs font-medium text-[var(--dim)]">
                {row.count} · {voterCount > 0 ? Math.round((row.count / voterCount) * 100) : 0}%
              </span>
            </li>
          ))}
        </ul>
        {card.form === "number" && result?.numbers && (
          <p className="mt-3 text-center text-sm leading-relaxed">
            <span className="text-xl font-bold" style={{ color: areaColor }}>
              {fmtAmount(card, result.numbers.average)}
            </span>{" "}
            <span className="text-[var(--dim)]">
              {s.average}
              {unitSuffix(card, s)} · {s.range(fmtAmount(card, result.numbers.min), fmtAmount(card, result.numbers.max))}
            </span>
          </p>
        )}
      </>
    );
  }
  if (m.total === 0) return <p className="text-center text-sm text-[var(--dim)]">{s.noCardVotes}</p>;
  const options = cardOptions(card);
  return (
    <>
      <ul className="space-y-1.5">
        {options.map((opt, i) => {
          const count = m.values[i] ?? 0;
          const pct = Math.round((count / m.total) * 100);
          const isLeader = m.leader === i;
          return (
            <li key={i} className="flex items-center gap-2 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: m.isRanking ? m.colorOf(i) : (SEGMENT_COLORS[i] ?? "#999999") }}
                aria-hidden
              />
              <span className={`min-w-0 flex-1 leading-snug ${isLeader ? "font-semibold" : ""}`}>{opt[lang]}</span>
              {isLeader && (
                <span className="shrink-0 rounded-full bg-[#e9f7ef] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-deep)]">
                  {s.leading}
                </span>
              )}
              <span className="shrink-0 text-xs font-medium text-[var(--dim)]">
                {m.isRanking ? `${s.pointsN(count)} · ${pct}%` : `${count} · ${pct}%`}
              </span>
            </li>
          );
        })}
      </ul>
      {!m.isRanking && (result?.noView ?? 0) > 0 && (
        <p className="mt-2 text-center text-xs text-[var(--dim)]">{s.noViewN(result?.noView ?? 0)}</p>
      )}
    </>
  );
}

/**
 * Top of every voting card: ONE stats card with two states — never two
 * donuts stacked. FOLDED it is the compact header: a mini donut with the
 * leading choice's share inside the ring, the vote count beside it
 * ("1 vote now"), and a plain-language "Top answer so far" line.
 * UNFOLDED the SAME card grows in place: the same donut becomes the
 * large full donut (split by every choice) and the complete statistics —
 * the full legend with counts, shares and the Leading badge — appear
 * inside this same card, under the donut. Folding returns the card to
 * the small header state. ALWAYS rendered, even at zero votes (grey
 * empty ring, 0%, 0 votes), so the result state is visible before
 * answering. Number and open cards have no choices to split: their
 * donut shows how many stakeholders have answered vs not yet, and
 * number cards add the live average and range when unfolded.
 */
function CardStats({
  lang,
  s,
  card,
  result,
  voterCount,
  expanded,
  onToggle,
}: {
  lang: Lang;
  s: S;
  card: CardDef;
  result: CardResult | undefined;
  voterCount: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const area = AREA_MAP.get(card.area);
  const areaColor = area?.color ?? "#17a05e";
  const { isCountCard, isRanking, isMulti, values, total, ballots, leader, leaderCount, leaderPct, colorOf, answered, pending, answeredPct } =
    statModel(card, result, voterCount);

  // The ONE donut of this card: folded it is the mini two-tone ring
  // (leader vs the rest, or answered vs not yet); unfolded the same ring
  // grows and carries the full split by every choice.
  let segments: { value: number; color: string }[];
  if (isCountCard) {
    segments = [
      { value: answered, color: areaColor },
      { value: pending, color: "#c3cec6" },
    ];
  } else if (expanded) {
    segments = isRanking
      ? values.map((v, i) => ({ value: v, color: colorOf(i) }))
      : values.map((v, i) => ({ value: v, color: SEGMENT_COLORS[i] ?? "#999999" }));
  } else if (leader !== null) {
    segments = [
      { value: leaderCount, color: isRanking ? colorOf(leader) : (SEGMENT_COLORS[leader] ?? "#999999") },
      { value: total - leaderCount, color: "#c3cec6" },
    ];
  } else {
    segments = [];
  }
  const centerLabel = expanded ? (
    <span className="text-2xl font-bold">{isCountCard ? answered : isRanking ? ballots : total}</span>
  ) : (
    <span className="text-xs font-bold">{isCountCard ? answeredPct : leaderPct}%</span>
  );
  const headline = isCountCard
    ? s.answersNow(answered)
    : isMulti
      ? s.selectionsNow(total)
      : s.votesNow(isRanking ? ballots : total);
  const sub = isCountCard
    ? card.form === "number" && result?.numbers
      ? s.averageSoFar(fmtAmount(card, result.numbers.average))
      : answered === 0
        ? s.noCardVotes
        : null
    : total === 0 || leader === null
      ? s.noCardVotes
      : s.topAnswer(cardOptions(card)[leader]?.[lang] ?? "", leaderPct);

  return (
    <div className="mt-3 rounded-xl bg-[var(--space-surface-alt)] px-3 py-2.5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-label={expanded ? s.hideStats : s.showStats}
        className={`flex w-full text-start ${expanded ? "flex-col items-center gap-2" : "items-center gap-3"}`}
      >
        <Donut
          segments={segments}
          size={expanded ? 120 : 52}
          stroke={expanded ? 14 : 9}
          ariaLabel={`${s.cardResults}: ${headline}`}
          centerLabel={centerLabel}
        />
        <span className={`min-w-0 ${expanded ? "text-center" : "flex-1"}`}>
          <span className="block text-sm font-semibold">{headline}</span>
          {sub && <span className="block text-xs leading-snug text-[var(--dim)]">{sub}</span>}
        </span>
        <ChevronDown
          size={18}
          aria-hidden
          className={`shrink-0 text-[var(--dim)] transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
        />
      </button>
      {expanded && (
        <div className="mt-3 border-t border-[var(--border)] pt-3">
          <StatsDetail lang={lang} s={s} card={card} result={result} voterCount={voterCount} />
        </div>
      )}
    </div>
  );
}

// ── Dashboard (Vote tab landing) ───────────────────────────────────

function Dashboard({
  lang,
  s,
  cards,
  answers,
  hidden,
  lockedAreas,
  unansweredOnly,
  onToggleUnanswered,
  onOpenArea,
  onContinue,
  onSuggest,
}: {
  lang: Lang;
  s: S;
  cards: CardDef[];
  answers: Map<number, MyVote>;
  hidden: Set<number>;
  lockedAreas: Set<string>;
  unansweredOnly: boolean;
  onToggleUnanswered: (v: boolean) => void;
  onOpenArea: (areaId: string, cardId?: number) => void;
  onContinue: () => void;
  onSuggest: () => void;
}) {
  // Progress counts only the sections that are open: a locked section
  // is not missing work, it simply has not opened yet.
  const visible = cards.filter((c) => !hidden.has(c.id) && !lockedAreas.has(c.area));
  const isAnswered = (id: number) => {
    const v = answers.get(id);
    return !!v && v.kind !== "none";
  };
  const answered = visible.filter((c) => isAnswered(c.id)).length;
  const remaining = visible.length - answered;
  const allDone = answered === visible.length && visible.length > 0;
  // With the unanswered filter on, fully answered areas leave the list
  // and each remaining area shows how many cards are still open in it.
  const shownAreas = AREAS.map((area) => {
    const locked = lockedAreas.has(area.id);
    const areaCards = cards.filter((c) => c.area === area.id && !hidden.has(c.id));
    const done = areaCards.filter((c) => isAnswered(c.id)).length;
    return { area, areaCards, done, left: areaCards.length - done, locked };
    // Locked sections always stay listed, locked filter or not: they
    // are part of the journey, just not open yet.
  }).filter((row) => row.locked || !unansweredOnly || row.left > 0);
  return (
    <div>
      <h1 className="text-2xl font-semibold leading-snug">{s.welcomeTitle}</h1>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{s.welcomeSub}</p>

      <section className="mt-5 flex items-center gap-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <ProgressRing answered={answered} total={visible.length} s={s} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">
            {s.progressLine(answered, visible.length, visible.length > 0 ? Math.round((answered / visible.length) * 100) : 0)}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--border)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${visible.length > 0 ? Math.round((answered / visible.length) * 100) : 0}%` }}
            />
          </div>
          <button
            type="button"
            onClick={onContinue}
            className="mt-3 w-full rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--on-accent)]"
          >
            {allDone ? s.allDone : answered === 0 ? s.startBtn : s.continueBtn}
          </button>
        </div>
      </section>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-[var(--radius)] bg-[var(--surface)] px-4 py-3 shadow-sm">
        <span className="min-w-0">
          <span className="block text-sm font-semibold">{s.unansweredOnly}</span>
          <span className="block text-xs text-[var(--dim)]">{remaining > 0 ? s.remainingN(remaining) : s.allDone}</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={unansweredOnly}
          aria-label={s.unansweredOnly}
          onClick={() => onToggleUnanswered(!unansweredOnly)}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${unansweredOnly ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`}
        >
          <span
            className="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow"
            style={unansweredOnly ? { insetInlineEnd: 2 } : { insetInlineStart: 2 }}
            aria-hidden
          />
        </button>
      </div>

      <button
        type="button"
        onClick={onSuggest}
        className="mt-4 flex w-full items-center gap-3 rounded-[var(--radius)] bg-[var(--surface)] px-4 py-3.5 text-start shadow-sm"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e2f2e9] text-[var(--accent-deep)]">
          <Plus size={18} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{s.suggestCard}</span>
          <span className="block text-xs leading-relaxed text-[var(--dim)]">{s.suggestHelp}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-[var(--dim)] rtl:rotate-180" />
      </button>

      <h2 className="mt-7 text-sm font-semibold uppercase tracking-wide text-[var(--dim)]">{s.areas}</h2>
      {unansweredOnly && shownAreas.length === 0 ? (
        <p className="mt-3 rounded-[var(--radius)] bg-[var(--surface)] p-5 text-center text-sm text-[var(--dim)] shadow-sm">
          {s.allDone}
        </p>
      ) : (
        <ul className="mt-3 space-y-2.5 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 xl:grid-cols-3">
          {shownAreas.map(({ area, areaCards, done, left, locked }) => {
            if (locked) {
              return (
                <li key={area.id}>
                  <div
                    aria-label={`${area.name[lang]} — ${s.locked}`}
                    className="flex w-full items-center gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-3.5 text-start opacity-75 shadow-sm"
                  >
                    <AreaIcon area={area} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold leading-snug">{area.name[lang]}</span>
                      <span className="block truncate text-xs text-[var(--dim)]">{s.lockedNote}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--space-surface-alt)] px-2.5 py-1 text-xs font-semibold text-[var(--dim)]">
                      <Lock size={13} aria-hidden />
                      {s.locked}
                    </span>
                  </div>
                </li>
              );
            }
            return (
              <li key={area.id}>
                <button
                  type="button"
                  onClick={() => onOpenArea(area.id)}
                  className="flex w-full items-center gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-3.5 text-start shadow-sm"
                >
                  <AreaIcon area={area} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold leading-snug">{area.name[lang]}</span>
                    <span className="block truncate text-xs text-[var(--dim)]">
                      {unansweredOnly ? s.remainingN(left) : area.sub[lang]}
                    </span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
                      <span
                        className="block h-full rounded-full transition-all"
                        style={{
                          width: `${areaCards.length > 0 ? Math.round((done / areaCards.length) * 100) : 0}%`,
                          backgroundColor: area.color,
                        }}
                      />
                    </span>
                  </span>
                  <AreaDonut
                    done={done}
                    total={areaCards.length}
                    color={area.color}
                    ariaLabel={s.answeredOf(done, areaCards.length)}
                  />
                  <ChevronRight size={18} className="shrink-0 text-[var(--dim)] rtl:rotate-180" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ── Desktop side rails (voting card flow, lg and up only) ──────────
// On phones the flow stays exactly the single column it has always
// been; these rails exist only at desktop width, flanking the card:
// progress + areas + "your answers so far" on the start side, live
// results + your results in comparison with the team on the end side. In Arabic the
// grid mirrors with the page direction, like the reference.

function ProgressPanel({
  lang,
  s,
  cards,
  answers,
  hidden,
  lockedAreas,
  currentAreaId,
  onJumpArea,
}: {
  lang: Lang;
  s: S;
  cards: CardDef[];
  answers: Map<number, MyVote>;
  hidden: Set<number>;
  lockedAreas: Set<string>;
  currentAreaId: string;
  onJumpArea: (areaId: string) => void;
}) {
  const visibleCards = cards.filter((c) => !hidden.has(c.id) && !lockedAreas.has(c.area));
  const answeredCount = visibleCards.filter((c) => {
    const v = answers.get(c.id);
    return v && v.kind !== "none";
  }).length;
  const pct = visibleCards.length > 0 ? Math.round((answeredCount / visibleCards.length) * 100) : 0;
  return (
    <section className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm" aria-label={s.yourProgress}>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--dim)]">{s.yourProgress}</h3>
      <ul className="mt-3 space-y-1">
        {AREAS.map((area) => {
          const areaCards = cards.filter((c) => c.area === area.id && !hidden.has(c.id));
          const done = areaCards.filter((c) => {
            const v = answers.get(c.id);
            return v && v.kind !== "none";
          }).length;
          const active = area.id === currentAreaId;
          if (lockedAreas.has(area.id)) {
            return (
              <li key={area.id}>
                <div
                  aria-label={`${area.name[lang]} — ${s.locked}`}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-start opacity-70"
                >
                  <AreaIcon area={area} size={15} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold leading-snug">{area.name[lang]}</span>
                    <span className="block truncate text-[11px] text-[var(--dim)]">{s.lockedNote}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--dim)]">
                    <Lock size={13} aria-hidden />
                    {s.locked}
                  </span>
                </div>
              </li>
            );
          }
          return (
            <li key={area.id}>
              <button
                type="button"
                onClick={() => onJumpArea(area.id)}
                aria-current={active ? "true" : undefined}
                className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-start ${active ? "bg-[var(--space-surface-alt)]" : ""}`}
              >
                <AreaIcon area={area} size={15} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold leading-snug">{area.name[lang]}</span>
                  <span className="block truncate text-[11px] text-[var(--dim)]">{area.sub[lang]}</span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
                    <span
                      className="block h-full rounded-full transition-all"
                      style={{
                        width: `${areaCards.length > 0 ? Math.round((done / areaCards.length) * 100) : 0}%`,
                        backgroundColor: area.color,
                      }}
                    />
                  </span>
                </span>
                <span className="shrink-0 text-xs font-medium text-[var(--dim)]">
                  {done}/{areaCards.length}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
        <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-[var(--dim)]">{s.cardsAnswered(answeredCount, visibleCards.length)}</p>
    </section>
  );
}

/**
 * The voter's overall completion: how many of the cards on their path
 * (gate-hidden cards excluded, exactly as the dashboard counts) carry
 * an answer, and the percentage. Shared by the dashboard hero, the Me
 * page and the "Your answers so far" panel so the figure is the same
 * everywhere and updates live with the ballot.
 */
function progressOf(
  cards: CardDef[],
  answers: Map<number, MyVote>,
  hidden: Set<number>,
  lockedAreas: Set<string>,
): { answered: number; total: number; pct: number } {
  const visible = cards.filter((c) => !hidden.has(c.id) && !lockedAreas.has(c.area));
  const answered = visible.filter((c) => {
    const v = answers.get(c.id);
    return !!v && v.kind !== "none";
  }).length;
  const total = visible.length;
  return { answered, total, pct: total > 0 ? Math.round((answered / total) * 100) : 0 };
}

/** The overall-progress block: the "X of N cards — P%" line over a bar. */
function ProgressBlock({
  s,
  cards,
  answers,
  hidden,
  lockedAreas,
}: {
  s: S;
  cards: CardDef[];
  answers: Map<number, MyVote>;
  hidden: Set<number>;
  lockedAreas: Set<string>;
}) {
  const { answered, total, pct } = progressOf(cards, answers, hidden, lockedAreas);
  return (
    <section className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm" aria-label={s.progressLine(answered, total, pct)}>
      <p className="text-sm font-semibold">{s.progressLine(answered, total, pct)}</p>
      <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--border)]">
        <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
      </div>
    </section>
  );
}

function YourAnswersPanel({
  s,
  cards,
  cardMap,
  answers,
  hidden,
  lockedAreas,
  resultsById,
}: {
  s: S;
  cards: CardDef[];
  cardMap: Map<number, CardDef>;
  answers: Map<number, MyVote>;
  hidden: Set<number>;
  lockedAreas: Set<string>;
  resultsById: Map<number, CardResult>;
}) {
  // How the voter's own picks compare with the team's: for every choice
  // card they answered, is their pick the OTHER stakeholders' top
  // answer, the middle one, or the lower one? The comparison must run
  // against the other voters only — the voter's own vote is taken back
  // out of the team counts first. Ranking the pick inside totals that
  // include the voter themselves made every pick "Top" whenever the
  // voter was the only one who had answered the card (their pick had
  // the only vote, so it always ranked first). A card nobody else has
  // answered yet offers no comparison and is left out entirely.
  let top = 0;
  let middle = 0;
  let lower = 0;
  let eligible = 0;
  for (const [cardId, v] of answers) {
    // A multiple-choice answer counts by its best-placed selection.
    const picks: number[] =
      v.kind === "option" && v.optionIndex !== null ? [v.optionIndex] : v.kind === "multi" && v.selections ? v.selections : [];
    if (picks.length === 0) continue;
    const card = cardMap.get(cardId);
    if (!card || card.form === "ranking") continue;
    eligible += 1;
    const r = resultsById.get(cardId);
    if (!r) continue;
    const others = r.counts.map((c, i) => Math.max(0, c - (picks.includes(i) ? 1 : 0)));
    if (others.reduce((a, b) => a + b, 0) === 0) continue;
    // A pick's place is how many options the others chose MORE than it
    // (ties share the better place): 0 ahead → Top, 1 → Middle, 2+ → Lower.
    const ranks = picks.map((p) => others.filter((c) => c > (others[p] ?? 0)).length);
    const rank = Math.min(...ranks);
    if (rank === 0) top += 1;
    else if (rank === 1) middle += 1;
    else lower += 1;
  }
  const counted = top + middle + lower;
  const rows = [
    { label: s.segTop, n: top, color: SEGMENT_COLORS[0] ?? "#0e7a45" },
    { label: s.segMiddle, n: middle, color: SEGMENT_COLORS[1] ?? "#38b6d3" },
    { label: s.segLower, n: lower, color: SEGMENT_COLORS[2] ?? "#c9a227" },
  ];
  // Two different figures live in this panel and must not be confused:
  // the BAR (with the "answered X of N — P%" line) is the voter's own
  // completion progress, while the DONUT is the pro-rata split of their
  // compared answers across Top / Middle / Lower — as their answers
  // vary, the coloured segments vary. The donut is never a progress
  // ring, and the split legend below it is always visible.
  const prog = progressOf(cards, answers, hidden, lockedAreas);
  return (
    <section className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm" aria-label={s.yourAnswersSoFar}>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--dim)]">{s.yourAnswersSoFar}</h3>
      <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{s.yourAnswersCompare}</p>
      <div className="mt-3 flex items-center gap-4">
        <Donut
          segments={rows.map((row) => ({ value: row.n, color: row.color }))}
          size={92}
          stroke={13}
          ariaLabel={counted > 0 ? s.answersSummary(counted, top) : s.yourAnswersCompare}
          centerLabel={<span className="text-sm font-bold">{counted}</span>}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-snug">{s.progressLine(prog.answered, prog.total, prog.pct)}</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--border)]">
            <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${prog.pct}%` }} />
          </div>
        </div>
      </div>
      <div className="mt-3 border-t border-[var(--border)] pt-3">
        <ul className="space-y-1.5">
          {rows.map((row) => (
            <li key={row.label} className="flex items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} aria-hidden />
              <span className="flex-1">{row.label}</span>
              <span className="font-semibold">{counted > 0 ? Math.round((row.n / counted) * 100) : 0}%</span>
            </li>
          ))}
        </ul>
        {counted > 0 ? (
          <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">{s.answersSummary(counted, top)}</p>
        ) : (
          <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
            {eligible > 0 ? s.compareWaiting : s.noAnswersYet}
          </p>
        )}
      </div>
    </section>
  );
}

function LiveResultsPanel({
  lang,
  s,
  card,
  result,
  voterCount,
}: {
  lang: Lang;
  s: S;
  card: CardDef;
  result: CardResult | undefined;
  voterCount: number;
}) {
  const area = AREA_MAP.get(card.area);
  const areaColor = area?.color ?? "#17a05e";
  const m = statModel(card, result, voterCount);
  const segments = m.isCountCard
    ? [
        { value: m.answered, color: areaColor },
        { value: m.pending, color: "#c3cec6" },
      ]
    : m.values.map((v, i) => ({ value: v, color: m.isRanking ? m.colorOf(i) : (SEGMENT_COLORS[i] ?? "#999999") }));
  const headline = m.isCountCard
    ? s.answersNow(m.answered)
    : m.isMulti
      ? s.selectionsNow(m.total)
      : s.votesNow(m.isRanking ? m.ballots : m.total);
  return (
    <section className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm" aria-label={s.liveResults}>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--dim)]">{s.liveResults}</h3>
      <div className="mt-3 flex justify-center">
        <Donut
          segments={segments}
          size={110}
          stroke={13}
          ariaLabel={`${s.cardResults}: ${headline}`}
          centerLabel={<span className="text-xl font-bold">{m.isCountCard ? m.answered : m.isRanking ? m.ballots : m.total}</span>}
        />
      </div>
      <div className="mt-3">
        <StatsDetail lang={lang} s={s} card={card} result={result} voterCount={voterCount} />
      </div>
    </section>
  );
}

function TeamResultsPanel({
  lang,
  s,
  cards,
  resultsById,
  lockedAreas,
}: {
  lang: Lang;
  s: S;
  cards: CardDef[];
  resultsById: Map<number, CardResult>;
  lockedAreas: Set<string>;
}) {
  return (
    <section className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm" aria-label={s.teamBySection}>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--dim)]">{s.teamBySection}</h3>
      <ul className="mt-3 space-y-3">
        {AREAS.map((area) => {
          // Per section: the average share of the leading answer across
          // that section's answered choice cards — how decisively the
          // team is landing in this section so far.
          let sum = 0;
          let n = 0;
          for (const c of cards) {
            if (c.area !== area.id) continue;
            if (c.form === "number" || c.form === "open" || c.form === "commitment" || c.form === "matrix") continue;
            const r = resultsById.get(c.id);
            if (!r || r.total === 0) continue;
            const vals = c.form === "ranking" ? (r.rankCounts?.map((rc) => rc[0] ?? 0) ?? []) : r.counts;
            const t = vals.reduce((a, b) => a + b, 0);
            if (t === 0 || vals.length === 0) continue;
            sum += Math.max(...vals) / t;
            n += 1;
          }
          const pct = n > 0 ? Math.round((sum / n) * 100) : 0;
          if (lockedAreas.has(area.id)) {
            return (
              <li key={area.id} className="opacity-70">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium">{area.name[lang]}</span>
                  <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--dim)]">
                    <Lock size={13} aria-hidden />
                    {s.locked}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--border)]" />
              </li>
            );
          }
          return (
            <li key={area.id}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">{area.name[lang]}</span>
                <span className="shrink-0 text-xs font-semibold">{pct}%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--border)]">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: area.color }} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ── Card flow ──────────────────────────────────────────────────────

export interface VoteHandlers {
  option: (cardId: number, optionIndex: number) => void;
  multi: (cardId: number, selections: number[]) => void;
  matrix: (cardId: number, picks: (number | null)[]) => void;
  noView: (cardId: number) => void;
  ranking: (cardId: number, order: number[]) => void;
  number: (cardId: number, value: number) => void;
  text: (cardId: number, value: string) => void;
}

function Flow({
  lang,
  s,
  cards,
  cardMap,
  area,
  startCardId,
  answers,
  hidden,
  lockedAreas,
  unansweredOnly,
  onToggleUnanswered,
  resultsById,
  voterCount,
  handlers,
  saveError,
  onExit,
  onOpenNote,
  onJumpArea,
  onCurrentCard,
}: {
  lang: Lang;
  s: S;
  cards: CardDef[];
  cardMap: Map<number, CardDef>;
  area: AreaDef;
  startCardId: number | null;
  answers: Map<number, MyVote>;
  hidden: Set<number>;
  lockedAreas: Set<string>;
  unansweredOnly: boolean;
  onToggleUnanswered: (v: boolean) => void;
  resultsById: Map<number, CardResult>;
  voterCount: number;
  handlers: VoteHandlers;
  saveError: string;
  onExit: () => void;
  onOpenNote: (cardId: number) => void;
  onJumpArea: (areaId: string) => void;
  onCurrentCard: (card: CardDef | null) => void;
}) {
  const areaCards = useMemo(
    () => cards.filter((c) => c.area === area.id && !hidden.has(c.id)),
    [cards, area.id, hidden],
  );
  const [currentId, setCurrentId] = useState<number>(
    () => (startCardId && areaCards.some((c) => c.id === startCardId) ? startCardId : areaCards[0]?.id ?? 0),
  );
  // Unanswered-only filter: the flow walks just the cards this voter
  // has not answered yet. The card currently on screen always stays in
  // the list (even the moment it gets answered), so answering never
  // yanks the voter to another card; if every card in the area is
  // answered, the filter falls back to the full area list.
  const visible = useMemo(() => {
    if (!unansweredOnly) return areaCards;
    const isAnswered = (c: CardDef) => {
      const v = answers.get(c.id);
      return !!v && v.kind !== "none";
    };
    const rest = areaCards.filter((c) => !isAnswered(c) || c.id === currentId);
    return rest.length > 0 ? rest : areaCards;
  }, [areaCards, answers, unansweredOnly, currentId]);
  const [justSaved, setJustSaved] = useState(false);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Full statistics start folded on every card; moving to another card
  // (Next, Back or swipe) folds them again.
  const [statsOpen, setStatsOpen] = useState(false);
  useEffect(() => {
    setStatsOpen(false);
  }, [currentId]);

  const pos = Math.max(0, visible.findIndex((c) => c.id === currentId));
  const card = visible[pos] ?? visible[0];
  useEffect(() => {
    if (card && card.id !== currentId) setCurrentId(card.id);
  }, [card, currentId]);
  // The SYNC Assistant answers about the card on screen, so the flow
  // reports every current-card change up to the app shell (which hands
  // it to the Assistant), and clears it when the flow unmounts or the
  // section turns out to be locked — on those screens no card is
  // being asked about.
  const reportCardRef = useRef(onCurrentCard);
  reportCardRef.current = onCurrentCard;
  const areaLocked = lockedAreas.has(area.id);
  useEffect(() => {
    reportCardRef.current(areaLocked ? null : (card ?? null));
  }, [card, areaLocked]);
  useEffect(() => () => reportCardRef.current(null), []);
  if (!card) return null;

  const flashSaved = () => {
    setJustSaved(true);
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setJustSaved(false), 1200);
  };

  // ── Card-to-card movement ────────────────────────────────────────
  // Finger swipe navigation (Ayham reversed his 2026-12-27 no-swipe
  // call on 2026-12-28 and asked for it back): a horizontal finger
  // swipe flips the card — left for next, right for previous, the same
  // directions the slide animation and the arrow keys already use.
  // The guards keep the gesture safe: vertical-dominant drags stay
  // page scrolls, drags that start on a control (slider, field,
  // button, drag handle) never engage, the card follows the finger
  // only past a clear horizontal threshold, and a short drag springs
  // back instead of flipping. The Next/Back buttons, the desktop
  // arrow keys and the area/dashboard navigation keep working;
  // voting never moves the card on its own.
  const cardWrapRef = useRef<HTMLDivElement>(null);
  const animBusyRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [cardOffset, setCardOffset] = useState(0);
  const [cardAnim, setCardAnim] = useState(false);
  const reducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  useEffect(
    () => () => {
      timersRef.current.forEach((t) => clearTimeout(t));
    },
    [],
  );
  const later = (fn: () => void, ms: number) => {
    timersRef.current.push(setTimeout(fn, ms));
  };

  const slideTo = (targetPos: number, dir: 1 | -1) => {
    const target = visible[targetPos];
    if (!target || target.id === currentId) return;
    if (reducedMotion || animBusyRef.current) {
      setCardAnim(false);
      setCardOffset(0);
      setCurrentId(target.id);
      return;
    }
    animBusyRef.current = true;
    const width = cardWrapRef.current?.clientWidth ?? 360;
    setCardAnim(true);
    setCardOffset(-dir * width);
    later(() => {
      setCardAnim(false);
      setCardOffset(dir * width);
      setCurrentId(target.id);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setCardAnim(true);
          setCardOffset(0);
          later(() => {
            animBusyRef.current = false;
            setCardAnim(false);
          }, 240);
        });
      });
    }, 210);
  };

  const goTo = (index: number) => {
    if (index === pos) return;
    slideTo(index, index > pos ? 1 : -1);
  };

  // ── Finger swipe (see the movement note above) ───────────────────
  // The answer options are full-width buttons covering most of the
  // card, so a swipe must be allowed to START on a button — what
  // protects the vote is the click suppression below: once a drag
  // has engaged as a swipe, the click the finger release would
  // otherwise fire on that button is swallowed, so a swipe never
  // also votes. Fields and sliders keep their own gestures.
  const swipeRef = useRef<{ x: number; y: number; live: boolean; engaged: boolean } | null>(null);
  const swipeSuppressAt = useRef(0);
  const onCardTouchStart = (e: React.TouchEvent) => {
    if (animBusyRef.current || e.touches.length !== 1) {
      swipeRef.current = null;
      return;
    }
    const t = e.target as HTMLElement | null;
    if (t?.closest('input, textarea, select, [data-no-swipe]')) {
      swipeRef.current = null;
      return;
    }
    const touch = e.touches[0];
    swipeRef.current = { x: touch.clientX, y: touch.clientY, live: true, engaged: false };
  };
  const onCardClickCapture = (e: React.MouseEvent) => {
    if (Date.now() - swipeSuppressAt.current < 400) {
      swipeSuppressAt.current = 0;
      e.preventDefault();
      e.stopPropagation();
    }
  };
  const onCardTouchMove = (e: React.TouchEvent) => {
    const st = swipeRef.current;
    if (!st?.live || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - st.x;
    const dy = touch.clientY - st.y;
    if (!st.engaged) {
      if (Math.abs(dx) < 12) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        // A vertical-dominant drag is a page scroll, never a swipe.
        st.live = false;
        return;
      }
      st.engaged = true;
      setCardAnim(false);
    }
    if (reducedMotion) return;
    const pastStart = pos === 0 && dx > 0;
    const pastEnd = pos === visible.length - 1 && dx < 0;
    setCardOffset(pastStart || pastEnd ? dx * 0.35 : dx);
  };
  const onCardTouchEnd = (e: React.TouchEvent) => {
    const st = swipeRef.current;
    swipeRef.current = null;
    if (!st?.live || !st.engaged) return;
    swipeSuppressAt.current = Date.now();
    const dx = e.changedTouches[0].clientX - st.x;
    if (dx <= -70 && pos < visible.length - 1) {
      setCardOffset(0);
      slideTo(pos + 1, 1);
    } else if (dx >= 70 && pos > 0) {
      setCardOffset(0);
      slideTo(pos - 1, -1);
    } else {
      setCardAnim(true);
      setCardOffset(0);
      later(() => setCardAnim(false), 220);
    }
  };
  // Voting stays on the same card (Ayham's request): the chosen option
  // stays highlighted, the stats update in place, and the voter can change
  // their pick or unfold the statistics before moving on. Moving between
  // cards is manual only — the Next/Back buttons and navigation.
  const answerStay = (fn: () => void) => {
    fn();
    flashSaved();
  };

  const vote = answers.get(card.id);
  const isLast = pos === visible.length - 1;

  // Keyboard navigation (desktop): arrow keys move between cards —
  // the forward key follows the reading direction — and 1/2/3 pick an
  // option on choice cards. Typing in a field or in the note sheet
  // never triggers it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lockedAreas.has(area.id)) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          target.closest('[role="dialog"]'))
      ) {
        return;
      }
      const nextKey = lang === "ar" ? "ArrowLeft" : "ArrowRight";
      const prevKey = lang === "ar" ? "ArrowRight" : "ArrowLeft";
      if (e.key === nextKey) {
        if (pos < visible.length - 1) goTo(pos + 1);
      } else if (e.key === prevKey) {
        if (pos > 0) goTo(pos - 1);
      } else if (e.key === "1" || e.key === "2" || e.key === "3") {
        if (
          card.form !== "ranking" &&
          card.form !== "number" &&
          card.form !== "open" &&
          card.form !== "commitment" &&
          card.form !== "multi" &&
          card.form !== "matrix"
        ) {
          const idx = Number(e.key) - 1;
          if (idx < cardOptions(card).length) answerStay(() => handlers.option(card.id, idx));
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // A locked section's cards cannot be opened at all: however the
  // voter arrived here (a stale jump from Me, the desktop rail), the
  // flow shows the lock state instead of a card.
  if (lockedAreas.has(area.id)) {
    return (
      <div className="mx-auto max-w-xl py-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--space-surface-alt)] text-[var(--dim)]">
          <Lock size={26} aria-hidden />
        </span>
        <h2 className="mt-4 text-xl font-semibold">
          {area.name[lang]} — {s.locked}
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--dim)]">{s.lockedNote}</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--on-accent)]"
        >
          {s.home}
        </button>
      </div>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-[290px_minmax(0,1fr)_310px] lg:items-start lg:gap-6">
      <aside className="hidden lg:sticky lg:top-24 lg:block lg:space-y-4">
        <ProgressPanel lang={lang} s={s} cards={cards} answers={answers} hidden={hidden} lockedAreas={lockedAreas} currentAreaId={area.id} onJumpArea={onJumpArea} />
        <YourAnswersPanel s={s} cards={cards} cardMap={cardMap} answers={answers} hidden={hidden} lockedAreas={lockedAreas} resultsById={resultsById} />
      </aside>
      <div className="min-w-0">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{area.name[lang]}</span>
          <span className="block truncate text-xs text-[var(--dim)]">{ITEM_MAP.get(card.item)?.name[lang] ?? ""}</span>
        </span>
        {justSaved && (
          <span className="flex items-center gap-1 rounded-full bg-[#14201a] px-2.5 py-1 text-xs font-medium text-white">
            <Check size={13} strokeWidth={3} /> {s.saved}
          </span>
        )}
      </div>
      <PositionSlider
        pos={pos}
        total={visible.length}
        color={area.color}
        label={s.jumpToCard}
        rtl={lang === "ar"}
        onGo={goTo}
      />
      <div className="mt-3 flex">
        <button
          type="button"
          aria-pressed={unansweredOnly}
          onClick={() => onToggleUnanswered(!unansweredOnly)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-sm ${
            unansweredOnly ? "bg-[var(--accent)] text-white" : "bg-[var(--surface)] text-[var(--dim)]"
          }`}
        >
          {s.unansweredOnly}
        </button>
      </div>

      <div
        ref={cardWrapRef}
        className="mt-4 overflow-x-clip"
        onTouchStart={onCardTouchStart}
        onTouchMove={onCardTouchMove}
        onTouchEnd={onCardTouchEnd}
        onTouchCancel={onCardTouchEnd}
        onClickCapture={onCardClickCapture}
      >
      <section
        className="relative rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm"
        style={{
          transform: `translateX(${cardOffset}px)`,
          transition: cardAnim ? "transform 220ms ease" : "none",
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <FormChip card={card} lang={lang} />
          <AreaIcon area={area} size={16} />
        </div>
        <CardStats
          lang={lang}
          s={s}
          card={card}
          result={resultsById.get(card.id)}
          voterCount={voterCount}
          expanded={statsOpen}
          onToggle={() => setStatsOpen((o) => !o)}
        />
        <h2 className="mt-4 text-center text-xl font-semibold leading-snug">{card.q[lang]}</h2>
        {card.suggestedBy && (
          <p className="mt-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e2f2e9] px-2.5 py-1 text-xs font-semibold text-[var(--accent-deep)]">
              <PenLine size={12} aria-hidden />
              {s.suggestedBy(card.suggestedBy)}
            </span>
          </p>
        )}
        {card.note && <p className="mt-2 text-center text-sm leading-relaxed text-[var(--dim)]">{card.note[lang]}</p>}
        {card.hint && <p className="mt-2 text-center text-sm leading-relaxed text-[var(--dim)]">{card.hint[lang]}</p>}
        {!card.note &&
          !card.hint &&
          (card.form === "ranking" ||
            card.form === "number" ||
            card.form === "multi" ||
            card.form === "matrix") && (
            <p className="mt-2 text-center text-sm leading-relaxed text-[var(--dim)]">{FORM_HELP[card.form][lang]}</p>
          )}

        <CardBody
          key={card.id}
          lang={lang}
          s={s}
          card={card}
          vote={vote}
          areaColor={area.color}
          handlers={{
            ...handlers,
            option: (id, idx) => answerStay(() => handlers.option(id, idx)),
            multi: (id, sel) => answerStay(() => handlers.multi(id, sel)),
            matrix: (id, picks) => answerStay(() => handlers.matrix(id, picks)),
            ranking: (id, order) => answerStay(() => handlers.ranking(id, order)),
            number: (id, value) => answerStay(() => handlers.number(id, value)),
            text: (id, value) => answerStay(() => handlers.text(id, value)),
            noView: (id) => answerStay(() => handlers.noView(id)),
          }}
        />

        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <button
            type="button"
            onClick={() => onOpenNote(card.id)}
            aria-label={voteHasNote(vote) ? s.editNote : s.addNote}
            className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-1 text-start"
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-deep)]">
              <Plus size={16} />
              {s.addNote}
            </span>
            {vote?.noteTitle && (
              <span className="text-sm font-semibold leading-snug text-[var(--dim)]">{vote.noteTitle}</span>
            )}
          </button>
          {vote && voteHasNote(vote) && (vote.noteReason || vote.noteText) && (
            <div className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
              {[vote.noteReason ? s.reasons[vote.noteReason] : "", vote.noteText ?? ""].filter(Boolean).join(" · ")}
            </div>
          )}
        </div>

      </section>
      </div>

      {saveError && (
        <p role="alert" className="mt-3 text-center text-sm text-red-600">
          {saveError}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={pos === 0}
          onClick={() => goTo(pos - 1)}
          className="rounded-xl bg-[var(--surface)] px-4 py-2.5 text-sm font-medium shadow-sm disabled:opacity-40"
        >
          {s.back}
        </button>
        <span className="text-xs text-[var(--dim)]">{s.cardOf(pos + 1, visible.length)}</span>
        {isLast ? (
          <button
            type="button"
            onClick={onExit}
            className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--on-accent)]"
          >
            {s.done}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => goTo(pos + 1)}
            className="rounded-xl bg-[var(--surface)] px-4 py-2.5 text-sm font-medium shadow-sm"
          >
            {s.next}
          </button>
        )}
      </div>
      <p className="mt-3 hidden text-center text-xs text-[var(--dim)] lg:block">{s.keyboardHint}</p>
      </div>
      <aside className="hidden lg:sticky lg:top-24 lg:block lg:space-y-4">
        <LiveResultsPanel lang={lang} s={s} card={card} result={resultsById.get(card.id)} voterCount={voterCount} />
        <TeamResultsPanel lang={lang} s={s} cards={cards} resultsById={resultsById} lockedAreas={lockedAreas} />
      </aside>
    </div>
  );
}

function CardBody({
  lang,
  s,
  card,
  vote,
  areaColor,
  handlers,
}: {
  lang: Lang;
  s: S;
  card: CardDef;
  vote: MyVote | undefined;
  areaColor: string;
  handlers: VoteHandlers;
}) {
  if (card.form === "multi") {
    return <MultiBody lang={lang} s={s} card={card} vote={vote} handlers={handlers} />;
  }
  if (card.form === "matrix") {
    return <MatrixBody lang={lang} s={s} card={card} vote={vote} handlers={handlers} />;
  }
  if (card.form === "ranking") {
    return <RankingBody lang={lang} s={s} card={card} vote={vote} handlers={handlers} />;
  }
  if (card.form === "number") {
    return <NumberBody lang={lang} s={s} card={card} vote={vote} handlers={handlers} />;
  }
  if (card.form === "open" || card.form === "commitment") {
    return <TextBody lang={lang} s={s} card={card} vote={vote} handlers={handlers} />;
  }
  const options = cardOptions(card);
  const selected = vote?.kind === "option" ? vote.optionIndex : null;
  const isNoView = vote?.kind === "noview";
  return (
    <div className="mt-6 space-y-2.5">
      {options.map((opt, i) => {
        const isSel = selected === i;
        const gateStyle =
          card.form === "gate"
            ? i === 0
              ? "bg-[#0e7a45] text-white border-transparent"
              : i === 1
                ? "bg-[#38b6d3] text-white border-transparent"
                : "bg-[#c9a227] text-white border-transparent"
            : "";
        return (
          <button
            key={i}
            type="button"
            onClick={() => handlers.option(card.id, i)}
            aria-pressed={isSel}
            className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-start text-[15px] font-semibold ${
              card.form === "gate"
                ? gateStyle
                : isSel
                  ? "border-transparent text-white"
                  : "border-[var(--border)] bg-[var(--surface)]"
            }`}
            style={card.form !== "gate" && isSel ? { backgroundColor: areaColor } : undefined}
          >
            {card.form === "gate" && i === 0 && <Star size={17} className="shrink-0" fill="currentColor" />}
            <span className="flex-1">{opt[lang]}</span>
            {isSel && <Check size={18} strokeWidth={3} className="shrink-0" />}
          </button>
        );
      })}
      <NoViewButton s={s} active={isNoView} onClick={() => handlers.noView(card.id)} />
    </div>
  );
}

/**
 * Multiple-choice card body: the voter ticks any number of options
 * (checkboxes, not radio behaviour) and every tick saves immediately —
 * like a single-choice tap — so the card's donut recalculates from the
 * selections actually made. Unticking the last option clears the
 * answer. Ticking an option clears a previous No view; tapping No view
 * clears the ticks, matching the single-choice card's behaviour.
 */
/** The "No view / not my area" button, shared by every card body:
 * a real bordered button (not bare text), highlighted with a tick
 * while it is the voter's current answer. */
function NoViewButton({ s, active, onClick }: { s: S; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`w-full rounded-xl border px-4 py-2.5 text-sm font-semibold ${
        active
          ? "border-transparent bg-[var(--space-surface-alt)] text-[var(--text)]"
          : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
      }`}
    >
      {s.noView}
      {active ? " ✓" : ""}
    </button>
  );
}

function MultiBody({
  lang,
  s,
  card,
  vote,
  handlers,
}: {
  lang: Lang;
  s: S;
  card: CardDef;
  vote: MyVote | undefined;
  handlers: VoteHandlers;
}) {
  const [picked, setPicked] = useState<number[]>(() =>
    vote?.kind === "multi" && vote.selections ? [...vote.selections] : [],
  );
  const [noView, setNoView] = useState<boolean>(() => vote?.kind === "noview");
  const items = cardOptions(card);
  const toggle = (item: number) => {
    const next = picked.includes(item) ? picked.filter((x) => x !== item) : [...picked, item];
    setPicked(next);
    setNoView(false);
    handlers.multi(card.id, [...next].sort((a, b) => a - b));
  };
  const chooseNoView = () => {
    setPicked([]);
    setNoView(true);
    handlers.noView(card.id);
  };
  return (
    <div className="mt-6">
      <div className="space-y-2.5">
        {items.map((item, i) => {
          const isPicked = picked.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              aria-pressed={isPicked}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-start text-[15px] font-semibold ${
                isPicked ? "border-[var(--accent)] bg-[#e9f7ef]" : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                  isPicked ? "border-transparent bg-[var(--accent)] text-white" : "border-[var(--border)] text-transparent"
                }`}
                aria-hidden
              >
                <Check size={15} strokeWidth={3.5} />
              </span>
              <span className="flex-1">{item[lang]}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2.5">
        <NoViewButton s={s} active={noView} onClick={chooseNoView} />
      </div>
    </div>
  );
}

/**
 * Pricing-matrix card body: one row per attendee category, one price
 * column per row — the voter builds their own pricing matrix by
 * tapping one price dot in each row. Every tap saves at once, exactly
 * like a single-choice tap: tapping another price in the same row
 * moves that row's dot, and tapping the row's chosen price again
 * clears just that row. Rows can be priced in any order, and a
 * partially priced matrix is a valid saved answer.
 */
function MatrixBody({
  lang,
  card,
  vote,
  handlers,
}: {
  lang: Lang;
  s: S;
  card: CardDef;
  vote: MyVote | undefined;
  handlers: VoteHandlers;
}) {
  const rows = card.matrixRows ?? [];
  const [picks, setPicks] = useState<(number | null)[]>(() =>
    rows.map((_, i) => (vote?.kind === "matrix" && vote.matrix ? (vote.matrix[i] ?? null) : null)),
  );
  const choose = (row: number, col: number) => {
    const next = picks.map((p, i) => (i === row ? (p === col ? null : col) : p));
    setPicks(next);
    handlers.matrix(card.id, next);
  };
  return (
    <div className="mt-6 space-y-4">
      {rows.map((row, r) => (
        <div key={r}>
          <p className="text-sm font-semibold">{row[lang]}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label={row[lang]}>
            {matrixColumns(card, lang).map(({ label, index: c }) => {
              const isSel = picks[r] === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => choose(r, c)}
                  aria-pressed={isSel}
                  aria-label={`${row[lang]}: ${label}`}
                  className={`rounded-full border px-3 py-2 text-sm font-semibold ${
                    isSel
                      ? "border-transparent bg-[var(--accent)] text-white"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Ranking card body: every tap saves at once, exactly like a
 * single-choice tap — there is no Save step. Tapping an unranked item
 * gives it the next rank number and saves; tapping an already ranked
 * item releases its number, the remaining ranks re-flow (rank 2
 * becomes rank 1, and so on), and that saves too; Reset clears all
 * numbers and saves the cleared state. Partial rankings (one or two
 * picks) are valid saved answers: each picked position earns its
 * 50/35 weighted points, and the card's donut updates after every tap.
 */
function RankingBody({
  lang,
  s,
  card,
  vote,
  handlers,
}: {
  lang: Lang;
  s: S;
  card: CardDef;
  vote: MyVote | undefined;
  handlers: VoteHandlers;
}) {
  const [order, setOrder] = useState<number[]>(() =>
    vote?.kind === "ranking" && vote.ranking ? [...vote.ranking] : [],
  );
  const items = cardOptions(card);
  const toggle = (item: number) => {
    const next = order.includes(item) ? order.filter((x) => x !== item) : order.length < 3 ? [...order, item] : order;
    if (next === order) return;
    setOrder(next);
    handlers.ranking(card.id, next);
  };
  const reset = () => {
    if (order.length === 0) return;
    setOrder([]);
    handlers.ranking(card.id, []);
  };
  return (
    <div className="mt-6">
      <div className="space-y-2.5">
        {items.map((item, i) => {
          const rank = order.indexOf(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              aria-pressed={rank >= 0}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-start text-[15px] font-medium ${
                rank >= 0 ? "border-[var(--accent)] bg-[#e9f7ef]" : "border-[var(--border)]"
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  rank >= 0 ? "bg-[var(--accent)] text-white" : "bg-[var(--space-surface-alt)] text-[var(--dim)]"
                }`}
              >
                {rank >= 0 ? rank + 1 : "·"}
              </span>
              <span className="flex-1">{item[lang]}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4">
        <button
          type="button"
          onClick={reset}
          disabled={order.length === 0}
          className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium disabled:opacity-40"
        >
          {s.reset}
        </button>
      </div>
    </div>
  );
}

/**
 * Number card body: no Save button — the value saves by itself. A
 * short pause in typing (debounced) or leaving the field saves the
 * current valid value; an empty or invalid field saves nothing, so
 * the last saved value stands until a new valid one replaces it.
 */
function NumberBody({
  lang,
  s,
  card,
  vote,
  handlers,
}: {
  lang: Lang;
  s: S;
  card: CardDef;
  vote: MyVote | undefined;
  handlers: VoteHandlers;
}) {
  const [value, setValue] = useState<string>(() => (vote?.kind === "number" && vote.numberValue !== null ? String(vote.numberValue) : ""));
  const [noView, setNoView] = useState<boolean>(() => vote?.kind === "noview");
  const savedRef = useRef<number | null>(vote?.kind === "number" && vote.numberValue !== null ? vote.numberValue : null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveNow = (raw: string) => {
    const n = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(n) || n <= 0 || n > 100_000_000) return;
    if (n === savedRef.current) return;
    savedRef.current = n;
    handlers.number(card.id, n);
  };
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const onChange = (raw: string) => {
    setValue(raw);
    if (noView) setNoView(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => saveNow(raw), 700);
  };
  const chooseNoView = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setValue("");
    savedRef.current = null;
    setNoView(true);
    handlers.noView(card.id);
  };
  const onBlur = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    saveNow(value);
  };
  const isMoney = card.unit !== "count";
  const label = card.unit === "usdMonth" ? s.usdMonth : card.unit === "usd" ? s.usd : s.countLabel;
  return (
    <div className="mt-6">
      <label className="block text-sm font-medium text-[var(--dim)]" htmlFor={`salary-${card.id}`}>
        {label}
      </label>
      <div className="mt-2 flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-1 focus-within:border-[var(--accent)]">
        {isMoney && <span className="text-lg font-semibold text-[var(--dim)]">$</span>}
        <input
          {...FIELDS.castVote.numberValue}
          id={`salary-${card.id}`}
          inputMode="numeric"
          placeholder={isMoney ? s.salaryPlaceholder : s.countPlaceholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="w-full bg-transparent py-2.5 text-lg font-semibold outline-none"
        />
      </div>
      <span className="sr-only">{lang === "ar" ? "المبلغ" : "Amount"}</span>
      <div className="mt-3">
        <NoViewButton s={s} active={noView} onClick={chooseNoView} />
      </div>
    </div>
  );
}

/**
 * Open / commitment text card body: no Save button — the text saves
 * by itself. A short pause in typing (debounced) or leaving the field
 * saves the current text; blank text saves nothing, so the last saved
 * answer stands until new text replaces it.
 */
function TextBody({
  lang,
  s,
  card,
  vote,
  handlers,
}: {
  lang: Lang;
  s: S;
  card: CardDef;
  vote: MyVote | undefined;
  handlers: VoteHandlers;
}) {
  const [value, setValue] = useState<string>(() => (vote?.kind === "text" ? (vote.textValue ?? "") : ""));
  const [noView, setNoView] = useState<boolean>(() => vote?.kind === "noview");
  const savedRef = useRef<string>(vote?.kind === "text" ? (vote.textValue ?? "") : "");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveNow = (raw: string) => {
    const t = raw.trim();
    if (t === "" || t === savedRef.current) return;
    savedRef.current = t;
    handlers.text(card.id, t);
  };
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const onChange = (raw: string) => {
    setValue(raw);
    if (noView) setNoView(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => saveNow(raw), 900);
  };
  const chooseNoView = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setValue("");
    savedRef.current = "";
    setNoView(true);
    handlers.noView(card.id);
  };
  const onBlur = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    saveNow(value);
  };
  return (
    <div className="mt-6">
      <textarea
        {...FIELDS.castVote.textValue}
        aria-label={card.q[lang]}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        rows={5}
        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[15px] leading-relaxed outline-none focus:border-[var(--accent)]"
      />
      <div className="mt-1 text-end text-xs text-[var(--dim)]">{value.length}/2000</div>
      <div className="mt-3">
        <NoViewButton s={s} active={noView} onClick={chooseNoView} />
      </div>
    </div>
  );
}

// ── Results ────────────────────────────────────────────────────────

function winnerIndex(counts: number[]): number | null {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total === 0) return null;
  let best = 0;
  counts.forEach((c, i) => {
    if (c > (counts[best] ?? 0)) best = i;
  });
  return best;
}

function DerivedPanel({ s, byId }: { s: S; byId: Map<number, CardResult> }) {
  const win = (cardId: number): number | null => {
    const r = byId.get(cardId);
    if (!r) return null;
    const w = winnerIndex(r.counts);
    if (w === null) return null;
    return OPTION_VALUES[cardId]?.[w] ?? null;
  };
  const spark = win(17);
  const scale = win(18);
  const perFounder = win(30);
  const guests = win(9);
  const capacityResult = byId.get(42);
  const capacityWin = capacityResult ? winnerIndex(capacityResult.counts) : null;

  const meetings = spark !== null && scale !== null && perFounder !== null ? (spark + scale) * perFounder : null;
  let capacity: string | null = null;
  if (guests !== null && capacityWin !== null) {
    if (capacityWin === 0) capacity = fmt(guests);
    else if (capacityWin === 1) capacity = fmt(Math.round(guests * 1.5));
    else capacity = s.derivedCapacityLargest;
  }
  if (meetings === null && capacity === null) {
    return (
      <section className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <h2 className="text-sm font-semibold">{s.derivedTitle}</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">{s.derivedWaiting}</p>
      </section>
    );
  }
  return (
    <section className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
      <h2 className="text-sm font-semibold">{s.derivedTitle}</h2>
      <div className="mt-3 space-y-3">
        {meetings !== null && (
          <div>
            <p className="text-2xl font-bold text-[var(--accent-deep)]">{fmt(meetings)}</p>
            <p className="text-sm font-medium">{s.derivedMeetings}</p>
            <p className="text-xs text-[var(--dim)]">{s.derivedMeetingsNote}</p>
          </div>
        )}
        {capacity !== null && (
          <div>
            <p className="text-2xl font-bold text-[var(--accent-deep)]">{capacity}</p>
            <p className="text-sm font-medium">{s.derivedCapacity}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function ResultCard({ lang, s, card, result }: { lang: Lang; s: S; card: CardDef; result: CardResult | undefined }) {
  const area = AREA_MAP.get(card.area);
  const r: CardResult = result ?? {
    cardId: card.id,
    total: 0,
    noView: 0,
    counts: [0, 0, 0],
    rankCounts: null,
    matrixCounts: null,
    numbers: null,
    texts: [],
  };
  return (
    <article className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex items-start gap-2">
        <span className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: area?.color }} aria-hidden />
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold leading-snug">{card.q[lang]}</h3>
          <span className="mt-1.5 inline-flex flex-wrap items-center gap-1.5">
            <FormChip card={card} lang={lang} />
            {card.suggestedBy && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e2f2e9] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-deep)]">
                <PenLine size={11} aria-hidden />
                {s.suggestedBy(card.suggestedBy)}
              </span>
            )}
          </span>
        </div>
      </div>

      {card.form === "matrix" ? (
        r.total > 0 ? (
          <div className="mt-3">
            <MatrixStats lang={lang} s={s} card={card} result={r} />
            <p className="mt-2 text-xs text-[var(--dim)]">{s.answersN(r.total)}</p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[var(--dim)]">{s.noAnswersYet}</p>
        )
      ) : card.form === "number" ? (
        r.numbers ? (
          <div className="mt-3">
            <p className="text-2xl font-bold" style={{ color: area?.color }}>
              {fmtAmount(card, r.numbers.average)}
              <span className="ms-2 text-sm font-medium text-[var(--dim)]">
                {s.average}
                {unitSuffix(card, s)}
              </span>
            </p>
            <p className="mt-1 text-xs text-[var(--dim)]">
              {s.answersN(r.numbers.count)} · {s.range(fmtAmount(card, r.numbers.min), fmtAmount(card, r.numbers.max))}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[var(--dim)]">{s.noAnswersYet}</p>
        )
      ) : card.form === "open" || card.form === "commitment" ? (
        r.texts.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {r.texts.map((text, i) => (
              <li key={i} className="rounded-xl bg-[var(--space-surface-alt)] px-3 py-2 text-sm leading-relaxed">
                {text}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-[var(--dim)]">{s.noAnswersYet}</p>
        )
      ) : card.form === "ranking" ? (
        <div className="mt-3 space-y-2.5">
          {cardOptions(card).map((item, i) => {
            const firsts = r.rankCounts?.[i]?.[0] ?? 0;
            const pct = r.total > 0 ? Math.round((firsts / r.total) * 100) : 0;
            return (
              <div key={i}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium">{item[lang]}</span>
                  <span className="shrink-0 text-xs text-[var(--dim)]">{s.rankedFirst(firsts)}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--border)]">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: area?.color }} />
                </div>
              </div>
            );
          })}
          {r.total === 0 && <p className="text-sm text-[var(--dim)]">{s.noAnswersYet}</p>}
        </div>
      ) : (
        <div className="mt-3 space-y-2.5">
          {cardOptions(card).map((opt, i) => {
            const count = r.counts[i] ?? 0;
            const pct = r.total > 0 ? Math.round((count / r.total) * 100) : 0;
            const isWinner = r.total > 0 && winnerIndex(r.counts) === i;
            return (
              <div key={i}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className={isWinner ? "font-semibold" : "font-medium"}>
                    {opt[lang]}
                    {isWinner && (
                      <span className="ms-2 rounded-full bg-[#e9f7ef] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-deep)]">
                        {s.leading}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-xs text-[var(--dim)]">
                    {pct}% · {s.votesN(count)}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--border)]">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: isWinner ? "var(--accent)" : area?.color, opacity: isWinner ? 1 : 0.45 }}
                  />
                </div>
              </div>
            );
          })}
          {r.total === 0 && <p className="text-sm text-[var(--dim)]">{s.noAnswersYet}</p>}
          {r.noView > 0 && <p className="text-xs text-[var(--dim)]">{s.noViewN(r.noView)}</p>}
        </div>
      )}
    </article>
  );
}

function Results({ lang, s, cards, lockedAreas }: { lang: Lang; s: S; cards: CardDef[]; lockedAreas: Set<string> }) {
  const results = useQuery({ queryKey: ["results"], queryFn: () => api.getResults({}) });
  if (results.isPending) return <p className="py-10 text-center text-sm text-[var(--dim)]">{s.loading}</p>;
  if (results.error || !results.data) {
    return (
      <div className="py-10 text-center">
        <p className="text-sm text-[var(--dim)]">{s.noVotesYet}</p>
        <button
          type="button"
          onClick={() => results.refetch()}
          className="mt-3 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)]"
        >
          {lang === "ar" ? "إعادة المحاولة" : "Retry"}
        </button>
      </div>
    );
  }
  const byId = new Map(results.data.cards.map((c) => [c.cardId, c]));
  return (
    <div>
      <h1 className="text-2xl font-semibold">{s.resultsTitle}</h1>
      <p className="mt-1 text-sm text-[var(--dim)]">{s.votersSoFar(results.data.voterCount)}</p>
      {results.data.voterCount === 0 ? (
        <p className="mt-6 rounded-[var(--radius)] bg-[var(--surface)] p-5 text-center text-sm text-[var(--dim)] shadow-sm">
          {s.noVotesYet}
        </p>
      ) : (
        <>
          <div className="mt-5">
            <DerivedPanel s={s} byId={byId} />
          </div>
          {AREAS.map((area) =>
            lockedAreas.has(area.id) ? (
              <section key={area.id} className="mt-7 opacity-75">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: area.color }} aria-hidden />
                  {area.name[lang]}
                  <span className="flex items-center gap-1.5 rounded-full bg-[var(--space-surface-alt)] px-2.5 py-1 text-xs font-semibold text-[var(--dim)]">
                    <Lock size={13} aria-hidden />
                    {s.locked}
                  </span>
                </h2>
                <p className="mt-3 rounded-[var(--radius)] bg-[var(--surface)] p-4 text-sm text-[var(--dim)] shadow-sm">
                  {s.lockedNote}
                </p>
              </section>
            ) : (
              <section key={area.id} className="mt-7">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: area.color }} aria-hidden />
                  {area.name[lang]}
                </h2>
                {groupsFor(cards, area.id).map(({ item, cards: groupCards }) => (
                  <div key={item.id} className="mt-4">
                    <h3 className="text-sm font-semibold text-[var(--dim)]">{item.name[lang]}</h3>
                    <div className="mt-2.5 space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 xl:grid-cols-3">
                      {groupCards.map((card) => (
                        <ResultCard key={card.id} lang={lang} s={s} card={card} result={byId.get(card.id)} />
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            ),
          )}
        </>
      )}
    </div>
  );
}

// ── Section gateway control (organiser, in Me) ─────────────────────

/**
 * The organiser's gateway control: every section with its own
 * lock/unlock switch. Sections are independent — any section can be
 * opened or locked again, in any order, and the change applies to
 * every stakeholder at once.
 */
function GatewayControl({
  lang,
  s,
  openAreas,
  togglingArea,
  toggleFailed,
  onToggle,
}: {
  lang: Lang;
  s: S;
  openAreas: Set<string>;
  togglingArea: string | null;
  toggleFailed: boolean;
  onToggle: (areaId: string, open: boolean) => void;
}) {
  return (
    <section className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm" aria-label={s.gatewayTitle}>
      <h2 className="text-base font-semibold">{s.gatewayTitle}</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{s.gatewaySub}</p>
      <ul className="mt-3 space-y-1.5">
        {AREAS.map((area) => {
          const open = openAreas.has(area.id);
          return (
            <li key={area.id} className="flex items-center gap-2.5 rounded-xl px-3 py-2">
              <AreaIcon area={area} size={15} />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{area.name[lang]}</span>
              {open ? (
                <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--accent-deep)]">
                  <Check size={14} strokeWidth={3} aria-hidden />
                  {s.sectionOpen}
                </span>
              ) : (
                <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--dim)]">
                  <Lock size={13} aria-hidden />
                  {s.locked}
                </span>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={open}
                aria-label={open ? s.lockSection(area.name[lang]) : s.unlockSection(area.name[lang])}
                disabled={togglingArea === area.id}
                onClick={() => onToggle(area.id, !open)}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${open ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`}
              >
                <span
                  className="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow"
                  style={open ? { insetInlineEnd: 2 } : { insetInlineStart: 2 }}
                  aria-hidden
                />
              </button>
            </li>
          );
        })}
      </ul>
      {toggleFailed && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {s.saveFailed}
        </p>
      )}
    </section>
  );
}

// ── Me ─────────────────────────────────────────────────────────────

function Me({
  lang,
  s,
  cards,
  answers,
  hidden,
  lockedAreas,
  isOwner,
  openAreas,
  togglingArea,
  toggleFailed,
  onToggleSection,
  onJump,
  onSuggest,
  profileName,
  profileEmail,
  onSignOut,
}: {
  lang: Lang;
  s: S;
  cards: CardDef[];
  answers: Map<number, MyVote>;
  hidden: Set<number>;
  lockedAreas: Set<string>;
  isOwner: boolean;
  openAreas: Set<string>;
  togglingArea: string | null;
  toggleFailed: boolean;
  onToggleSection: (areaId: string, open: boolean) => void;
  onJump: (areaId: string, cardId: number) => void;
  onSuggest: () => void;
  profileName: string;
  profileEmail: string;
  onSignOut: () => void;
}) {
  const mine = cards.map((card) => ({ card, vote: answers.get(card.id) })).filter(
    (x): x is { card: CardDef; vote: MyVote } => !!x.vote && x.vote.kind !== "none",
  );
  const notesCount = [...answers.values()].filter((v) => voteHasNote(v)).length;
  const answeredCount = mine.filter((x) => x.vote.kind !== "noview").length;
  const noViewCount = mine.filter((x) => x.vote.kind === "noview").length;
  return (
    <div>
      <h1 className="text-2xl font-semibold">{s.meTitle}</h1>
      <p className="mt-1 text-sm text-[var(--dim)]">{s.meSub}</p>

      <div className="mt-5 flex items-center gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-bold text-white" aria-hidden>
          {initialsOf(profileName)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{profileName}</span>
          <span className="block truncate text-xs text-[var(--dim)]">{profileEmail}</span>
        </span>
        <button
          type="button"
          onClick={onSignOut}
          className="shrink-0 rounded-xl border border-[var(--border)] px-3.5 py-2 text-sm font-semibold text-[var(--dim)]"
        >
          {s.signOut}
        </button>
      </div>

      {isOwner && (
        <div className="mt-5">
          <GatewayControl
            lang={lang}
            s={s}
            openAreas={openAreas}
            togglingArea={togglingArea}
            toggleFailed={toggleFailed}
            onToggle={onToggleSection}
          />
        </div>
      )}

      <div className="mt-5">
        <ProgressBlock s={s} cards={cards} answers={answers} hidden={hidden} lockedAreas={lockedAreas} />
      </div>

      <button
        type="button"
        onClick={onSuggest}
        className="mt-4 flex w-full items-center gap-3 rounded-[var(--radius)] bg-[var(--surface)] px-4 py-3.5 text-start shadow-sm"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e2f2e9] text-[var(--accent-deep)]">
          <Plus size={18} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{s.suggestCard}</span>
          <span className="block text-xs leading-relaxed text-[var(--dim)]">{s.suggestHelp}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-[var(--dim)] rtl:rotate-180" />
      </button>

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {[
          { n: answeredCount, label: s.statAnswered, color: "var(--accent-deep)" },
          { n: noViewCount, label: s.statNoView, color: "var(--dim)" },
          { n: notesCount, label: s.statNotes, color: "#c9a227" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[var(--radius)] bg-[var(--surface)] p-3.5 text-center shadow-sm">
            <p className="text-2xl font-bold" style={{ color: stat.color }}>
              {stat.n}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[var(--dim)]">{stat.label}</p>
          </div>
        ))}
      </div>

      {mine.length === 0 ? (
        <p className="mt-6 rounded-[var(--radius)] bg-[var(--surface)] p-5 text-center text-sm text-[var(--dim)] shadow-sm">
          {s.notAnsweredYet}
        </p>
      ) : (
        AREAS.map((area) => {
          const groups = groupsFor(cards, area.id)
            .map(({ item, cards: groupCards }) => ({ item, rows: mine.filter((x) => groupCards.some((c) => c.id === x.card.id)) }))
            .filter((g) => g.rows.length > 0);
          if (groups.length === 0) return null;
          return (
            <section key={area.id} className="mt-7">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: area.color }} aria-hidden />
                {area.name[lang]}
              </h2>
              {groups.map(({ item, rows }) => (
                <div key={item.id} className="mt-4">
                  <h3 className="text-sm font-semibold text-[var(--dim)]">{item.name[lang]}</h3>
                  <ul className="mt-2.5 space-y-2.5 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 xl:grid-cols-3">
                    {rows.map(({ card, vote }) => (
                  <li key={card.id}>
                    <button
                      type="button"
                      onClick={() => onJump(card.area, card.id)}
                      className="w-full rounded-[var(--radius)] bg-[var(--surface)] p-3.5 text-start shadow-sm"
                    >
                      <span className="block text-sm font-semibold leading-snug">{card.q[lang]}</span>
                      {card.suggestedBy && (
                        <span className="mt-1 block text-xs font-medium text-[var(--dim)]">{s.suggestedBy(card.suggestedBy)}</span>
                      )}
                      <span
                        className="mt-2 inline-block max-w-full rounded-full px-2.5 py-1 text-xs font-medium leading-relaxed"
                        style={{ backgroundColor: area.soft, color: area.color }}
                      >
                        {myAnswerLabel(vote, card, lang, s)}
                      </span>
                      {hidden.has(card.id) && <span className="mt-1.5 block text-xs text-[var(--dim)]">{s.skippedByGate}</span>}
                      {voteHasNote(vote) && (
                        <span className="mt-1.5 block text-xs text-[var(--dim)]">
                          <span className="font-medium">{s.yourNote}:</span>
                          <NoteLines vote={vote} s={s} />
                        </span>
                      )}
                    </button>
                  </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          );
        })
      )}
    </div>
  );
}

// ── Suggest-a-card sheet ───────────────────────────────────────────

/**
 * The "Suggest a card" flow: the stakeholder MUST pick the section
 * (مسار) the card belongs to, writes the card and an optional short
 * line, and the card goes live at once for everyone — no approval
 * step. A card suggested into a still-locked section is marked as
 * waiting: it becomes votable when the organiser opens that section.
 */
type SuggestForm = "gate" | "multi" | "ranking";

function SuggestSheet({
  lang,
  s,
  lockedAreas,
  isSaving,
  saveFailed,
  onClose,
  onSubmit,
}: {
  lang: Lang;
  s: S;
  lockedAreas: Set<string>;
  isSaving: boolean;
  saveFailed: boolean;
  onClose: () => void;
  onSubmit: (area: string, question: string, line: string, form: SuggestForm, options: string[]) => void;
}) {
  const [areaId, setAreaId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [line, setLine] = useState("");
  const [form, setForm] = useState<SuggestForm>("gate");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [error, setError] = useState("");
  const submit = () => {
    if (!areaId) {
      setError(s.suggestPickSection);
      return;
    }
    if (!question.trim()) {
      setError(s.suggestQuestionRequired);
      return;
    }
    let cleaned: string[] = [];
    if (form !== "gate") {
      cleaned = options.map((o) => o.trim()).filter((o) => o.length > 0);
      if (cleaned.length < 2) {
        setError(s.suggestOptionsRequired);
        return;
      }
    }
    setError("");
    onSubmit(areaId, question.trim(), line.trim(), form, cleaned);
  };
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 lg:items-center" role="dialog" aria-modal="true" aria-label={s.suggestCard}>
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 pb-safe lg:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">{s.suggestCard}</h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{s.suggestHelp}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.cancel}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--space-surface-alt)]"
          >
            <X size={18} />
          </button>
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">{s.suggestSection}</legend>
          <div className="mt-2 space-y-2">
            {AREAS.map((area) => {
              const selected = areaId === area.id;
              const locked = lockedAreas.has(area.id);
              return (
                <button
                  key={area.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setAreaId(area.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-start ${
                    selected ? "border-transparent text-white" : "border-[var(--border)] bg-[var(--surface)]"
                  }`}
                  style={selected ? { backgroundColor: area.color } : undefined}
                >
                  <AreaIcon area={area} size={17} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold leading-snug">{area.name[lang]}</span>
                    {locked && (
                      <span className={`block text-xs leading-relaxed ${selected ? "text-white/85" : "text-[var(--dim)]"}`}>
                        {s.suggestWaitsLocked}
                      </span>
                    )}
                  </span>
                  {locked && <Lock size={14} aria-hidden className="shrink-0" />}
                  {selected && <Check size={17} strokeWidth={3} className="shrink-0" />}
                </button>
              );
            })}
          </div>
        </fieldset>

        <label htmlFor="suggest-question" className="mt-5 block text-sm font-semibold">
          {s.suggestQuestion}
        </label>
        <input
          id="suggest-question"
          {...FIELDS.suggestCard.question}
          placeholder={s.suggestQuestionPlaceholder}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-[15px] font-medium leading-relaxed outline-none focus:border-[var(--accent)]"
        />
        <label htmlFor="suggest-type" className="mt-4 block text-sm font-semibold">
          {s.suggestType}
        </label>
        <select
          id="suggest-type"
          value={form}
          onChange={(e) => setForm(e.target.value as SuggestForm)}
          className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[15px] font-medium leading-relaxed outline-none focus:border-[var(--accent)]"
        >
          <option value="gate">{s.suggestTypeGate}</option>
          <option value="multi">{s.suggestTypeMulti}</option>
          <option value="ranking">{s.suggestTypeRanking}</option>
        </select>

        {form !== "gate" && (
          <div className="mt-4">
            <span className="block text-sm font-semibold">{s.suggestOptions}</span>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
              {form === "ranking" ? s.suggestRankingHelp : s.suggestMultiHelp}
            </p>
            <div className="mt-2 space-y-2">
              {options.map((option, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    value={option}
                    maxLength={80}
                    onChange={(e) =>
                      setOptions((prev) => prev.map((o, j) => (j === i ? e.target.value : o)))
                    }
                    placeholder={s.suggestOptionPlaceholder}
                    aria-label={`${s.suggestOptions} ${i + 1}`}
                    className="min-w-0 flex-1 rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-[15px] leading-relaxed outline-none focus:border-[var(--accent)]"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      aria-label={s.suggestRemoveOption}
                      onClick={() => setOptions((prev) => prev.filter((_, j) => j !== i))}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--space-surface-alt)]"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {options.length < 6 && (
              <button
                type="button"
                onClick={() => setOptions((prev) => [...prev, ""])}
                className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-sm font-medium"
              >
                <Plus size={15} />
                {s.suggestAddOption}
              </button>
            )}
          </div>
        )}

        <label htmlFor="suggest-line" className="mt-4 block text-sm font-semibold">
          {s.suggestLine}
        </label>
        <input
          id="suggest-line"
          {...FIELDS.suggestCard.line}
          placeholder={s.suggestLinePlaceholder}
          value={line}
          onChange={(e) => setLine(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-[15px] leading-relaxed outline-none focus:border-[var(--accent)]"
        />

        {(error || saveFailed) && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error || s.saveFailed}
          </p>
        )}

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium"
          >
            {s.cancel}
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={submit}
            className="flex-1 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--on-accent)] disabled:opacity-40"
          >
            {s.suggestSubmit}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Note sheet ─────────────────────────────────────────────────────

function NoteSheet({
  lang,
  s,
  card,
  vote,
  onClose,
  onSave,
}: {
  lang: Lang;
  s: S;
  card: CardDef;
  vote: MyVote | undefined;
  onClose: () => void;
  onSave: (cardId: number, reason: NoteReason | null, title: string, text: string) => void;
}) {
  const [reason, setReason] = useState<NoteReason | null>(vote?.noteReason ?? null);
  const [title, setTitle] = useState(vote?.noteTitle ?? "");
  const [text, setText] = useState(vote?.noteText ?? "");
  const hasNote = voteHasNote(vote);
  const titleWords = title.trim() === "" ? 0 : title.trim().split(/\s+/).length;
  const wordsLeft = 6 - titleWords;
  const titleTooLong = wordsLeft < 0;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 lg:items-center" role="dialog" aria-modal="true" aria-label={s.yourNote}>
      <div className="w-full max-w-2xl rounded-t-3xl bg-[var(--surface)] p-5 pb-safe lg:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">
              {s.addNote}: {card.q[lang]}
            </h2>
            <p className="mt-1 text-sm text-[var(--dim)]">{s.noteHelp}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.cancel}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--space-surface-alt)]"
          >
            <X size={18} />
          </button>
        </div>
        <label htmlFor="note-title" className="mt-5 block text-sm font-semibold">
          {s.noteTitle}
        </label>
        <input
          id="note-title"
          {...FIELDS.setNote.title}
          placeholder={s.noteTitlePlaceholder}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-[15px] font-medium leading-relaxed outline-none focus:border-[var(--accent)]"
        />
        <div className={`mt-1 text-end text-xs ${titleTooLong ? "font-medium text-red-600" : "text-[var(--dim)]"}`} role={titleTooLong ? "alert" : undefined}>
          {titleTooLong ? s.tooManyWords : s.wordsLeft(wordsLeft)}
        </div>
        <label htmlFor="note-desc" className="mt-3 block text-sm font-semibold">
          {s.noteDesc}
        </label>
        <textarea
          id="note-desc"
          {...FIELDS.setNote.text}
          placeholder={s.noteDescPlaceholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          className="mt-1.5 w-full rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-[15px] leading-relaxed outline-none focus:border-[var(--accent)]"
        />
        <div className="mt-1 text-end text-xs text-[var(--dim)]">{text.length}/200</div>
        <div className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(s.reasons) as NoteReason[]).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={reason === r}
              onClick={() => setReason(reason === r ? null : r)}
              className={`rounded-full border px-3.5 py-2 text-sm font-medium ${
                reason === r ? "border-transparent bg-[#c9a227] text-white" : "border-[var(--border)]"
              }`}
            >
              {s.reasons[r]}
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          {hasNote && (
            <button
              type="button"
              onClick={() => onSave(card.id, null, "", "")}
              className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-red-600"
            >
              {s.remove}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium"
          >
            {s.cancel}
          </button>
          <button
            type="button"
            disabled={titleTooLong}
            onClick={() => onSave(card.id, reason, title.trim(), text.trim())}
            className="flex-1 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--on-accent)] disabled:opacity-40"
          >
            {s.save}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Onboarding (single screen: name + email only) ─────────────────

function Onboarding({
  s,
  saveError,
  isSaving,
  onSave,
}: {
  s: S;
  saveError: string;
  isSaving: boolean;
  onSave: (name: string, email: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");

  const submit = () => {
    const n = name.trim();
    const e = email.trim();
    const nErr = n ? "" : s.nameRequired;
    const eErr = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? "" : s.emailInvalid;
    setNameError(nErr);
    setEmailError(eErr);
    if (nErr || eErr) return;
    onSave(n, e);
  };

  return (
    <div className="mx-auto max-w-md">
      <section className="rounded-[var(--radius)] bg-[var(--surface)] p-6 shadow-sm">
        <h1 className="text-2xl font-semibold leading-snug">{s.onboardTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{s.onboardIntro}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{s.onboardReturning}</p>

        <div className="mt-6">
          <label className="block text-sm font-medium" htmlFor="onboard-name">
            {s.nameLabel}
          </label>
          <input
            {...FIELDS.registerProfile.name}
            id="onboard-name"
            type="text"
            autoComplete="name"
            placeholder={s.namePlaceholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[var(--border)] px-4 py-3 text-[15px] outline-none focus:border-[var(--accent)]"
          />
          {nameError && (
            <p role="alert" className="mt-1.5 text-sm text-red-600">
              {nameError}
            </p>
          )}
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium" htmlFor="onboard-email">
            {s.emailLabel}
          </label>
          <input
            {...FIELDS.registerProfile.email}
            id="onboard-email"
            type="email"
            autoComplete="email"
            placeholder={s.emailPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[var(--border)] px-4 py-3 text-[15px] outline-none focus:border-[var(--accent)]"
          />
          {emailError && (
            <p role="alert" className="mt-1.5 text-sm text-red-600">
              {emailError}
            </p>
          )}
        </div>

        <p className="mt-5 rounded-xl bg-[var(--space-surface-alt)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--dim)]">
          {s.visibilityNote}
        </p>

        {saveError && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {saveError}
          </p>
        )}

        <button
          type="button"
          disabled={isSaving}
          onClick={submit}
          className="mt-5 w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--on-accent)] disabled:opacity-50"
        >
          {s.continueToVoting}
        </button>
      </section>
    </div>
  );
}

// ── Owner view (organiser only) ────────────────────────────────────

type OwnerRespondent = ApiResponse<typeof api, "getOwnerOverview">["respondents"][number];

function OwnerView({ lang, s, cards, respondentId }: { lang: Lang; s: S; cards: CardDef[]; respondentId: string }) {
  const queryClient = useQueryClient();
  const overview = useQuery({ queryKey: ["owner-overview"], queryFn: () => api.getOwnerOverview({ respondentId }) });
  const [expanded, setExpanded] = useState<string | null>(null);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<{ key: string; first: boolean } | null>(null);
  const ownKey = `d:${respondentId}`;
  const removePerson = useMutation({
    mutationFn: async (targetKey: string) => await api.removeRespondent({ respondentId, targetKey }),
    onSuccess: (_data, targetKey) => {
      setConfirmKey(null);
      setRemoveError(null);
      if (expanded === targetKey) setExpanded(null);
      queryClient.invalidateQueries({ queryKey: ["owner-overview"] });
      queryClient.invalidateQueries({ queryKey: ["results"] });
    },
    onError: (err, targetKey) => {
      setRemoveError({
        key: targetKey,
        first: String((err as Error)?.message ?? "").includes("original organiser"),
      });
    },
  });
  if (overview.isPending) return <p className="py-10 text-center text-sm text-[var(--dim)]">{s.loading}</p>;
  if (overview.error || !overview.data) {
    return (
      <div className="py-10 text-center">
        <p className="text-sm text-[var(--dim)]">{s.saveFailed}</p>
        <button
          type="button"
          onClick={() => overview.refetch()}
          className="mt-3 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)]"
        >
          {lang === "ar" ? "إعادة المحاولة" : "Retry"}
        </button>
      </div>
    );
  }
  const people = overview.data.respondents;
  const total = cards.length;
  return (
    <div>
      <h1 className="text-2xl font-semibold">{s.ownerTitle}</h1>
      <p className="mt-1 text-sm text-[var(--dim)]">{s.ownerSub}</p>
      {people.length === 0 ? (
        <p className="mt-6 rounded-[var(--radius)] bg-[var(--surface)] p-5 text-center text-sm text-[var(--dim)] shadow-sm">
          {s.ownerEmpty}
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {people.map((person: OwnerRespondent) => {
            const isOpen = expanded === person.respondentKey;
            const votesById = new Map(person.votes.map((v) => [v.cardId, v]));
            const pct = total > 0 ? Math.round((person.answered / total) * 100) : 0;
            return (
              <li key={person.respondentKey} className="rounded-[var(--radius)] bg-[var(--surface)] shadow-sm">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpanded(isOpen ? null : person.respondentKey)}
                  className="w-full p-4 text-start"
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-semibold">{person.name}</span>
                      <span className="block truncate text-xs text-[var(--dim)]">{person.email}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold text-[var(--accent-deep)]">
                      {person.answered}/{total}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs text-[var(--dim)]">{s.ownerAnsweredOf(person.answered, total)}</span>
                  <span className="mt-2 block h-2 overflow-hidden rounded-full bg-[var(--border)]">
                    <span className="block h-full rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
                  </span>
                </button>
                {isOpen && (
                  <div className="border-t border-[var(--border)] px-4 pb-4 pt-2">
                    {AREAS.map((area) => {
                      const groups = groupsFor(cards, area.id)
                        .map(({ item, cards: groupCards }) => ({
                          item,
                          rows: groupCards
                            .map((card) => ({ card, vote: votesById.get(card.id) }))
                            .filter((x): x is { card: CardDef; vote: MyVote } => !!x.vote && x.vote.kind !== "none"),
                        }))
                        .filter((g) => g.rows.length > 0);
                      if (groups.length === 0) return null;
                      return (
                        <section key={area.id} className="mt-3">
                          <h3 className="flex items-center gap-2 text-sm font-semibold">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: area.color }} aria-hidden />
                            {area.name[lang]}
                          </h3>
                          {groups.map(({ item, rows }) => (
                            <div key={item.id} className="mt-2.5">
                              <h4 className="text-xs font-semibold text-[var(--dim)]">{item.name[lang]}</h4>
                              <ul className="mt-1.5 space-y-2">
                                {rows.map(({ card, vote }) => (
                              <li key={card.id} className="rounded-xl bg-[var(--space-surface-alt)] px-3 py-2.5">
                                <span className="block text-sm font-medium leading-snug">{card.q[lang]}</span>
                                {card.suggestedBy && (
                                  <span className="mt-0.5 block text-xs font-medium text-[var(--dim)]">{s.suggestedBy(card.suggestedBy)}</span>
                                )}
                                <span className="mt-1 block text-sm leading-relaxed text-[var(--accent-deep)]">
                                  {myAnswerLabel(vote, card, lang, s)}
                                </span>
                                {voteHasNote(vote) && (
                                  <span className="mt-1 block text-xs text-[var(--dim)]">
                                    <span className="font-medium">{s.yourNote}:</span>
                                    <NoteLines vote={vote} s={s} />
                                  </span>
                                )}
                              </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </section>
                      );
                    })}
                    {person.answered === 0 && <p className="mt-2 text-sm text-[var(--dim)]">{s.noAnswersYet}</p>}
                    {person.respondentKey !== ownKey && (
                      <div className="mt-4 border-t border-[var(--border)] pt-3">
                        {confirmKey === person.respondentKey ? (
                          <div>
                            <p className="text-sm font-medium text-[#b3261e]">{s.ownerRemoveConfirm(person.name, person.answered)}</p>
                            <div className="mt-2 flex gap-2">
                              <button
                                type="button"
                                disabled={removePerson.isPending}
                                onClick={() => removePerson.mutate(person.respondentKey)}
                                className="rounded-xl bg-[#b3261e] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                              >
                                {s.ownerRemove}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmKey(null)}
                                className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold"
                              >
                                {s.cancel}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmKey(person.respondentKey);
                              setRemoveError(null);
                            }}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b3261e]"
                          >
                            <Trash2 size={15} aria-hidden /> {s.ownerRemove}
                          </button>
                        )}
                        {removeError?.key === person.respondentKey && (
                          <p className="mt-2 text-xs text-[#b3261e]">{removeError.first ? s.ownerRemoveFirst : s.ownerRemoveFailed}</p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ── SYNC Assistant ─────────────────────────────────────────────────
// A floating helper for a stakeholder who does not understand the
// card on their screen: they tap the round button, ask in their own
// words, and the server-side assistant (askAssistant) explains the
// card — and only explains; it never recommends an answer. Every
// question carries the id of the card currently on screen: the vote
// flow (Flow) reports its current card up to the App shell, which
// passes it down here. The conversation lives only in this
// component's state — nothing is stored anywhere.

type AssistantMessage = { role: "user" | "assistant"; text: string };

function Assistant({
  lang,
  s,
  respondentId,
  currentCard,
}: {
  lang: Lang;
  s: S;
  respondentId: string;
  currentCard: CardDef | null;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open ]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending, open]);

  const sendText = async (raw: string) => {
    const question = raw.trim();
    if (!question || sending) return;
    const history = messages.slice(-6);
    setMessages((m) => [...m, { role: "user" as const, text: question }]);
    setDraft("");
    setSending(true);
    try {
      const res = await api.askAssistant({
        respondentId: respondentId || undefined,
        cardId: currentCard?.id,
        lang,
        question,
        history,
      });
      const text =
        res.ok && res.answer
          ? res.answer
          : res.notConfigured
            ? s.assistantNotConfigured
            : res.rateLimited
              ? s.assistantRateLimited
              : s.assistantFailed;
      setMessages((m) => [...m, { role: "assistant" as const, text }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant" as const, text: s.assistantFailed }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={s.assistantOpen}
          className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] end-4 z-30 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-lg lg:bottom-6"
        >
          <MessageCircle size={26} aria-hidden />
        </button>
      )}
      {open && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex h-[72dvh] flex-col overflow-hidden rounded-t-3xl bg-[var(--surface)] shadow-2xl sm:inset-x-auto sm:end-4 sm:bottom-6 sm:h-[540px] sm:max-h-[78dvh] sm:w-[380px] sm:rounded-3xl sm:border sm:border-[var(--border)]">
          <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-3">
            <MessageCircle size={20} className="shrink-0 text-[var(--accent-deep)]" aria-hidden />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">{s.assistantTitle}</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={s.cancel}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--bg)]"
            >
              <X size={20} aria-hidden />
            </button>
          </div>
          {currentCard && (
            <div className="border-b border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs text-[var(--dim)]">
              <span className="line-clamp-2">{s.assistantAbout(currentCard.q[lang])}</span>
            </div>
          )}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            <div className="flex justify-start">
              <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-[var(--bg)] px-3.5 py-2.5 text-sm leading-relaxed">
                {s.assistantGreeting}
              </div>
            </div>
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user" ? "bg-[var(--accent)] text-white" : "bg-[var(--bg)]"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {sending && <p className="text-xs text-[var(--dim)]">{s.assistantThinking}</p>}
          </div>
          {currentCard && (
            <div className="border-t border-[var(--border)] px-3 pt-3">
              <button
                type="button"
                onClick={() => void sendText(s.assistantQuickMeaning)}
                disabled={sending}
                className="rounded-full border border-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--accent-deep)] disabled:opacity-40"
              >
                {s.assistantQuickMeaning}
              </button>
            </div>
          )}
          <div className="flex items-center gap-2 border-t border-[var(--border)] px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void sendText(draft);
                }
              }}
              placeholder={s.assistantPlaceholder}
              maxLength={1000}
              className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={() => void sendText(draft)}
              disabled={!draft.trim() || sending}
              aria-label={s.assistantSend}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white disabled:opacity-40"
            >
              <Send size={18} aria-hidden className="rtl:-scale-x-100" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ── App shell ──────────────────────────────────────────────────────

export function App() {
  const queryClient = useQueryClient();
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [respondentId, setRespondentId] = useState<string | null>(getStoredRespondentId);

  // First visit on this device: ask the server to issue a respondent
  // credential, then keep it in local storage for every later visit.
  useEffect(() => {
    if (respondentId) return;
    let cancelled = false;
    api
      .issueRespondentCredential({})
      .then((r) => {
        if (cancelled) return;
        storeRespondentId(r.respondentId);
        setRespondentId(r.respondentId);
      })
      .catch(() => {
        // issuance failed (offline); the loading state stays and a
        // remount retries
      });
    return () => {
      cancelled = true;
    };
  }, [respondentId]);
  const [tab, setTab] = useState<Tab>("home");
  const [flow, setFlow] = useState<{ areaId: string; cardId: number | null } | null>(null);
  const [unansweredOnly, setUnansweredOnly] = useState(false);
  const [noteCardId, setNoteCardId] = useState<number | null>(null);
  // The card currently on screen in the vote flow, reported up by
  // Flow — the SYNC Assistant answers about this card.
  const [assistantCard, setAssistantCard] = useState<CardDef | null>(null);
  const [saveError, setSaveError] = useState("");
  const s = STR[lang];

  useEffect(() => {
    try {
      localStorage.setItem("sync-vote-lang", lang);
    } catch {
      // storage unavailable; language simply won't persist
    }
  }, [lang]);

  const rid = respondentId ?? "";
  const profile = useQuery({
    queryKey: ["profile", rid],
    queryFn: () => api.getMyProfile({ respondentId: rid }),
    enabled: respondentId !== null,
  });

  // Dead-credential recovery: the server adopts any stored id that owns a
  // profile or votes, so an "Unknown respondent credential" error means
  // this device's stored id owns nothing (e.g. an id minted by the old
  // client-side scheme before it ever voted). Discarding it loses no data
  // — the issuance effect above then takes a fresh server credential.
  const credentialRejected =
    profile.error instanceof Error && profile.error.message.includes("Unknown respondent credential");
  useEffect(() => {
    if (!credentialRejected || !respondentId) return;
    try {
      localStorage.removeItem(RESPONDENT_KEY);
    } catch {
      // storage unavailable; clearing state alone still re-issues
    }
    setRespondentId(null);
  }, [credentialRejected, respondentId]);
  const isOwner = profile.data?.isOwner ?? false;
  const hasProfile = !!profile.data?.profile;

  const ballot = useQuery({
    queryKey: ["ballot", rid],
    queryFn: () => api.getMyBallot({ respondentId: rid }),
    enabled: respondentId !== null,
  });
  const answers = useMemo(() => {
    const map = new Map<number, MyVote>();
    for (const v of ballot.data?.votes ?? []) map.set(v.cardId, v);
    return map;
  }, [ballot.data]);
  const hidden = useMemo(() => hiddenCardIds(answers), [answers]);

  // Aggregate results power the live donut on each voting card (the same
  // query the Results tab reads; invalidated after every vote).
  const resultsQuery = useQuery({
    queryKey: ["results"],
    queryFn: () => api.getResults({}),
    enabled: hasProfile,
  });
  const resultsById = useMemo(() => {
    const map = new Map<number, CardResult>();
    for (const c of resultsQuery.data?.cards ?? []) map.set(c.cardId, c);
    return map;
  }, [resultsQuery.data]);

  // Section gateway: which sections the organiser has open. Each
  // section is independently open or locked; until the state loads,
  // the launch state applies (Direction and Audiences open).
  const gateway = useQuery({
    queryKey: ["gateway"],
    queryFn: () => api.getGateway({}),
    enabled: hasProfile,
  });
  const openAreas = useMemo(
    () => new Set(gateway.data?.openAreas ?? ["direction", "audiences"]),
    [gateway.data],
  );
  // The organiser enters every section, open or locked — locks apply
  // to stakeholders only, so he can review a section before opening it.
  const lockedAreas = useMemo(
    () => (isOwner ? new Set<string>() : lockedAreaIds([...openAreas])),
    [openAreas, isOwner],
  );
  const [sectionToggleError, setSectionToggleError] = useState(false);
  const setSectionOpen = useMutation({
    mutationFn: async (args: Parameters<typeof api.setSectionOpen>[0]) => await api.setSectionOpen(args),
    onError: () => setSectionToggleError(true),
    onSuccess: () => {
      setSectionToggleError(false);
      queryClient.invalidateQueries({ queryKey: ["gateway"] });
      queryClient.invalidateQueries({ queryKey: ["results"] });
    },
  });
  const togglingArea = setSectionOpen.isPending ? (setSectionOpen.variables?.area ?? null) : null;

  // Stakeholder-suggested cards: created live by other stakeholders,
  // merged into the one card list every screen reads, so a suggested
  // card votes, counts and lists exactly like a catalog card.
  const suggestedQuery = useQuery({
    queryKey: ["suggested-cards"],
    queryFn: () => api.getSuggestedCards({}),
    enabled: hasProfile,
  });
  const allCards = useMemo<CardDef[]>(
    () => [...CARDS, ...(suggestedQuery.data?.cards ?? []).map((c) => suggestedCardDef(c))],
    [suggestedQuery.data],
  );
  const allCardMap = useMemo(() => new Map(allCards.map((c) => [c.id, c])), [allCards]);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestError, setSuggestError] = useState(false);
  const suggestCardMutation = useMutation({
    mutationFn: async (args: Parameters<typeof api.suggestCard>[0]) => await api.suggestCard(args),
    onError: () => setSuggestError(true),
    onSuccess: () => {
      setSuggestError(false);
      setSuggestOpen(false);
      queryClient.invalidateQueries({ queryKey: ["suggested-cards"] });
      queryClient.invalidateQueries({ queryKey: ["results"] });
    },
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["ballot", rid] });
    queryClient.invalidateQueries({ queryKey: ["results"] });
  };
  const castVote = useMutation({
    mutationFn: async (args: Parameters<typeof api.castVote>[0]) => await api.castVote(args),
    onError: () => setSaveError(s.saveFailed),
    onSuccess: () => setSaveError(""),
    onSettled: invalidate,
  });
  const saveNoteMutation = useMutation({
    mutationFn: async (args: Parameters<typeof api.setNote>[0]) => await api.setNote(args),
    onError: () => setSaveError(s.saveFailed),
    onSettled: invalidate,
  });
  const [profileError, setProfileError] = useState("");
  const registerProfile = useMutation({
    mutationFn: async (args: Parameters<typeof api.registerProfile>[0]) => await api.registerProfile(args),
    onError: () => setProfileError(s.saveFailed),
    onSuccess: (data) => {
      setProfileError("");
      // Returning on a new device or browser with the same email: the
      // server adopted the earlier respondent — switch this device to
      // that credential so the person's existing votes are theirs again.
      const adopted = data?.adoptedRespondentId;
      if (adopted && adopted !== rid) {
        storeRespondentId(adopted);
        setRespondentId(adopted);
      }
      queryClient.invalidateQueries({ queryKey: ["profile", rid] });
      queryClient.invalidateQueries({ queryKey: ["owner-overview"] });
    },
  });

  const handleSignOut = async () => {
    // The server expires the identity cookie; the stored credential is
    // discarded here. Reloading starts the app fresh at the onboarding
    // screen, where entering the same email adopts this respondent (and
    // their votes) again.
    try {
      await api.signOut({});
    } catch {
      // best effort — the local discard below is what signs this device out
    }
    try {
      localStorage.removeItem(RESPONDENT_KEY);
    } catch {
      // storage unavailable; nothing more this device can do
    }
    window.location.reload();
  };

  const handlers: VoteHandlers = {
    option: (cardId, optionIndex) => castVote.mutate({ respondentId: rid, cardId, kind: "option", optionIndex }),
    multi: (cardId, selections) => castVote.mutate({ respondentId: rid, cardId, kind: "multi", selections }),
    matrix: (cardId, picks) => castVote.mutate({ respondentId: rid, cardId, kind: "matrix", matrix: picks }),
    noView: (cardId) => castVote.mutate({ respondentId: rid, cardId, kind: "noview" }),
    ranking: (cardId, order) => castVote.mutate({ respondentId: rid, cardId, kind: "ranking", ranking: order }),
    number: (cardId, value) => castVote.mutate({ respondentId: rid, cardId, kind: "number", numberValue: value }),
    text: (cardId, value) => castVote.mutate({ respondentId: rid, cardId, kind: "text", textValue: value }),
  };

  const openArea = (areaId: string, cardId?: number) => {
    setTab("vote");
    setFlow({ areaId, cardId: cardId ?? null });
  };
  const continueVoting = () => {
    for (const area of AREAS) {
      if (lockedAreas.has(area.id)) continue;
      const next = allCards.find((c) => {
        if (c.area !== area.id || hidden.has(c.id)) return false;
        const v = answers.get(c.id);
        return !v || v.kind === "none";
      });
      if (next) {
        openArea(area.id, next.id);
        return;
      }
    }
    const first = AREAS[0];
    if (first) openArea(first.id);
  };

  const flowArea = flow ? AREA_MAP.get(flow.areaId) : undefined;
  const noteCard = noteCardId !== null ? allCardMap.get(noteCardId) : undefined;

  const goHome = () => {
    setTab("home");
    setFlow(null);
  };

  const navTo = (id: Tab) => {
    // Every answer saves the moment it is made, so navigation never
    // has anything unsaved to protect: tabs move freely.
    setTab(id);
    if (id !== "vote") setFlow(null);
  };

  const navItems: { id: Tab; label: string; Icon: typeof ListChecks }[] = [
    { id: "home", label: s.home, Icon: Home },
    { id: "vote", label: s.vote, Icon: ListChecks },
    { id: "results", label: s.results, Icon: BarChart3 },
    ...(isOwner ? [{ id: "owner" as Tab, label: s.ownerTab, Icon: Users }] : []),
  ];

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-20 bg-[var(--bg)]/95 pt-safe backdrop-blur">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-3 lg:max-w-7xl lg:px-6">
          <button
            type="button"
            onClick={goHome}
            aria-label={s.home}
            className="flex items-center gap-2.5 text-start"
          >
            <img src={syncLogo} alt="SYNC 2027" className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm" />
            <span className="text-[15px] font-semibold">SYNC 2027 · {s.vote}</span>
          </button>
          {hasProfile && (
            <nav className="hidden items-center gap-1 rounded-full bg-[var(--surface)] p-1 shadow-sm lg:flex" aria-label="Main">
              {navItems.map(({ id, label }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => navTo(id)}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                      active ? "bg-[var(--accent)] text-white" : "text-[var(--dim)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>
          )}
          <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-[var(--surface)] p-1 shadow-sm" role="group" aria-label="Language">
            {(["en", "ar"] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${
                  lang === l ? "bg-[var(--accent)] text-white" : "text-[var(--dim)]"
                }`}
              >
                {l === "en" ? "EN" : "عربي"}
              </button>
            ))}
          </div>
          {hasProfile && (
            <button
              type="button"
              onClick={() => navTo("me")}
              aria-label={s.me}
              aria-current={tab === "me" ? "page" : undefined}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-bold text-white shadow-sm ${
                tab === "me" ? "ring-2 ring-[var(--accent-deep)] ring-offset-2 ring-offset-[var(--bg)]" : ""
              }`}
            >
              {initialsOf(profile.data?.profile?.name ?? "")}
            </button>
          )}
          </div>
        </div>
      </header>

      <main className={`mx-auto w-full max-w-2xl px-4 pt-2 lg:max-w-7xl lg:px-6 ${hasProfile ? "pb-32 lg:pb-10" : "pb-10"}`}>
        {profile.isPending || ballot.isPending ? (
          <p className="py-10 text-center text-sm text-[var(--dim)]">{s.loading}</p>
        ) : !hasProfile ? (
          <Onboarding
            s={s}
            saveError={profileError}
            isSaving={registerProfile.isPending}
            onSave={(name, email) => registerProfile.mutate({ respondentId: rid, name, email })}
          />
        ) : tab === "vote" && flow && flowArea ? (
          <Flow
            key={`${flow.areaId}-${flow.cardId ?? "first"}`}
            lang={lang}
            s={s}
            cards={allCards}
            cardMap={allCardMap}
            area={flowArea}
            startCardId={flow.cardId}
            answers={answers}
            hidden={hidden}
            lockedAreas={lockedAreas}
            unansweredOnly={unansweredOnly}
            onToggleUnanswered={setUnansweredOnly}
            resultsById={resultsById}
            voterCount={resultsQuery.data?.voterCount ?? 0}
            handlers={handlers}
            saveError={saveError}
            onExit={() => setFlow(null)}
            onOpenNote={setNoteCardId}
            onJumpArea={(areaId) => setFlow({ areaId, cardId: null })}
            onCurrentCard={setAssistantCard}
          />
        ) : tab === "results" ? (
          <Results lang={lang} s={s} cards={allCards} lockedAreas={lockedAreas} />
        ) : tab === "owner" && isOwner ? (
          <OwnerView lang={lang} s={s} cards={allCards} respondentId={rid} />
        ) : tab === "me" ? (
          <Me
            lang={lang}
            s={s}
            cards={allCards}
            answers={answers}
            hidden={hidden}
            lockedAreas={lockedAreas}
            isOwner={isOwner}
            openAreas={openAreas}
            togglingArea={togglingArea}
            toggleFailed={sectionToggleError}
            onToggleSection={(areaId, open) => setSectionOpen.mutate({ area: areaId, open, respondentId: rid })}
            onJump={openArea}
            onSuggest={() => setSuggestOpen(true)}
            profileName={profile.data?.profile?.name ?? ""}
            profileEmail={profile.data?.profile?.email ?? ""}
            onSignOut={handleSignOut}
          />
        ) : (
          <Dashboard
            lang={lang}
            s={s}
            cards={allCards}
            answers={answers}
            hidden={hidden}
            lockedAreas={lockedAreas}
            unansweredOnly={unansweredOnly}
            onToggleUnanswered={setUnansweredOnly}
            onOpenArea={openArea}
            onContinue={continueVoting}
            onSuggest={() => setSuggestOpen(true)}
          />
        )}
      </main>

      {hasProfile && (
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border)] bg-[var(--surface)] pb-safe lg:hidden" aria-label="Main">
        <div className="mx-auto grid max-w-2xl" style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}>
          {navItems.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => navTo(id)}
                className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-semibold ${
                  active ? "text-[var(--accent-deep)]" : "text-[var(--dim)]"
                }`}
              >
                <Icon size={22} strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </button>
            );
          })}
        </div>
      </nav>
      )}

      {suggestOpen && hasProfile && (
        <SuggestSheet
          lang={lang}
          s={s}
          lockedAreas={lockedAreas}
          isSaving={suggestCardMutation.isPending}
          saveFailed={suggestError}
          onClose={() => setSuggestOpen(false)}
          onSubmit={(area, question, line, form, options) =>
            suggestCardMutation.mutate({ respondentId: rid, area, question, line, form, options })
          }
        />
      )}

      {noteCard && hasProfile && (
        <NoteSheet
          key={noteCard.id}
          lang={lang}
          s={s}
          card={noteCard}
          vote={answers.get(noteCard.id)}
          onClose={() => setNoteCardId(null)}
          onSave={(cardId, reason, title, text) => {
            saveNoteMutation.mutate({ respondentId: rid, cardId, reason, title, text });
            setNoteCardId(null);
          }}
        />
      )}

      {hasProfile && <Assistant lang={lang} s={s} respondentId={rid} currentCard={assistantCard} />}
    </div>
  );
}
