import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "ar" | "en";

const dict = {
  load_failed: { ar: "تعذّر تحميل البيانات. حاول مجددًا.", en: "Data could not be loaded. Please retry." },
  retry: { ar: "إعادة المحاولة", en: "Retry" },
  save_failed: { ar: "تعذّر حفظ التغيير.", en: "The change could not be saved." },
  not_found: { ar: "المبنى غير موجود", en: "Building not found" },
  image_unavailable: { ar: "الصورة غير متاحة حاليًا.", en: "Image currently unavailable." },
  photo_limits: { ar: "JPEG أو PNG أو WebP، بحد أقصى 10 ميجابايت.", en: "JPEG, PNG or WebP, up to 10 MB." },
  invalid_photo: { ar: "اختر صورة JPEG أو PNG أو WebP بحجم لا يتجاوز 10 ميجابايت.", en: "Choose a JPEG, PNG or WebP image up to 10 MB." },
  photo_saved: { ar: "حُفظت الصورة في معرض المبنى. يمكنك إعادة محاولة التحليل دون رفعها مجددًا.", en: "The photo is saved in the building gallery. You can retry analysis without uploading again." },
  compare_order: { ar: "اختر صورتين مختلفتين؛ يجب أن يسبق تاريخ الصورة الأولى تاريخ الثانية.", en: "Choose different photos with the before date earlier than the after date." },
  recent_limit: { ar: "ملخص التقييمات والتنبيهات والمقارنات يغطي أحدث 200 سجل من كل نوع.", en: "Assessment, alert and comparison summaries cover the latest 200 records of each type." },
  resolve_failed: { ar: "تعذّر تحديث التنبيه. يلزم دور مساهم أو مسؤول.", en: "The alert could not be updated. A contributor or administrator role is required." },
  menu: { ar: "القائمة", en: "Menu" },
  brand: { ar: "رِواق الأحساء", en: "RIWAQ Al-Ahsa" },
  tagline: { ar: "نحفظ الماضي، ونحمي المستقبل", en: "Preserving the Past, Protecting the Future" },
  nav_home: { ar: "الرئيسية", en: "Home" },
  nav_explore: { ar: "استكشف التراث", en: "Explore Heritage" },
  nav_analyze: { ar: "تحليل الأضرار", en: "AI Analysis" },
  nav_compare: { ar: "المقارنة", en: "Comparison" },
  nav_dashboard: { ar: "لوحة المتابعة", en: "Dashboard" },
  nav_alerts: { ar: "التنبيهات", en: "Alerts" },
  nav_about: { ar: "عن رِواق", en: "About" },
  nav_account: { ar: "حسابي", en: "My account" },
  sign_in: { ar: "تسجيل الدخول", en: "Sign in" },
  sign_up: { ar: "إنشاء حساب", en: "Create account" },
  sign_out: { ar: "تسجيل الخروج", en: "Sign out" },
  switch_lang: { ar: "English", en: "العربية" },
  hero_kicker: { ar: "منصة رصد وقائي للمباني التراثية", en: "Preventive monitoring for heritage buildings" },
  hero_title: { ar: "نقرأ الجدران قبل أن تتعب", en: "Reading the walls before they tire" },
  hero_body: {
    ar: "رِواق يجمع تحليل الصور بالذكاء الاصطناعي، وبيانات الطقس الحية، ومقارنة الصور عبر الزمن، والخرائط التفاعلية، ليساعد فرق الحفاظ في الأحساء على رصد علامات التدهور مبكراً.",
    en: "RIWAQ combines AI image analysis, live weather data, photo comparison over time and interactive maps to help Al-Ahsa conservation teams spot signs of deterioration early.",
  },
  cta_analyze: { ar: "ابدأ تحليل صورة", en: "Analyze a photo" },
  cta_explore: { ar: "استكشف الخريطة", en: "Explore the map" },
  problem_title: { ar: "التدهور يبدأ بصمت", en: "Deterioration starts quietly" },
  problem_body: {
    ar: "تتأثر مواد البناء التقليدية بالرطوبة وتبلور الأملاح والظروف البيئية، وقد يتفاقم الضرر قبل أن يُلاحَظ.",
    en: "Traditional materials are affected by moisture, salt crystallization and environmental conditions — damage can grow before anyone notices.",
  },
  sign_cracks: { ar: "تشققات سطحية", en: "Surface cracking" },
  sign_salt: { ar: "ترسبات ملحية", en: "Salt deposits" },
  sign_stain: { ar: "بقع رطوبة وتغيّر لون", en: "Moisture stains & discoloration" },
  sign_peel: { ar: "تقشّر اللياسة", en: "Plaster peeling" },
  sign_erosion: { ar: "تآكل وفقدان المادة", en: "Erosion & material loss" },
  features_title: { ar: "ماذا يقدّم رِواق", en: "What RIWAQ does" },
  f_ai: { ar: "رصد الأضرار بالذكاء الاصطناعي", en: "AI damage detection" },
  f_ai_d: { ar: "ارفع صورة جدار واحصل على تقرير منظّم بالعلامات المرئية ودرجة أولية.", en: "Upload a wall photo and get a structured report of visible signs with a preliminary severity." },
  f_cmp: { ar: "مقارنة قبل وبعد", en: "Before & after" },
  f_cmp_d: { ar: "قارن صور الجدار نفسه عبر الزمن لمعرفة اتجاه التغيّر.", en: "Compare photos of the same wall over time to see the direction of change." },
  f_wx: { ar: "طقس حي", en: "Live weather" },
  f_wx_d: { ar: "رطوبة وحرارة وأمطار لكل موقع من Open-Meteo.", en: "Humidity, temperature and rain for each site from Open-Meteo." },
  f_map: { ar: "خريطة تراثية", en: "Heritage map" },
  f_map_d: { ar: "مواقع الأحساء التاريخية على خريطة تفاعلية مع حالتها الأخيرة.", en: "Al-Ahsa's historic sites on an interactive map with their latest status." },
  sites_title: { ar: "مواقع مسجّلة", en: "Registered sites" },
  view_profile: { ar: "عرض الملف", en: "View profile" },
  status: { ar: "الحالة", en: "Status" },
  st_unknown: { ar: "غير معروفة", en: "Unknown" },
  st_low: { ar: "منخفضة", en: "Low" },
  st_moderate: { ar: "متوسطة", en: "Moderate" },
  st_high: { ar: "مرتفعة", en: "High" },
  all: { ar: "الكل", en: "All" },
  area: { ar: "المنطقة", en: "Area" },
  search: { ar: "ابحث عن موقع", en: "Search sites" },
  add_building: { ar: "إضافة مبنى", en: "Add building" },
  click_map: { ar: "انقر على الخريطة لتحديد الموقع", en: "Click the map to set the location" },
  name_ar: { ar: "الاسم بالعربية", en: "Arabic name" },
  name_en: { ar: "الاسم بالإنجليزية", en: "English name" },
  history: { ar: "الخلفية التاريخية", en: "Historical background" },
  materials: { ar: "مواد البناء", en: "Construction materials" },
  not_recorded: { ar: "غير مسجّل بعد", en: "Not recorded yet" },
  save: { ar: "حفظ", en: "Save" },
  cancel: { ar: "إلغاء", en: "Cancel" },
  coords: { ar: "الإحداثيات", en: "Coordinates" },
  gallery: { ar: "معرض الصور", en: "Image gallery" },
  no_images: { ar: "لا توجد صور بعد.", en: "No photos yet." },
  history_list: { ar: "سجل التقييمات", en: "Assessment history" },
  no_assess: { ar: "لم يُجرَ أي تقييم بعد.", en: "No assessments yet." },
  weather: { ar: "البيئة الحالية", en: "Current environment" },
  humidity: { ar: "الرطوبة", en: "Humidity" },
  temperature: { ar: "الحرارة", en: "Temperature" },
  rain: { ar: "الأمطار", en: "Rainfall" },
  rain_prob: { ar: "احتمال المطر", en: "Rain probability" },
  forecast7: { ar: "التوقعات لسبعة أيام", en: "7-day forecast" },
  past30: { ar: "آخر 30 يوماً", en: "Past 30 days" },
  wx_source: { ar: "المصدر: Open-Meteo · آخر تحديث", en: "Source: Open-Meteo · Updated" },
  wx_error: { ar: "تعذّر جلب بيانات الطقس الآن. لا نعرض أي قراءات تقديرية.", en: "Weather data is unavailable right now. No estimated readings are shown." },
  wx_note: { ar: "البيانات البيئية مكمّلة للتقييم المصوَّر ولا تُثبت سبب الضرر.", en: "Environmental data complements photo assessments; it does not prove the cause of damage." },
  upload_title: { ar: "تحليل صورة جدار", en: "Analyze a wall photo" },
  choose_building: { ar: "اختر المبنى", en: "Choose building" },
  wall_label: { ar: "وصف الجدار (اختياري)", en: "Wall label (optional)" },
  taken_at: { ar: "تاريخ التصوير", en: "Date taken" },
  choose_photo: { ar: "اختر صورة أو التقطها", en: "Choose or take a photo" },
  run_analysis: { ar: "حلّل الصورة", en: "Analyze photo" },
  analyzing: { ar: "جارٍ التحليل…", en: "Analyzing…" },
  uploading: { ar: "جارٍ الرفع…", en: "Uploading…" },
  need_signin: { ar: "سجّل الدخول لرفع الصور وحفظ التحليلات.", en: "Sign in to upload photos and save analyses." },
  observations: { ar: "العلامات المرئية", en: "Observed signs" },
  causes: { ar: "أسباب محتملة (غير مؤكدة)", en: "Possible causes (unconfirmed)" },
  recs: { ar: "توصيات وقائية", en: "Preventive recommendations" },
  limits: { ar: "حدود التحليل", en: "Limitations" },
  severity: { ar: "الدرجة الأولية", en: "Preliminary severity" },
  disclaimer: {
    ar: "هذا تقييم أولي داعم للقرار، وليس تشخيصاً نهائياً. لا يمكن الجزم بتبلور الأملاح أو الرطوبة الداخلية أو السلامة الإنشائية من الصور وحدها — استشر مختصاً في الحفاظ.",
    en: "This is preliminary decision-support, not a confirmed diagnosis. Salt crystallization, internal moisture or structural safety cannot be confirmed from photos alone — consult a qualified conservator.",
  },
  ai_unconfigured: { ar: "خدمة الذكاء الاصطناعي غير مهيّأة حالياً، لذلك لا تُعرض نتائج.", en: "The AI service isn't configured right now, so no results are shown." },
  ai_failed: { ar: "تعذّر إكمال التحليل. لم يُحفظ أي نتيجة.", en: "The analysis couldn't be completed. Nothing was saved." },
  upload_failed: { ar: "فشل رفع الصورة.", en: "Photo upload failed." },
  cmp_title: { ar: "مقارنة الحالة عبر الزمن", en: "Condition over time" },
  cmp_tip: { ar: "للحصول على مقارنة موثوقة، التقط الصور من الزاوية والإضاءة نفسيهما تقريباً.", en: "For a reliable comparison, take photos from a similar angle and lighting." },
  before: { ar: "قبل", en: "Before" },
  after: { ar: "بعد", en: "After" },
  run_compare: { ar: "قارن بالذكاء الاصطناعي", en: "Compare with AI" },
  need_two: { ar: "يحتاج المبنى إلى صورتين على الأقل للمقارنة. ارفع صوراً من صفحة التحليل.", en: "This building needs at least two photos to compare. Upload photos from the analysis page." },
  tr_increased: { ar: "قد يكون التدهور ازداد", en: "Deterioration may have increased" },
  tr_decreased: { ar: "قد يكون التدهور انخفض", en: "Deterioration may have decreased" },
  tr_similar: { ar: "مشابه تقريباً", en: "Roughly similar" },
  tr_inconclusive: { ar: "غير حاسم", en: "Inconclusive" },
  timeline: { ar: "الخط الزمني", en: "Timeline" },
  comparisons: { ar: "المقارنات المحفوظة", en: "Saved comparisons" },
  d_buildings: { ar: "المباني المسجّلة", en: "Registered buildings" },
  d_inspections: { ar: "التقييمات المكتملة", en: "Completed assessments" },
  d_attention: { ar: "تحتاج متابعة", en: "Need attention" },
  d_open_alerts: { ar: "تنبيهات مفتوحة", en: "Open alerts" },
  d_distribution: { ar: "توزيع الدرجات الأولية", en: "Severity distribution" },
  d_recent: { ar: "أحدث التحليلات", en: "Recent analyses" },
  d_trend: { ar: "رطوبة المواقع (7 أيام)", en: "Site humidity (7 days)" },
  d_worsening: { ar: "مبانٍ لوحظ فيها تزايد التدهور", en: "Buildings with observed worsening" },
  empty: { ar: "لا توجد بيانات محفوظة بعد.", en: "No saved data yet." },
  alerts_title: { ar: "التنبيهات وأولويات الفحص", en: "Alerts & inspection priorities" },
  alerts_saved: { ar: "تنبيهات من التقييمات", en: "Assessment alerts" },
  alerts_wx: { ar: "تنبيهات من توقعات الطقس", en: "Forecast advisories" },
  resolve: { ar: "تمّت المعالجة", en: "Mark resolved" },
  resolved: { ar: "معالَج", en: "Resolved" },
  no_alerts: { ar: "لا توجد تنبيهات حالياً.", en: "No alerts right now." },
  wx_rule_rain: { ar: "احتمال مطر مرتفع خلال الأيام القادمة — يُستحسن فحص التصريف وتوثيق الجدران بعد الهطول.", en: "High chance of rain in the coming days — consider checking drainage and documenting walls after rainfall." },
  wx_rule_hum: { ar: "رطوبة مرتفعة متوقعة — قد تستدعي فحصاً إضافياً للأسطح المعرضة للأملاح.", en: "High humidity expected — may justify an extra inspection of salt-prone surfaces." },
  save_building: { ar: "حفظ في قائمتي", en: "Save to my list" },
  saved: { ar: "محفوظ", en: "Saved" },
  my_saved: { ar: "مبانيّ المحفوظة", en: "My saved buildings" },
  my_records: { ar: "سجلاتي", en: "My records" },
  display_name: { ar: "الاسم الظاهر", en: "Display name" },
  email: { ar: "البريد الإلكتروني", en: "Email" },
  password: { ar: "كلمة المرور", en: "Password" },
  forgot: { ar: "نسيت كلمة المرور؟", en: "Forgot password?" },
  send_reset: { ar: "أرسل رابط الاستعادة", en: "Send reset link" },
  reset_sent: { ar: "أرسلنا رابط الاستعادة إلى بريدك.", en: "We sent a reset link to your email." },
  check_email: { ar: "تحقق من بريدك لتأكيد الحساب.", en: "Check your email to confirm your account." },
  new_password: { ar: "كلمة مرور جديدة", en: "New password" },
  or: { ar: "أو", en: "or" },
  google: { ar: "المتابعة عبر Google", en: "Continue with Google" },
  lovable: { ar: "المتابعة عبر Lovable", en: "Continue with Lovable" },
  have_account: { ar: "لديك حساب؟", en: "Have an account?" },
  no_account: { ar: "ليس لديك حساب؟", en: "No account?" },
  loading: { ar: "جارٍ التحميل…", en: "Loading…" },
  about_title: { ar: "عن رِواق", en: "About RIWAQ" },
  mission: { ar: "رسالتنا", en: "Our mission" },
  mission_b: { ar: "نقل الحفاظ على التراث من الترميم بعد وقوع الضرر إلى الرصد الاستباقي والصيانة الوقائية.", en: "Moving heritage conservation from reactive restoration toward proactive monitoring and preventive maintenance." },
  method: { ar: "المنهجية", en: "Methodology" },
  method_b: { ar: "يرفع المستخدم صورة، فيصفها نموذج ذكاء اصطناعي متعدد الوسائط بشكل منظّم، مع ربطها بقراءات الطقس لحظة التحليل، وحفظها في سجل المبنى لمقارنتها لاحقاً.", en: "A user uploads a photo, a multimodal AI model describes it in a structured way, the reading is paired with the weather at that moment, and stored in the building's history for later comparison." },
  tech: { ar: "التقنيات", en: "Technology" },
  tech_b: { ar: "نموذج Gemini للرؤية عبر خادم آمن، Open-Meteo للطقس، Leaflet وOpenStreetMap للخرائط، وقاعدة بيانات وتخزين سحابي آمن.", en: "Gemini vision via a secure server, Open-Meteo for weather, Leaflet and OpenStreetMap for maps, plus a secure cloud database and storage." },
  limitations: { ar: "الحدود", en: "Limitations" },
  limitations_b: { ar: "النتائج أولية وتعتمد على جودة الصورة وزاويتها. لا يشخّص النظام الرطوبة الداخلية أو السلامة الإنشائية، ولا يوصي بمعالجات غير قابلة للعكس دون تقييم خبير.", en: "Results are preliminary and depend on photo quality and angle. The system does not diagnose internal moisture or structural safety and does not recommend irreversible treatments without expert assessment." },
} as const;

export type DictKey = keyof typeof dict;

type Ctx = { lang: Lang; dir: "rtl" | "ltr"; t: (k: DictKey) => string; setLang: (l: Lang) => void; toggle: () => void };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("riwaq-lang");
      if (saved === "en" || saved === "ar") setLangState(saved);
    } catch { /* Language switching still works when browser storage is blocked. */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { window.localStorage.setItem("riwaq-lang", l); } catch { /* Keep the session language. */ }
  }, []);
  const t = useCallback((k: DictKey) => dict[k][lang], [lang]);
  const toggle = useCallback(() => setLang(lang === "ar" ? "en" : "ar"), [lang, setLang]);
  return (
    <I18nContext.Provider value={{ lang, dir: lang === "ar" ? "rtl" : "ltr", t, setLang, toggle }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const c = useContext(I18nContext);
  if (!c) throw new Error("useI18n outside I18nProvider");
  return c;
}

export function pick(lang: Lang, ar: string | null | undefined, en: string | null | undefined) {
  return (lang === "ar" ? ar || en : en || ar) ?? "";
}
