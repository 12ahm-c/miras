import { currentLanguage, setLanguage, t, type Language } from "./i18n";
import { useEffect, useMemo, useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { createRoot } from "react-dom/client";
import { CouncilAvatar3D } from "./CouncilAvatar3D";
import {
  ArrowLeft as ArrowLeftBase, ArrowRight as ArrowRightBase, ArrowUpRight as ArrowUpRightBase, BookOpen as BookOpenBase,
  Briefcase as BriefcaseBase,
  Check as CheckBase, ChevronLeft as ChevronLeftBase, CircleHelp as CircleHelpBase,
  Clock3 as Clock3Base, Coins as CoinsBase, Compass as CompassBase, Languages as LanguagesBase,
  FileSearch as FileSearchBase, FileText as FileTextBase, History as HistoryBase, Layers as LayersBase, Lightbulb as LightbulbBase,
  LockKeyhole as LockKeyholeBase, LogOut as LogOutBase, MessagesSquare as MessagesSquaresBase, Search as SearchBase, Eye as EyeBase, EyeOff as EyeOffBase,
  PersonStanding as PersonStandingBase, Shield as ShieldBase, ShieldCheck as ShieldCheckBase, Sparkles as SparklesBase, UserRound as UserRoundBase,
  Route as RouteBase, UsersRound as UsersRoundBase, Mic as MicBase, MicOff as MicOffBase, Wallet as WalletBase, X as XBase, type LucideIcon, type LucideProps,
} from "lucide-react";
import {
  answerTransferTest, askCharacter, changeStep, createSession, listSimulations, loadDecision,
  loadDiscovery, loadFacts, loadReport, loadResult, loadReview, loadSession, loadTransferTest, validateDecision,
  acceptReviewConstraint, prepareReviewProposal, applyReviewProposal,
  approveResult, executeResult, saveDecisionVersion, loadDecisionVersions,
  type Decision, type DecisionVersion, type Discovery, type FactJournal, type Report, type Result, type Review, type Snapshot, type TransferTest,
  type AuthUser, type SimulationCard, type Validation,
  loadCurrentUser, loginAccount, logoutAccount, registerAccount,
} from "./api";
import "@fontsource-variable/noto-sans-arabic";
import "./style.css";
import "./phase23.css";
import "./phase4.css";
import "./auth.css";
import "./catalog.css";
import "./decision.css";
import "./result.css";
import "./topbar.css";
import "./loading.css";

function decorativeIcon(Icon: LucideIcon) {
  return function DecorativeIcon(props: LucideProps) { return <Icon aria-hidden="true" focusable="false" {...props} />; };
}
const ArrowLeft = decorativeIcon(ArrowLeftBase);
const ArrowRight = decorativeIcon(ArrowRightBase);
const ArrowUpRight = decorativeIcon(ArrowUpRightBase);
const BookOpen = decorativeIcon(BookOpenBase);
const Briefcase = decorativeIcon(BriefcaseBase);
const Check = decorativeIcon(CheckBase);
const ChevronLeft = decorativeIcon(ChevronLeftBase);
const CircleHelp = decorativeIcon(CircleHelpBase);
const Clock3 = decorativeIcon(Clock3Base);
const Coins = decorativeIcon(CoinsBase);
const Compass = decorativeIcon(CompassBase);
const FileText = decorativeIcon(FileTextBase);
const FileSearch = decorativeIcon(FileSearchBase);
const History = decorativeIcon(HistoryBase);
const Layers = decorativeIcon(LayersBase);
const Languages = decorativeIcon(LanguagesBase);
const Lightbulb = decorativeIcon(LightbulbBase);
const LogOut = decorativeIcon(LogOutBase);
const LockKeyhole = decorativeIcon(LockKeyholeBase);
const MessagesSquare = decorativeIcon(MessagesSquaresBase);
const PersonStanding = decorativeIcon(PersonStandingBase);
const Search = decorativeIcon(SearchBase);
const Eye = decorativeIcon(EyeBase);
const EyeOff = decorativeIcon(EyeOffBase);
const Route = decorativeIcon(RouteBase);
const Shield = decorativeIcon(ShieldBase);
const ShieldCheck = decorativeIcon(ShieldCheckBase);
const Sparkles = decorativeIcon(SparklesBase);
const UserRound = decorativeIcon(UserRoundBase);
const UsersRound = decorativeIcon(UsersRoundBase);
const Mic = decorativeIcon(MicBase);
const MicOff = decorativeIcon(MicOffBase);
const Wallet = decorativeIcon(WalletBase);
const X = decorativeIcon(XBase);

const sessionTestId = "65f2a1b3c4d5e6f7a8b9c101";
const errors: Record<string, string> = new Proxy({
  AUTH_REQUIRED: "يرجى تسجيل الدخول من المنصة لفتح الجلسة.",
  FORBIDDEN_SESSION_ACCESS: "هذه الجلسة تخص مستخدمًا آخر.",
  SESSION_NOT_FOUND: "لم نعثر على هذه الجلسة.",
  SIMULATION_NOT_FOUND: "هذه المحاكاة غير متاحة حاليًا.",
  SCENARIO_VERSION_UNAVAILABLE: "نسخة المحاكاة غير مكتملة أو غير منشورة.",
  INVALID_STATE_TRANSITION: "أكمل متطلبات هذه المرحلة قبل المتابعة.",
  REVIEW_NOT_COMPLETE: "لا يمكن فتح النتيجة قبل إرسال قرار مستوفٍ للمراجعة.",
  VALIDATION_ERROR: "تحقق من البيانات المدخلة وحاول مرة أخرى.",
  APPROVAL_PRECONDITIONS_UNMET: "لا يمكن اعتماد الخطة قبل معالجة الملاحظات وحفظ التبرير النهائي.",
  RULE_VIOLATION: "الخطة تخالف أحد القيود. راجع ملخص النتيجة.",
  FOLLOW_UP_LIMIT_REACHED: "وصلت إلى الحد المسموح لطلبات التوضيح.",
  AI_OUTPUT_REJECTED: "تعذر إعداد رد موثوق من المعلومات المنشورة. حاول مرة أخرى.",
  AI_PROVIDER_UNAVAILABLE: "خدمة الحوار غير متاحة الآن. حاول مرة أخرى لاحقًا.",
}, { get(target, key: string) { const value = Reflect.get(target, key); return typeof value === "string" ? t(value) : value; } });
const steps = [
  { key: "discover", label: "استكشف", Icon: Compass },
  { key: "decide", label: "وزّع الميزانية", Icon: Coins },
  { key: "review", label: "راجع الخطة", Icon: MessagesSquare },
  { key: "result", label: "اعتمد القرار", Icon: Check },
] as const;

function currentSessionId() {
  const match = location.pathname.match(/^\/sessions\/([a-f\d]{24})$/i);
  if (match) return match[1];
  if (/^\/simulations\/[\w-]+\/(discover|decide|review|result)$/.test(location.pathname)) {
    const storedSessionId = sessionStorage.getItem("sessionId");
    if (storedSessionId && /^[a-f\d]{24}$/i.test(storedSessionId)) return storedSessionId;
    if (history.state?.sessionId && /^[a-f\d]{24}$/i.test(String(history.state.sessionId))) return String(history.state.sessionId);
  }
  return "";
}

function LogoSymbol() {
  return <svg viewBox="0 0 50 52" aria-hidden="true"><path fill="#c9a36f" d="M5 14 23 4v39L7 51c-2 1-4 0-4-3V18c0-2 1-3 2-4Zm4 3v26l9-5V12L9 17Z"/><path fill="#087d77" d="m25 14 16-9c3-2 6 0 6 3v34L27 52V18c0-2-1-3-2-4Z"/><path fill="#0b9890" d="m27 15 14-8v26l-14 8V15Z"/></svg>;
}

function Mark() {
  return <strong className="logo"><LogoSymbol/>{t("مِراس")}</strong>;
}

function LanguageToggle({ language, onChange, compact = false, iconOnly = false }: { language: Language; onChange: (value: Language) => void; compact?: boolean; iconOnly?: boolean }) {
  const next = language === "en" ? "ar" : "en";
  const label = t("تغيير اللغة");
  return <button className="language-toggle" type="button" lang={next} onClick={() => onChange(next)} aria-label={label} title={label}>{iconOnly ? <><Languages/><span className="sr-only">{label}</span></> : compact ? next.toUpperCase() : next === "ar" ? "العربية" : "English"}</button>;
}

function WelcomeLogo() {
  return <strong className="logo welcome-logo"><LogoSymbol/>{t("مِراس")}</strong>;
}

function AccountLogo() {
  return <strong className="logo welcome-logo"><LogoSymbol/>{t("مِراس")}</strong>;
}

function Header({ userName, active, leave, signOut, language, onLanguageChange }: { userName: string; active: boolean; leave: () => void; signOut?: () => void; language: Language; onLanguageChange: (value: Language) => void }) {
  return <header className="topbar"><div className="wrap bar">
    <Mark />
    <button className="tab" onClick={leave}><UsersRound/>{t("المحاكاة")}</button>
    {active && <button className="history" type="button" disabled title={t("يتاح سجل التعديلات بعد حفظ الخطة")}><History/>{t("سجل التعديلات")}</button>}
    {active && <button className="leave" onClick={leave}><LogOut/>{t("مغادرة الاجتماع")}</button>}
    <div className="user"><UserRound/><span>{userName ? `${t("مرحبًا، ")}${userName}` : t("حسابي")}</span></div>
    <LanguageToggle iconOnly language={language} onChange={onLanguageChange}/>
    {signOut && <button className="account-logout" onClick={signOut}><LogOut/>{t("تسجيل الخروج")}</button>}
  </div></header>;
}

function WelcomePage({ navigate, language, onLanguageChange }: { navigate: (path: string) => void; language: Language; onLanguageChange: (value: Language) => void }) {
  const go = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => { event.preventDefault(); navigate(path); };
  return <main className="miras-home" id="top" dir={language === "ar" ? "rtl" : "ltr"} lang={language}>
    <header className="mh-nav"><div className="mh-nav-inner">
      <a className="mh-brand" href="#top" aria-label={t("مِراس — الصفحة الرئيسية")}><WelcomeLogo/></a>
      <nav className="mh-links" aria-label={t("التنقل")}><a href="#top">{t("الرئيسية")}</a><a href="#scenario">{t("استكشف المحاكاة")}</a><a href="#how-it-works">{t("كيف يعمل مِراس؟")}</a></nav>
      <div className="mh-actions"><LanguageToggle iconOnly language={language} onChange={onLanguageChange}/><a className="mh-login" href="/login" onClick={(event) => go(event, "/login")}>{t("تسجيل الدخول")}</a><a className="mh-button mh-button-small" href="/register" onClick={(event) => go(event, "/register")}>{t("ابدأ تجربتك")}</a></div>
    </div></header>
    <section className="mh-hero mh-wrap">
      <div className="mh-hero-copy"><span className="mh-kicker"><i/>{t("التعلّم يبدأ عندما يصبح القرار مسؤوليتك.")}</span>
        <h1>{t("لا تتعلم كيف تقرر.")}<br/><em>{t("عِش القرار.")}</em></h1>
        <p>{t("ادخل مواقف واقعية، وازن بين مصالح متعارضة، واكتشف كيف تصنع اختياراتك نتائج لا يمكن تعلمها من الكتب وحدها.")}</p>
        <div className="mh-hero-actions"><a className="mh-button" href="/register" onClick={(event) => go(event, "/register")}>{t("ابدأ محاكاتك الأولى")}<ArrowLeft/></a><a className="mh-text-link" href="#how-it-works">{t("اكتشف كيف يعمل مِراس")}<ArrowLeft/></a></div>
        <div className="mh-hero-proof"><span><Check/>{t("تعلّم بالممارسة")}</span><span><ShieldCheck/>{t("مساحة آمنة للتجربة")}</span></div>
      </div>
      <div className="mh-hero-photo"><img src="/miras-budget-deliberation.jpg" alt={t("طلاب يناقشون ميزانية منظمة طلابية حول طاولة، ويوازنون بين طلبات وموارد محدودة")}/><div className="mh-photo-caption"><span className="mh-caption-mark"><Coins/></span><div><small>{t("المشهد قبل الواجهة")}</small><strong>{t("موارد محدودة. مصالح مختلفة.")}</strong></div><span className="mh-photo-index">01 / 04</span></div></div>
    </section>
    <section className="mh-principles"><div className="mh-wrap"><div className="mh-section-heading"><span>{t("جوهر التجربة")}</span><h2>{t("هنا لا توجد إجابة جاهزة.")}</h2></div><div className="mh-principle-grid">
      <article className="mh-principle"><span className="mh-number">01</span><span className="mh-icon"><Wallet/></span><div><h3>{t("موارد محدودة")}</h3><p>{t("لا يمكنك تلبية كل الطلبات. عليك أن تختار ما يستحق الأولوية.")}</p></div></article>
      <article className="mh-principle"><span className="mh-number">02</span><span className="mh-icon"><UsersRound/></span><div><h3>{t("مصالح متعارضة")}</h3><p>{t("لكل طرف ما يريد حمايته، ومعلومات تساعدك على فهم موقفه.")}</p></div></article>
      <article className="mh-principle"><span className="mh-number">03</span><span className="mh-icon"><Route/></span><div><h3>{t("نتائج مرتبطة بالقرار")}</h3><p>{t("شاهد أثر اختيارك، ثم اكتشف ما يمكنك تحسينه في المرة القادمة.")}</p></div></article>
    </div></div></section>
    <section className="mh-how mh-wrap" id="how-it-works"><div className="mh-section-heading"><span>{t("من الموقف إلى الخبرة")}</span><h2>{t("كيف يعمل مِراس؟")}</h2><p>{t("أربع محطات تحوّل المعرفة إلى ممارسة، والاختيار إلى فرصة للتعلّم.")}</p></div>
      <div className="mh-journey"><article className="mh-journey-card mh-journey-first"><span>01</span><Compass/><h3>{t("استكشف")}</h3><p>{t("افهم الموقف واجمع المعلومات من أصحابها.")}</p><b>{t("معلومات موزعة")}</b></article><div className="mh-journey-connector" aria-hidden="true">·············</div><article className="mh-journey-card"><span>02</span><UsersRound/><h3>{t("افهم")}</h3><p>{t("اكتشف مصالح الأطراف والقيود التي تحكم القرار.")}</p><b>{t("وجهات نظر متعددة")}</b></article><div className="mh-journey-connector" aria-hidden="true">·············</div><article className="mh-journey-card mh-journey-decision"><span>03</span><Coins/><h3>{t("قرّر")}</h3><p>{t("ابنِ خطتك ووازن بين البدائل المتاحة.")}</p><b>{t("قرار مسؤول")}</b></article><div className="mh-journey-connector" aria-hidden="true">·············</div><article className="mh-journey-card"><span>04</span><Lightbulb/><h3>{t("تعلّم")}</h3><p>{t("شاهد النتائج وحدد ما يمكنك تطويره.")}</p><b>{t("أثر قابل للفهم")}</b></article></div>
    </section>
    <section className="mh-scenario" id="scenario"><div className="mh-wrap mh-scenario-layout"><div className="mh-scenario-copy"><span className="mh-overline"><Briefcase/>{t("مثال من محاكاة مِراس")}</span><p className="mh-scenario-eyebrow">{t("أسبوع المبادرات الطلابية")}</p><h2>{t("هل تستطيع إدارة هذه الميزانية؟")}</h2><p>{t("أنت أمين صندوق منظمة طلابية. أمامك ميزانية محدودة وثلاثة طلبات مهمة، لكن الموارد لا تكفي لتلبية الجميع.")}</p><div className="mh-scenario-meta"><span><Clock3/>{t("25 دقيقة")}</span><span><Layers/>{t("متوسط")}</span><span><UserRound/>{t("أمين صندوق المنظمة")}</span></div><a className="mh-button" href="/register" onClick={(event) => go(event, "/register")}>{t("ابدأ تجربتك")}<ArrowLeft/></a><small className="mh-sample-note">{t("عرض توضيحي مستند إلى مثال نظام التصميم.")}</small></div>
      <div className="mh-budget-card"><div className="mh-budget-head"><span>{t("طلبات المبادرات")}</span><small>{t("تحدي توزيع الموارد")}</small></div><div className="mh-budget-items"><div><i className="mh-dot dot-teal"/><span>{t("خدمات الإتاحة")}</span><b><bdi>3,800</bdi> {t("ر.س.")}</b></div><div><i className="mh-dot dot-blue"/><span>{t("ورش الإرشاد المهني")}</span><b><bdi>5,200</bdi> {t("ر.س.")}</b></div><div><i className="mh-dot dot-amber"/><span>{t("المشهد الختامي")}</span><b><bdi>6,300</bdi> {t("ر.س.")}</b></div></div><div className="mh-budget-total"><div><span>{t("المتاح للتوزيع")}</span><strong><bdi>14,400</bdi> {t("ر.س.")}</strong></div><div><span>{t("إجمالي الطلبات")}</span><strong><bdi>15,300</bdi> {t("ر.س.")}</strong></div></div><div className="mh-deficit"><span><span className="mh-alert-dot"/>{t("تجاوز الطلبات للمتاح")}</span><strong>−<bdi>900</bdi> {t("ر.س.")}</strong></div><div className="mh-budget-bar"><span/></div><p className="mh-budget-foot"><FileText/>{t("لا تكفي الموارد لكل الأولويات. القرار لك.")}</p></div>
    </div></section>
    <section className="mh-benefits mh-wrap"><div className="mh-section-heading"><span>{t("لماذا مِراس؟")}</span><h2>{t("تعلّم ما لا تمنحك إياه الكتب وحدها.")}</h2></div><div className="mh-benefit-grid"><article><PersonStanding/><h3>{t("التعلّم بالممارسة")}</h3><p>{t("اتخذ القرار بنفسك، لا تكتفِ بقراءة ما فعله الآخرون.")}</p></article><article><Route/><h3>{t("قرارات ذات أثر واضح")}</h3><p>{t("اربط اختياراتك بما يحدث للموارد والناس والهدف.")}</p></article><article><MessagesSquare/><h3>{t("شخصيات بوجهات نظر مختلفة")}</h3><p>{t("استمع إلى مصالح متعددة، وافهم ما يجعل القرار صعبًا.")}</p></article><article><Lightbulb/><h3>{t("تحليل يساعدك على التطور")}</h3><p>{t("تأمل الأدلة والنتائج واكتشف ما يمكنك تحسينه.")}</p></article></div></section>
    <section className="mh-final"><div className="mh-final-inner mh-wrap"><div><span>{t("خطوتك التالية")}</span><h2>{t("قرارك الأول ينتظرك.")}</h2><p>{t("ابدأ تجربة مختلفة، واكتشف ما تكشفه قراراتك عن طريقة تفكيرك.")}</p></div><a className="mh-button mh-button-light" href="/register" onClick={(event) => go(event, "/register")}>{t("ابدأ تجربتك الآن")}<ArrowLeft/></a></div></section>
    <footer className="mh-footer"><div className="mh-wrap mh-footer-main"><div className="mh-footer-brand"><a className="mh-brand" href="#top"><WelcomeLogo/></a><p>{t("مِراس يضعك داخل مواقف واقعية لتتعلّم القرار بممارسته، ورؤية أثره.")}</p></div><div className="mh-footer-links"><strong>{t("استكشف")}</strong><a href="#top">{t("الرئيسية")}</a><a href="#scenario">{t("المحاكاة")}</a><a href="#how-it-works">{t("كيف يعمل مِراس؟")}</a></div><div className="mh-footer-links"><strong>{t("حسابك")}</strong><a href="/login" onClick={(event) => go(event, "/login")}>{t("تسجيل الدخول")}</a><a href="/register" onClick={(event) => go(event, "/register")}>{t("إنشاء حساب")}</a></div></div><div className="mh-footer-bottom mh-wrap"><span>© {new Date().getFullYear()} MIRAS</span><span>{t("لا تتعلم كيف تقرر. عِش القرار.")}</span></div></footer>
  </main>;
}

function AccountPage({ mode, navigate, onAuthenticated, language, onLanguageChange }: { mode: "login" | "register"; navigate: (path: string) => void; onAuthenticated: (token: string, user: AuthUser) => void; language: Language; onLanguageChange: (value: Language) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [registering, setRegistering] = useState(mode === "register");
  useEffect(() => setRegistering(mode === "register"), [mode]);
  const switchTo = registering ? "/login" : "/register";
  const switchLabel = registering ? t("لديك حساب بالفعل؟ تسجيل الدخول") : t("ليس لديك حساب؟ أنشئ حسابًا");

  function changeMode(next: "login" | "register") {
    setRegistering(next === "register");
    setError("");
    navigate(next === "register" ? "/register" : "/login");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const result = registering
        ? await registerAccount({ name, email, password })
        : await loginAccount({ email, password });
      onAuthenticated(result.token, result.user);
    } catch (cause) {
      const code = cause instanceof Error ? cause.message : "";
      setError(code === "INVALID_CREDENTIALS" ? t("البريد الإلكتروني أو كلمة المرور غير صحيحة.")
        : code === "EMAIL_ALREADY_REGISTERED" ? t("يوجد حساب بهذا البريد الإلكتروني. سجّل الدخول بدلًا من ذلك.")
          : code === "VALIDATION_ERROR" ? t("تحقق من الاسم والبريد الإلكتروني وكلمة المرور.")
            : t("تعذر إكمال الطلب الآن. تحقق من اتصالك وحاول مرة أخرى."));
    } finally { setBusy(false); }
  }

  return <main className={`account-page${registering ? " is-register" : ""}`} dir={language === "ar" ? "rtl" : "ltr"} lang={language}>
    <LanguageToggle iconOnly language={language} onChange={onLanguageChange}/>
    <div className="auth-layout">
      <section className="account-card auth-form-panel" aria-live="polite">
        <div className="auth-mobile-switch" role="group" aria-label={t("اختيار نوع الحساب")}>
          <button type="button" className={!registering ? "is-active" : ""} aria-pressed={!registering} onClick={() => changeMode("login")}>{t("تسجيل الدخول")}</button>
          <button type="button" className={registering ? "is-active" : ""} aria-pressed={registering} onClick={() => changeMode("register")}>{t("إنشاء حساب")}</button>
        </div>
        <div className="auth-form-content">
          <span className="auth-form-kicker">{t("حسابك في مِراس")}</span>
          <h2>{registering ? t("ابدأ رحلتك في مِراس.") : t("مرحباً بعودتك.")}</h2>
          <p>{registering ? t("أنشئ حسابك واكتشف كيف تتغير طريقة تفكيرك عندما تصبح أنت صاحب القرار.") : t("قرارك القادم يبدأ من هنا. تابع رحلتك في مِراس.")}</p>
          <form onSubmit={(event) => void submit(event)}>
            {registering && <label htmlFor="account-name">{t("الاسم الكامل")}<input id="account-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} placeholder={t("كيف نناديك؟")}/></label>}
            <label htmlFor="account-email">{t("البريد الإلكتروني")}<input id="account-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} placeholder="name@example.com" dir="ltr"/></label>
            <label htmlFor="account-password">{t("كلمة المرور")}<span className="auth-password-field"><input id="account-password" type={showPassword ? "text" : "password"} autoComplete={registering ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={registering ? 8 : 1} maxLength={128} placeholder={registering ? t("٨ أحرف على الأقل") : t("أدخل كلمة المرور")}/><button className="auth-password-toggle" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? t("إخفاء كلمة المرور") : t("إظهار كلمة المرور")} aria-pressed={showPassword}>{showPassword ? <EyeOff/> : <Eye/>}</button></span>{registering && <small className="auth-field-hint">{t("٨ أحرف على الأقل")}</small>}</label>
            {error && <p className="account-error" role="alert"><CircleHelp/>{t(error)}</p>}
            <button className="primary account-submit" disabled={busy}>{busy ? t("جارٍ التحقق...") : registering ? t("إنشاء الحساب") : t("تسجيل الدخول")}<ArrowLeft/></button>
          </form>
          <a className="account-switch" href={switchTo} onClick={(event) => { event.preventDefault(); changeMode(registering ? "login" : "register"); }}>{switchLabel}</a>
          <a className="account-back" href="/" onClick={(event) => { event.preventDefault(); navigate("/"); }}><ArrowRight/>{t("العودة إلى الصفحة الرئيسية")}</a>
        </div>
      </section>
    </div>
  </main>;
}

function Catalog({ identity, onOpen }: { identity: string; onOpen: (id: string) => void }) {
  const sceneBySlug: Record<string, string> = {
    "student-budget": "/miras-budget-deliberation.jpg",
    "shared-space-negotiation": "/miras-shared-space-negotiation-web.jpg",
    "urgent-activity-decision": "/miras-urgent-activity-decision-web.jpg",
  };
  const [cards, setCards] = useState<SimulationCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [busySlug, setBusySlug] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const startLock = useRef(false);
  useEffect(() => {
    const abort = new AbortController();
    setLoading(true); setError("");
    listSimulations(abort.signal).then(setCards).catch((e: Error) => { if (!abort.signal.aborted) setError(errors[e.message] ?? t("تعذر تحميل قائمة المحاكاة.")); }).finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => abort.abort();
  }, [reloadKey]);
  const filtered = useMemo(() => {
    const value = search.trim().toLocaleLowerCase();
    return cards.filter((card) => !value || `${t(card.titleAr)} ${t(card.descriptionAr)} ${t(card.roleAr)} ${card.skills.map(t).join(" ")}`.toLocaleLowerCase().includes(value));
  }, [cards, search]);
  async function start(slug: string) {
    if (startLock.current) return;
    startLock.current = true;
    setBusySlug(slug); setActionError("");
    try { const session = await createSession(slug, identity); onOpen(session._id); }
    catch (e) { setActionError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر بدء المحاكاة. حاول مرة أخرى.")); }
    finally { startLock.current = false; setBusySlug(""); }
  }
  return <main className="catalog catalog-page wrap">
    <section className="catalog-hero">
      <div className="catalog-hero-copy"><span className="catalog-kicker"><Sparkles/>{t("محاكاة واقعية. قراراتك أنت.")}</span><h1>{t("اختر الموقف الذي ستقود فيه القرار.")}</h1><p>{t("كل محاكاة تضعك أمام تحدٍ مختلف. استكشف الموقف، افهم المصالح، وقرر بنفسك كيف ستتعامل مع ما ينتظرك.")}</p></div>
      <div className="catalog-promise"><span className="catalog-promise-mark"><Compass/></span><p>{t("كل موقف مختلف. وكل قرار يكشف طريقة تفكيرك.")}</p></div>
    </section>
    {actionError && <div className="catalog-alert" role="alert"><CircleHelp/>{t(actionError)}<button type="button" aria-label={t("إغلاق")} onClick={() => setActionError("")}><X/></button></div>}
    <section className="catalog-listing" aria-labelledby="catalog-list-title">
      <div className="catalog-listing-head"><div><span className="catalog-section-label">{t("المحاكيات المنشورة")}</span><h2 id="catalog-list-title">{t("مواقف بانتظار قرارك")}</h2></div>
        <label className="catalog-search"><Search/><span className="sr-only">{t("ابحث عن المحاكاة بالاسم أو التحدي أو الدور")}</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("ابحث بالاسم أو التحدي أو الدور...")} /></label>
      </div>
      {loading && <div className="catalog-feedback" aria-live="polite"><span className="spinner"/><p>{t("جارٍ تحميل المحاكاة...")}</p></div>}
      {!loading && error && <div className="catalog-feedback is-error" role="alert"><CircleHelp/><h2>{t("تعذر تحميل قائمة المحاكاة.")}</h2><p>{t(error)}</p><button className="primary" type="button" onClick={() => setReloadKey((key) => key + 1)}>{t("إعادة المحاولة")}<ArrowLeft/></button></div>}
      {!loading && !error && !filtered.length && <div className="catalog-feedback"><BookOpen/><h2>{search ? t("لا توجد نتائج مطابقة") : t("لا توجد محاكاة منشورة حاليًا")}</h2><p>{search ? t("جرّب كلمة بحث أخرى.") : t("ستظهر المحاكاة هنا بعد اعتماد محتواها ونشره.")}</p></div>}
      {!loading && !error && filtered.length > 0 && <div className="catalog-grid">{filtered.map((card, index) => {
        const image = sceneBySlug[card.slug];
        return <article className={`simulation-card catalog-card${image ? " has-scene" : " scene-fallback"}`} key={card._id}>
          <div className="catalog-card-media">
            {image ? <img src={image} alt="" loading="lazy"/> : <div className={`catalog-art catalog-art-${index % 3}`} aria-hidden="true"><span/><span/><span/></div>}
            <span className="catalog-card-shade"/>
            <span className="catalog-status is-available"><Check/>{t("متاحة للبدء")}</span>
          </div>
          <div className="catalog-card-content"><span className="catalog-card-eyebrow">{t("تجربة تفاعلية")}</span><h3>{t(card.titleAr)}</h3><p className="catalog-card-description">{t(card.descriptionAr)}</p>
            <div className="catalog-role"><span>{t("دورك في المحاكاة")}</span><p><UserRound/>{t(card.roleAr)}</p></div>
            <div className="catalog-card-meta">{card.skills[0] && <span><Sparkles/>{t(card.skills[0])}</span>}<span><Clock3/>{card.durationMinutes.min}–{card.durationMinutes.max} {t("دقيقة")}</span></div>
            <button className="primary catalog-start" type="button" disabled={!!busySlug} onClick={() => void start(card.slug)}>{busySlug === card.slug ? t("جارٍ بدء المحاكاة...") : t("ابدأ المحاكاة")}<ArrowLeft/></button>
          </div>
        </article>;
      })}</div>}
    </section>
  </main>;
}

function DiscoveryView({ id, identity, roleAr, scenarioSlug, data, facts, loading, error, onRefresh, onNext }: {
  id: string; identity: string; roleAr: string; scenarioSlug: string; data?: Discovery; facts?: FactJournal; loading: boolean; error: string;
  onRefresh: (newFacts?: Discovery["discoveredFacts"]) => void; onNext: () => void;
}) {
  const [briefingOpen, setBriefingOpen] = useState(true);
  const [characterKey, setCharacterKey] = useState("");
  const [questionDraft, setQuestionDraft] = useState("");
  const [turnsByCharacter, setTurnsByCharacter] = useState<Record<string, Array<{ question: string; isTemplate: boolean; reply: string; outOfKnowledgeScope: boolean; newlyDiscoveredFacts: Discovery["discoveredFacts"] }>>>({});
  const [busy, setBusy] = useState(false);
  const [questionError, setQuestionError] = useState("");
  const discoveryHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (data?.characters.length && !data.characters.some((c) => c.key === characterKey)) setCharacterKey(data.characters[0].key); }, [data, characterKey]);
  useEffect(() => { if (!briefingOpen) discoveryHeading.current?.focus(); }, [briefingOpen]);
  const character = data?.characters.find((c) => c.key === characterKey);
  const NextArrow = currentLanguage() === "ar" ? ArrowLeft : ArrowRight;
  const discoverySceneAssets: Record<string, string> = {
    "student-budget": "/miras-budget-deliberation.jpg",
    "shared-space-negotiation": "/miras-shared-space-negotiation-web.jpg",
    "urgent-activity-decision": "/miras-urgent-activity-decision-web.jpg",
  };
  const discoverySceneImage = discoverySceneAssets[scenarioSlug];
  const discoveredFacts = facts?.facts ?? data?.discoveredFacts ?? [];
  const discoveredCount = facts?.totalCount ?? discoveredFacts.length;
  async function ask(messageAr: string, templateId?: string) {
    if (!data || !character || busy) return;
    setBusy(true); setQuestionError(""); setQuestionDraft("");
    try {
      const result = await askCharacter(id, identity, character.key, messageAr, templateId, currentLanguage());
      setTurnsByCharacter((current) => ({
        ...current,
        [character.key]: [...(current[character.key] ?? []), { question: messageAr, isTemplate: !!templateId, reply: result.reply, outOfKnowledgeScope: result.outOfKnowledgeScope, newlyDiscoveredFacts: result.newlyDiscoveredFacts }],
      }));
      onRefresh(result.newlyDiscoveredFacts);
    } catch (e) { setQuestionError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر إرسال السؤال.")); }
    finally { setBusy(false); }
  }
  if (loading) return <div className="empty-state"><span className="spinner"/> {t("جارٍ تحميل تفاصيل الموقف...")}</div>;
  if (!data) return <div className="empty-state" role="alert">{t(error || "تعذر تحميل تفاصيل المحاكاة.")}</div>;
  if (briefingOpen) return <div className="mission-briefing wrap" dir={currentLanguage() === "ar" ? "rtl" : "ltr"} lang={currentLanguage()}>
    <div className="mb-topline"><span className="mb-kicker"><span className="mb-signal"/>{t("إحاطة المهمة")}</span><span className="mb-stage">{t("قبل اتخاذ القرار")}</span></div>
    <section className="mb-hero" aria-labelledby="mission-title">
      <div className="mb-hero-copy"><p className="mb-overline">{t("الموقف بين يديك")}</p><h1 id="mission-title">{displayTranslated(data.contextAr, "Scenario context is not available in English.")}</h1><p className="mb-briefing">{displayTranslated(data.briefingAr, "Scenario briefing is not available in English.")}</p>
        <div className="mb-role"><span className="mb-role-mark"><Briefcase/></span><span><small>{t("أنت تتولى المسؤولية بصفتك")}</small><strong>{displayTranslated(roleAr, "Role details are not available in English.")}</strong></span></div>
      </div>
      <div className="mb-hero-art" aria-hidden="true"><span className="mb-orbit mb-orbit-one"/><span className="mb-orbit mb-orbit-two"/><span className="mb-core"><Compass/></span><span className="mb-art-tag">MIRAS / FIELD NOTE</span></div>
    </section>
    <section className="mb-objective" aria-label={t("هدف المهمة")}><div className="mb-objective-index"><span>01</span><i/></div><div><span className="mb-section-label">{t("المهمة الموكلة إليك")}</span><h2>{displayTranslated(data.objectiveAr, "The objective is not available in English.")}</h2><p><Clock3/>{displayTranslated(data.deadlineAr, "Deadline information is not available in English.")}</p></div><div className="mb-objective-stamp"><ShieldCheck/><span>{t("القرار مسؤوليتك")}</span></div></section>
    <div className="mb-brief-grid">
      <section className="mb-brief-panel mb-resources"><div className="mb-panel-heading"><span className="mb-panel-icon"><Wallet/></span><div><span className="mb-section-label">{t("ما هو متاح لك")}</span><h2>{t("موارد الموقف")}</h2></div></div>
        {data.resources.length ? <ul>{data.resources.map((resource) => <li key={resource.key}><span>{t(resource.labelAr)}</span><strong>{resource.value.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")} {t(resource.unitAr)}</strong></li>)}</ul> : <p className="mb-empty-note">{t("لم تُذكر موارد محددة في الإحاطة.")}</p>}
      </section>
      <section className="mb-brief-panel mb-boundaries"><div className="mb-panel-heading"><span className="mb-panel-icon"><Shield/></span><div><span className="mb-section-label">{t("انتبه إلى")}</span><h2>{t("حدود القرار")}</h2></div></div>
        {data.visibleConstraints.length ? <ul>{data.visibleConstraints.map((constraint) => <li key={constraint.key}><Check/><span>{t(constraint.labelAr)}</span></li>)}</ul> : <p className="mb-empty-note">{t("لا توجد قيود ظاهرة مذكورة في الإحاطة.")}</p>}
      </section>
      <section className="mb-brief-panel mb-people"><div className="mb-panel-heading"><span className="mb-panel-icon"><UsersRound/></span><div><span className="mb-section-label">{t("أطراف الموقف")}</span><h2>{t("أصوات ستسمعها")}</h2></div><span className="mb-count">{data.characters.length}</span></div>
        <div className="mb-people-list">{data.characters.map((person, index) => <div className="mb-person" key={person.key}><span className={`mb-person-index mb-person-${index % 4}`}>{String(index + 1).padStart(2, "0")}</span><span><strong>{t(person.nameAr)}</strong><small>{t(person.roleAr)}</small></span><MessagesSquare/></div>)}</div>
      </section>
      <section className="mb-brief-panel mb-focus"><div className="mb-panel-heading"><span className="mb-panel-icon"><FileSearch/></span><div><span className="mb-section-label">{t("ما يحتاج انتباهك")}</span><h2>{t("طلبات ومبادرات مطروحة")}</h2></div></div>
        {data.itemsToExamine.length ? <ul>{data.itemsToExamine.map((item) => <li key={item.key}><span>{t(item.titleAr)}</span>{item.requestedAmount != null && <strong>{item.requestedAmount.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong>}</li>)}</ul> : <p className="mb-empty-note">{t("لا توجد طلبات معروضة في الإحاطة.")}</p>}
      </section>
    </div>
    <footer className="mb-footer"><p><Sparkles/>{t("استكشف قبل أن تحسم. يمكنك سؤال الأطراف وجمع المعلومات في الخطوة التالية.")}</p><button className="mb-start" type="button" onClick={() => setBriefingOpen(false)}>{t("ابدأ استكشاف الموقف")}<ArrowLeft/></button></footer>
  </div>;
  return <div className="mission-briefing discovery-experience wrap" dir={currentLanguage() === "ar" ? "rtl" : "ltr"} lang={currentLanguage()}>
    <header className="x-room-intro">{discoverySceneImage && <div className="x-room-photo" style={{ backgroundImage: `url("${discoverySceneImage}")` }} aria-hidden="true"/>}<div><span><Compass/>{t("أنت في مساحة الاستكشاف")}</span><h1 ref={discoveryHeading} tabIndex={-1}>{displayTranslated(data.contextAr, "Scenario context is not available in English.")}</h1><p>{displayTranslated(data.briefingAr, "Scenario briefing is not available in English.")}</p><small><UserRound/>{displayTranslated(roleAr, "Role details are not available in English.")} <i/> <Clock3/>{displayTranslated(data.deadlineAr, "Deadline information is not available in English.")}</small></div></header>
    <div className="x-room">
      {character && <section className="x-conversation" aria-labelledby="x-conversation-title">
        <header className="x-conversation-head"><div className="x-listening"><span className="x-portrait x-portrait-large">{character.avatarUrl ? <img src={character.avatarUrl} alt=""/> : <CharacterIllustration variant={data.characters.findIndex((person) => person.key === character.key)}/>}</span><div><small>{t("حوار مباشر مع")}</small><h2 id="x-conversation-title">{t(character.nameAr)}</h2><span>{t(character.roleAr)}</span></div></div><span className="x-live"><i/>{t("الشخصية المختارة")}</span></header>
        <div className="x-chat-scroll" aria-live="polite" aria-relevant="additions text">{(turnsByCharacter[character.key] ?? []).length ? (turnsByCharacter[character.key] ?? []).map((turn, index) => <article className="x-turn" key={`${character.key}-${index}`}><p className="x-question"><span>{t("أنت")}</span>{turn.isTemplate ? t(turn.question) : displayTranslated(turn.question, "This question is not available in English.")}</p><div className="x-answer"><span>{t(character.nameAr)}{turn.outOfKnowledgeScope && <small className="d-scope-note">{t("هذا خارج ما يعرفه هذا الطرف.")}</small>}</span><p>{displayTranslated(turn.reply, "This response is not available in English.")}</p>{!!turn.newlyDiscoveredFacts.length && <div className="x-reveals">{turn.newlyDiscoveredFacts.map((fact) => <p key={fact.factId}><Sparkles/>{displayTranslated(fact.textAr, "This fact is not available in English.")}</p>)}</div>}</div></article>) : <div className="x-chat-empty"><span className="x-empty-orbit"><MessagesSquare/></span><strong>{t("ابدأ الحوار")}</strong><p>{t("اختر سؤالًا مقترحًا أو اكتب ما تريد معرفته من هذا الطرف.")}</p></div>}{busy && <p className="d-request-status" role="status"><span className="spinner"/>{t("جارٍ إعداد الإجابة...")}</p>}</div>
        {questionError && <p className="d-question-error" role="alert">{t(questionError)}</p>}
        <div className="x-composer"><form className="x-question-form" onSubmit={(event) => { event.preventDefault(); void ask(questionDraft.trim()); }}><label className="sr-only" htmlFor="discovery-free-question">{t("اكتب سؤالًا")}</label><textarea id="discovery-free-question" value={questionDraft} onChange={(event) => setQuestionDraft(event.target.value)} maxLength={1000} placeholder={t("اكتب سؤالك هنا...")}/><button className="primary" type="submit" disabled={busy || questionDraft.trim().length < 3}>{busy ? <><span className="spinner"/>{t("جارٍ إعداد الإجابة...")}</> : <>{t("إرسال السؤال")}<NextArrow/></>}</button></form>
          {character.questionTemplates.length > 0 && <div className="x-suggestions"><span>{t("أسئلة مقترحة")}</span><div className="x-prompts">{character.questionTemplates.slice(0, 3).map((q) => <button key={q.id} type="button" disabled={busy} onClick={() => void ask(q.messageAr, q.id)}>{t(q.messageAr)}</button>)}</div>{character.questionTemplates.length > 3 && <details className="x-more-prompts"><summary>{t("مزيد من الأسئلة")}</summary><div className="x-prompts">{character.questionTemplates.slice(3).map((q) => <button key={q.id} type="button" disabled={busy} onClick={() => void ask(q.messageAr, q.id)}>{t(q.messageAr)}</button>)}</div></details>}</div>}
        </div>
      </section>}
      <aside className="x-sidebar"><section className="x-people"><header><div><span>{t("أطراف الموقف")}</span><h2>{t("اختر شخصًا لتبدأ")}</h2></div><b>{data.characters.length}</b></header><div className="x-people-list" role="group" aria-label={t("اختر طرفًا من أطراف الموقف")}>{data.characters.map((person, index) => { const started = !!turnsByCharacter[person.key]?.length; return <button key={person.key} type="button" className={`x-person${person.key === characterKey ? " is-active" : ""}`} aria-pressed={person.key === characterKey} disabled={busy} onClick={() => { setCharacterKey(person.key); setQuestionError(""); }}><span className="x-portrait">{person.avatarUrl ? <img src={person.avatarUrl} alt=""/> : <CharacterIllustration variant={index}/>}</span><span className="x-person-copy"><strong>{t(person.nameAr)}</strong><small>{t(person.roleAr)}</small><i className={started ? "has-talked" : ""}>{started ? t("بدأ الحوار") : t("لم يبدأ الحوار")}</i></span><ArrowUpRight/></button>; })}</div></section>
        <section className="x-mission-card"><span>{t("هدفك في هذه المرحلة")}</span><p>{displayTranslated(data.objectiveAr, "The objective is not available in English.")}</p><div><span>{t("أطراف استمعت إليها")}</span><strong>{data.characters.filter((person) => !!turnsByCharacter[person.key]?.length).length} / {data.characters.length}</strong></div><div className="x-progress"><i style={{ width: `${data.characters.length ? (data.characters.filter((person) => !!turnsByCharacter[person.key]?.length).length / data.characters.length) * 100 : 0}%` }}/></div></section>
        <details className="x-ledger" open={discoveredFacts.length > 0}><summary><span className="x-ledger-icon"><FileSearch/></span><span><strong>{t("ما اكتشفته")}</strong><small>{discoveredCount} {t("حقائق من الحوار")}</small></span><b>{discoveredCount}</b></summary>{discoveredFacts.length ? <ol>{discoveredFacts.map((fact, index) => <li key={fact.factId}><span className="x-ledger-index">{String(index + 1).padStart(2, "0")}</span><div><p>{displayTranslated(fact.textAr, "This fact is not available in English.")}</p><button type="button" onClick={() => { if (data.characters.some((person) => person.key === fact.sourceCharacterKey)) setCharacterKey(fact.sourceCharacterKey); }}><MessagesSquare/>{t(fact.sourceNameAr)}<ArrowUpRight/></button></div></li>)}</ol> : <p className="x-ledger-empty">{t("اسأل أحد الأطراف؛ ستظهر هنا المعلومة حين تُكتشف.")}</p>}</details>
      </aside>
    </div>
    <details className="x-reference"><summary><BookOpen/>{t("مرجع سريع للموقف")}</summary><div><section><h3><Wallet/>{t("موارد الموقف")}</h3>{data.resources.length ? data.resources.map((resource) => <p key={resource.key}><span>{t(resource.labelAr)}</span><strong>{resource.value.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")} {t(resource.unitAr)}</strong></p>) : <small>{t("لم تُذكر موارد محددة في الإحاطة.")}</small>}</section><section><h3><Shield/>{t("حدود القرار")}</h3>{data.visibleConstraints.length ? data.visibleConstraints.map((constraint) => <p key={constraint.key}><Check/>{t(constraint.labelAr)}</p>) : <small>{t("لا توجد قيود ظاهرة مذكورة في الإحاطة.")}</small>}</section><section><h3><FileSearch/>{t("طلبات ومبادرات مطروحة")}</h3>{data.itemsToExamine.length ? data.itemsToExamine.map((item) => <p key={item.key}><span>{t(item.titleAr)}</span>{item.requestedAmount != null && <strong>{item.requestedAmount.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong>}</p>) : <small>{t("لا توجد طلبات معروضة في الإحاطة.")}</small>}</section></div></details>
    <footer className="x-footer"><span><ShieldCheck/>{t("اكتشف ما تحتاجه، ثم كوّن قرارك.")}</span><button className="primary" type="button" onClick={onNext}>{t("متابعة إلى القرار")}<NextArrow/></button></footer>
  </div>;
}

function DecisionView({ id, identity, data, discovery, facts, loading, onBack, onSaved }: {
  id: string; identity: string; data?: Decision; discovery?: Discovery; facts?: FactJournal; loading: boolean; onBack: () => void; onSaved: () => void;
}) {
  const [allocations, setAllocations] = useState<Record<string, { amount: number; variantKey: string }>>({});
  const [activeItemKey, setActiveItemKey] = useState("");
  const [decisionStage, setDecisionStage] = useState(0);
  const [criteriaAr, setCriteria] = useState("");
  const [tradeoffsAr, setTradeoffs] = useState("");
  const [evidenceUsed, setEvidence] = useState<string[]>([]);
  const [result, setResult] = useState<Validation>();
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [changeReason, setChangeReason] = useState<DecisionVersion["changeReason"]>("initial");
  const [versions, setVersions] = useState<DecisionVersion[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [versionsError, setVersionsError] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const validationSequence = useRef(0);
  const invalidate = () => { validationSequence.current += 1; setResult(undefined); setError(""); setBusy(false); };
  useEffect(() => {
    if (!data) return;
    const initial: Record<string, { amount: number; variantKey: string }> = {};
    for (const option of data.allocationOptions) {
      const prior = data.latestDecision?.payload.allocations?.find((x) => x.initiativeKey === option.initiativeKey);
      const variant = option.variants.find((v) => v.variantKey === prior?.variantKey) ?? option.variants[0];
      initial[option.initiativeKey] = { amount: variant.amount, variantKey: variant.variantKey };
    }
    setAllocations(initial);
    setActiveItemKey((current) => data.itemsToExamine.some((item) => item.key === current) ? current : data.itemsToExamine[0]?.key ?? "");
    if (data.latestDecision) {
      setCriteria(data.latestDecision.justification.criteriaAr);
      setTradeoffs(data.latestDecision.justification.tradeoffsAr);
      setEvidence(data.latestDecision.justification.evidenceUsed);
    }
    setChangeReason(data.currentVersionNumber === 0 ? "initial" : data.sessionStatus === "REVISION_REQUIRED" ? "review_revision" : data.activeConstraints.eventApplied ? "event_adaptation" : "review_revision");
  }, [data]);
  useEffect(() => {
    if (!data || data.currentVersionNumber === 0) { setVersions([]); setVersionsError(""); return; }
    const abort = new AbortController(); setVersionsLoading(true); setVersionsError("");
    loadDecisionVersions(id, identity, abort.signal)
      .then((value) => { if (!abort.signal.aborted) setVersions(value.versions); })
      .catch((e: Error) => { if (!abort.signal.aborted) setVersionsError(errors[e.message] ?? t("تعذر تحميل سجل التعديلات.")); })
      .finally(() => { if (!abort.signal.aborted) setVersionsLoading(false); });
    return () => abort.abort();
  }, [id, identity, data?.currentVersionNumber]);
  const total = Object.values(allocations).reduce((sum, x) => sum + x.amount, 0);
  if (loading) return <div className="empty-state"><span className="spinner"/> {t("جارٍ تحميل نموذج القرار...")}</div>;
  if (!data || !discovery) return <div className="empty-state" role="alert">{t("تعذر تحميل نموذج القرار.")}</div>;
  async function checkPlan(event: React.FormEvent) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError(""); setResult(undefined);
    const sequence = ++validationSequence.current;
    try {
      const validated = await validateDecision(id, identity, {
        decisionType: data!.decisionType,
        payload: { allocations: data!.allocationOptions.map((option) => ({ initiativeKey: option.initiativeKey, ...allocations[option.initiativeKey] })) },
        justification: { criteriaAr, evidenceUsed, tradeoffsAr },
      });
      if (sequence === validationSequence.current) setResult(validated);
    } catch (e) { if (sequence === validationSequence.current) setError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر التحقق من الخطة.")); }
    finally { if (sequence === validationSequence.current) setBusy(false); }
  }
  async function savePlan() {
    if (!data || !result?.isValid || saving) return;
    setSaving(true); setSaveError("");
    try {
      await saveDecisionVersion(id, identity, {
        decisionType: data.decisionType,
        payload: { allocations: data.allocationOptions.map((option) => ({ initiativeKey: option.initiativeKey, ...allocations[option.initiativeKey] })) },
        justification: { criteriaAr, evidenceUsed, tradeoffsAr },
        changeReason,
      });
      onSaved();
    } catch (e) { setSaveError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر إرسال الخطة للمراجعة.")); }
    finally { setSaving(false); }
  }
  const updateVariant = (key: string, variantKey: string) => {
    const variant = data.allocationOptions.find((x) => x.initiativeKey === key)?.variants.find((x) => x.variantKey === variantKey);
    if (!variant) return;
    setAllocations((current) => ({ ...current, [key]: { amount: variant.amount, variantKey } })); setCriteria(""); setTradeoffs(""); invalidate();
  };
  const moveVariant = (key: string, direction: -1 | 1) => {
    const variants = [...(data.allocationOptions.find((option) => option.initiativeKey === key)?.variants ?? [])].sort((a, b) => a.amount - b.amount);
    const current = allocations[key]; const index = variants.findIndex((variant) => variant.variantKey === current?.variantKey);
    const next = variants[index + direction]; if (next) updateVariant(key, next.variantKey);
  };
  const violationsFor = (targetId: string) => (result?.violations ?? []).filter((violation) => validationTargetId(violation.field) === targetId);
  const describeViolations = (targetId: string) => violationsFor(targetId).length ? `validation-${targetId}` : undefined;
  const violationText = (targetId: string) => violationsFor(targetId).map((violation) => decisionViolationText(violation)).join(currentLanguage() === "en" ? "; " : "؛ ");
  const budgetCriterionChoices = ["تحقيق أهداف الفصل مع مراعاة الموارد المتاحة.", "الحفاظ على الالتزامات والاحتياطي ضمن السقف المحدد.", "استخدام المعلومات المكتشفة عن احتياجات الأعضاء."];
  const budgetTradeoffChoices = data.itemsToExamine.flatMap((item) => {
    const allocation = allocations[item.key];
    if (item.requestedAmount == null || !allocation || allocation.amount >= item.requestedAmount) return [];
    const ar = allocation.amount === 0
      ? `أجلت تمويل «${item.titleAr}» (طلبه ${item.requestedAmount}).`
      : `خفضت تمويل «${item.titleAr}» من ${item.requestedAmount} إلى ${allocation.amount}.`;
    const en = allocation.amount === 0
      ? `I deferred funding for “${t(item.titleAr)}” (request: ${item.requestedAmount}).`
      : `I reduced funding for “${t(item.titleAr)}” from ${item.requestedAmount} to ${allocation.amount}.`;
    return [{ ar, en }];
  });
  if (data.decisionType !== "budget_allocation") return <StructuredDecisionView id={id} identity={identity} data={data} discovery={discovery} facts={facts} loading={loading} onBack={onBack} onSaved={onSaved}/>;
  return <div className="workspace-grid decision-grid decision-studio is-budget">
    <header className="ds-thinking-banner"><span className="ds-mark"><Lightbulb/></span><div><span className="ds-kicker">{t("استوديو القرار")}</span><strong>{displayTranslated("اختر، افحص الأثر، ثم أرسل للمراجعة.", "Choose, review the impact, then send for review.")}</strong></div><span className="ds-stage">02 <i/> {t("بناء القرار")}</span></header>
    <section className="panel decision-main"><div className="panel-top"><span className="eyebrow"><Coins/>{t("اتخذ قرارك")}</span><span className="status-chip">{t("المرحلة ٢")}</span></div>
      <h1>{t(discovery.objectiveAr)}</h1><p className="lead">{displayTranslated("وزّع الموارد ضمن السقف، ثم راجع قرارك.", "Allocate within the limit, then review your choice.")}</p>
      <form onSubmit={(e) => void checkPlan(e)}>
        <nav className="dm-flow-steps" aria-label={t("خطوات القرار")}>{["وزّع", "استند"].map((label, index) => <button type="button" key={label} className={decisionStage === index ? "is-current" : decisionStage > index ? "is-done" : ""} aria-current={decisionStage === index ? "step" : undefined} onClick={() => setDecisionStage(index)}><span>{index + 1}</span>{t(label)}</button>)}</nav>
        {decisionStage === 0 && <section className="dm-canvas" aria-label={t("خريطة قرار الموارد")}>
          <div className="dm-resource-line" aria-live="polite"><span><small>{t("المتاح في الخطة")}</small><strong>{data.activeConstraints.applicableCap.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></span><i/><span><small>{t("المخصص الآن")}</small><strong>{total.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></span><i/><span className={total > data.activeConstraints.applicableCap ? "is-over" : ""}><small>{t("المتبقي من السقف")}</small><strong>{(data.activeConstraints.applicableCap - total).toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></span></div>
          <div className="dm-cap-track" aria-hidden="true"><span style={{ width: `${Math.min(100, data.activeConstraints.applicableCap ? total / data.activeConstraints.applicableCap * 100 : 0)}%` }}/></div>
          <div className="dm-network">
            <svg className="dm-wires" viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden="true">{data.itemsToExamine.map((item, index) => { const x = ((index + .5) / Math.max(1, data.itemsToExamine.length)) * 1000; return <path key={item.key} d={`M500 118 C500 190 ${x} 174 ${x} 268`}/>; })}</svg>
            <div className="dm-hub"><span className="dm-hub-icon"><Compass/></span><small>{t("هدف المحاكاة")}</small><strong>{t(discovery.objectiveAr)}</strong><span>{t("حرّك الاختيارات، وراقب ما يبقى من الموارد")}</span></div>
            <div className="dm-nodes">{data.itemsToExamine.map((item, index) => {
              const selected = allocations[item.key]; const option = data.allocationOptions.find((entry) => entry.initiativeKey === item.key);
              const chosen = activeItemKey === item.key; const targetId = `variant-${item.key}`;
              return <button type="button" key={item.key} className={`dm-node${chosen ? " is-focused" : ""}`} aria-pressed={chosen} aria-invalid={violationsFor(targetId).length > 0 || undefined} aria-describedby={describeViolations(targetId)} onClick={() => setActiveItemKey(item.key)}>
                <span className={`dm-node-index dm-node-${index % 4}`}>{String(index + 1).padStart(2, "0")}</span><span className="dm-node-copy"><strong>{t(item.titleAr)}</strong><small>{t("اختيار حالي")}: {selected?.variantKey ?? "—"}</small></span><b>{(selected?.amount ?? 0).toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</b>{item.requestedAmount != null && <em>{t("مطلوب")}: {item.requestedAmount.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</em>}
              </button>;
            })}</div>
          </div>
          {(() => {
            const item = data.itemsToExamine.find((entry) => entry.key === activeItemKey);
            const option = data.allocationOptions.find((entry) => entry.initiativeKey === activeItemKey);
            const selected = allocations[activeItemKey]; const variants = [...(option?.variants ?? [])].sort((a, b) => a.amount - b.amount);
            const index = variants.findIndex((variant) => variant.variantKey === selected?.variantKey); const targetId = `variant-${activeItemKey}`;
            if (!item || !option) return null;
            return <div className="dm-tune" aria-label={t("تعديل الاختيار النشط")}>
              <div><small>{t("العقدة النشطة")}</small><strong>{t(item.titleAr)}</strong><span>{t("الحد الأدنى للتنفيذ:")} {option.threshold.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</span></div>
              <div className="dm-stepper"><button type="button" aria-label={t("خفض التخصيص")} disabled={index <= 0} onClick={() => moveVariant(activeItemKey, -1)}>−</button><span aria-live="polite">{(selected?.amount ?? 0).toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</span><button type="button" aria-label={t("رفع التخصيص")} disabled={index < 0 || index >= variants.length - 1} onClick={() => moveVariant(activeItemKey, 1)}>+</button></div>
              <div className="dm-variant-choices" role="group" aria-label={t("الخيارات المتاحة")} id={targetId}>{variants.map((variant) => <button type="button" key={variant.variantKey} aria-pressed={selected?.variantKey === variant.variantKey} onClick={() => updateVariant(activeItemKey, variant.variantKey)}>{variant.variantKey}<b>{variant.amount.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</b></button>)}</div>
              {violationsFor(targetId).length > 0 && <span className="field-error" id={`validation-${targetId}`}>{violationText(targetId)}</span>}
            </div>;
          })()}
        </section>}
        {decisionStage === 1 && <><section className="panel-inner dm-evidence"><div><small>{t("من دفتر الاستكشاف")}</small><h2>{t("معلومات يمكن أن تسند قرارك")}</h2></div>{facts?.facts.length ? <div className="dm-fact-chips">{facts.facts.map((fact) => <button type="button" key={fact.factId} className={evidenceUsed.includes(fact.factId) ? "is-linked" : ""} aria-pressed={evidenceUsed.includes(fact.factId)} onClick={() => { setEvidence((current) => current.includes(fact.factId) ? current.filter((id) => id !== fact.factId) : [...current, fact.factId]); invalidate(); }}><span>{evidenceUsed.includes(fact.factId) ? <Check/> : <FileSearch/>}</span>{displayTranslated(fact.textAr, "This fact is not available in English.")}</button>)}</div> : <p className="muted">{t("اكتشف معلومات من الشخصيات لتتمكن من استخدامها كدليل.")}</p>}{violationsFor("evidenceUsed").length > 0 && <span className="field-error" id="validation-evidenceUsed">{violationText("evidenceUsed")}</span>}</section>
        <section className="panel-inner dm-quick-reasons"><h2>{t("معيار القرار والمفاضلة")}</h2><div className="dm-budget-mini-map">{data.itemsToExamine.map((item) => <span key={item.key}><small>{t(item.titleAr)}</small><b>{(allocations[item.key]?.amount ?? 0).toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</b></span>)}</div><p>{t("اختر ما يصف تفكيرك؛ يمكنك تعديل اختيارك قبل التجربة.")}</p><small>{t("معيارك")}</small><div className="dm-reason-chips">{budgetCriterionChoices.map((choice) => <button type="button" key={choice} aria-pressed={criteriaAr === choice} onClick={() => { setCriteria(choice); invalidate(); }}>{t(choice)}</button>)}</div>{violationsFor("criteriaAr").length > 0 && <span className="field-error">{violationText("criteriaAr")}</span>}<small>{t("المفاضلة التي قبلتها")}</small><div className="dm-reason-chips">{budgetTradeoffChoices.map((choice) => <button type="button" key={choice.ar} aria-pressed={tradeoffsAr === choice.ar} onClick={() => { setTradeoffs(choice.ar); invalidate(); }}>{displayTranslated(choice.ar, choice.en)}</button>)}</div>{budgetTradeoffChoices.length === 0 && <p className="muted">{t("عدّل اختيارًا على الخريطة ليظهر أثر المفاضلة هنا.")}</p>}{violationsFor("tradeoffsAr").length > 0 && <span className="field-error">{violationText("tradeoffsAr")}</span>}</section>
        {data.currentVersionNumber > 0 && <label className="change-reason" htmlFor="change-reason">{t("سبب التعديل")}<select id="change-reason" value={changeReason} onChange={(e) => setChangeReason(e.target.value as DecisionVersion["changeReason"])}>
            <option value="event_adaptation">{t("التكيف مع حدث جديد")}</option><option value="review_revision">{t("تعديل بعد المراجعة")}</option>
          </select>
        </label>}</>}
        <div className="actions-row dm-stage-actions"><button type="button" className="secondary" onClick={onBack}><ArrowRight/>{t("العودة إلى الاستكشاف")}</button>{decisionStage === 1 && <button type="button" className="secondary" onClick={() => setDecisionStage(0)}>{t("السابق")}</button>}{decisionStage === 0 ? <button type="button" className="primary" onClick={() => setDecisionStage(1)}>{t("التالي")}<ArrowLeft/></button> : <button type="button" className="primary" disabled={!result?.isValid || saving} onClick={() => void savePlan()}>{saving ? t("جارٍ الإرسال...") : t("إرسال الخطة للمراجعة")}<ArrowLeft/></button>}</div>
      </form>
      
      {saveError && <p className="field-error" role="alert">{t(saveError)}</p>}
      {result && <section className={`validation-result ${result.isValid ? "is-valid" : "is-invalid"}`} aria-live="polite"><h2>{t("معاينة حسابية من محرك المحاكاة")}</h2><div className="dm-preview-metrics"><span>{t("إجمالي التخصيص")}<b>{result.calculatedState.totalAllocated.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</b></span><span>{t("المتبقي من الاحتياطي") }<b>{result.calculatedState.remainingReserve.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</b></span></div><p className="dm-preview-status">{result.isValid ? t("الخطة ضمن القيود المحددة") : t("تحتاج الخطة إلى تعديل")}</p>{result.violations.map((v, i) => <p key={`${v.ruleCode}-${i}`}><span>{t(v.field)}</span>{decisionViolationText(v)}</p>)}<small>{t("هذه مراجعة حسابية فقط. لا تُحفظ نسخة من الخطة في هذه المرحلة.")}</small></section>}
    </section>
    <aside className="side-stack"><section className="panel summary-panel"><h2><Wallet/>{t("ملخص الميزانية")}</h2>
      <div className="resource-row"><span>{t("الميزانية الكلية")}</span><strong>{data.activeConstraints.totalBudget.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></div>
      <div className="resource-row"><span>{t("الالتزامات")}</span><strong>{data.activeConstraints.committedAmount.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></div>
      <div className="resource-row"><span>{t("الحد المتاح للتوزيع")}</span><strong className="teal">{data.activeConstraints.applicableCap.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></div>
      <div className="resource-row"><span>{t("المجموع الحالي")}</span><strong id="budget-total" className={total > data.activeConstraints.applicableCap ? "danger" : "teal"} aria-invalid={violationsFor("budget-total").length > 0 || undefined} aria-describedby={describeViolations("budget-total")}>{total.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></div>
      {violationsFor("budget-total").length > 0 && <p className="field-error" id="validation-budget-total">{violationText("budget-total")}</p>}
      <div className="bar-meter"><span style={{ width: `${Math.min(100, data.activeConstraints.applicableCap ? total / data.activeConstraints.applicableCap * 100 : 0)}%` }}/></div>
      <p className="muted">{t("الاحتياطي الأدنى")} {data.activeConstraints.minReserve.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</p>
    </section>{data.currentVersionNumber > 0 && <section className="panel facts-panel decision-history"><button type="button" className="history-toggle" aria-expanded={historyOpen} onClick={() => setHistoryOpen((open) => !open)}><span><History/>{t("سجل التعديلات (")}{data.currentVersionNumber})</span><ChevronLeft/></button>{historyOpen && (versionsLoading ? <p className="muted">{t("جارٍ تحميل السجل...")}</p> : versionsError ? <p className="field-error" role="alert">{versionsError}</p> : versions.map((version) => <article key={version._id ?? version.versionNumber}><strong>{t("النسخة")} {version.versionNumber}</strong><span>{version.changeReason === "event_adaptation" ? t("تكيّف مع حدث") : t("تعديل بعد المراجعة")}</span><small>{t("الموزع")} {version.calculatedState.totalAllocated.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")} {t("· المتبقي")} {version.calculatedState.remainingReserve.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</small></article>))}</section>}<section className="panel facts-panel"><h2><BookOpen/>{t("المعلومات المكتشفة")}</h2>{facts?.facts.length ? facts.facts.map((f) => <p key={f.factId}>{t(f.textAr)}</p>) : <p className="muted">{t("لم تُسجّل معلومات بعد.")}</p>}</section></aside>
  </div>;
}

type SharedPayload = {
  groupSlots: { userOrg: string; otherOrg: string; club: string };
  agreements: { userOrg: boolean; otherOrg: boolean; club: boolean; facilities: boolean };
  supervisorConfirmed: boolean; projectorConfirmed: boolean; equipmentLocked: boolean;
  handoffResponsible: string; resetPlan: string; contingencyAr: string;
};
type UrgentPayload = {
  option: "annex" | "small" | "postpone"; safeHold: boolean; attendees: number;
  activityAdapted: boolean; materialsReady: boolean; budgetConfirmed: boolean; leaderApproval: boolean;
  participantConsent: boolean; effectAcknowledged: boolean; participantPlanAr: string; participantsNotified: boolean; fallbackAr: string;
};
const slotLabels: Record<string, string> = { A: "A · الثلاثاء 15:00–16:00", B: "B · الثلاثاء 16:15–17:15", C: "C · الخميس 15:00–16:00", D: "D · الخميس 16:15–17:15" };

function StructuredDecisionView({ id, identity, data, discovery, facts, loading, onBack, onSaved }: {
  id: string; identity: string; data: Decision; discovery: Discovery; facts?: FactJournal; loading: boolean; onBack: () => void; onSaved: () => void;
}) {
  const isShared = data.decisionType === "shared_space_schedule";
  const [shared, setShared] = useState<SharedPayload>({
    groupSlots: { userOrg: "A", otherOrg: "B", club: "C" },
    agreements: { userOrg: true, otherOrg: false, club: false, facilities: false },
    supervisorConfirmed: true, projectorConfirmed: false, equipmentLocked: true,
    handoffResponsible: t("ممثل المجموعة التي تستخدم القاعة"), resetPlan: t("إغلاق الخزانة وتوثيق حالة القاعة عند التسليم والإعادة."), contingencyAr: t("إبقاء الموعد مؤقتًا واختيار فترة أخرى بعد موافقة الطرف المتأثر."),
  });
  const [urgent, setUrgent] = useState<UrgentPayload>({
    option: "annex", safeHold: true, attendees: 18, activityAdapted: true, materialsReady: true,
    budgetConfirmed: false, leaderApproval: false, participantConsent: false, effectAcknowledged: false, participantPlanAr: "",
    participantsNotified: false, fallbackAr: t("إذا تعذر تجهيز القاعة الملحقة، أوقف البدء وأتواصل مع المشاركين قبل نقلهم إلى خيار آخر."),
  });
  const [criteriaAr, setCriteria] = useState("");
  const [tradeoffsAr, setTradeoffs] = useState("");
  const [decisionStage, setDecisionStage] = useState(0);
  const [evidenceUsed, setEvidence] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const prior = data.latestDecision;
    if (!prior) return;
    setCriteria(prior.justification.criteriaAr); setTradeoffs(prior.justification.tradeoffsAr); setEvidence(prior.justification.evidenceUsed);
    if (data.decisionType === "shared_space_schedule") setShared((current) => ({ ...current, ...(prior.payload as Partial<SharedPayload>) }));
    else setUrgent((current) => ({ ...current, ...(prior.payload as Partial<UrgentPayload>) }));
  }, [data]);

  function update<T extends object>(setter: Dispatch<SetStateAction<T>>, field: keyof T, value: unknown) {
    setter((current) => ({ ...current, [field]: value }));
  }
  function updateShared(field: keyof SharedPayload, value: unknown) { update(setShared, field, value); }
  function updateUrgent(field: keyof UrgentPayload, value: unknown) { update(setUrgent, field, value); }
  function toggleEvidence(factId: string) {
    setEvidence((current) => current.includes(factId) ? current.filter((item) => item !== factId) : [...current, factId]);
  }
  const payload = isShared ? shared : urgent;
  const criterionChoices = isShared
    ? ["اعتمدت جدولًا بلا تداخل وموافقة المجموعات المتأثرة.", "حافظت على معدات النادي وحددت مسؤولية التسليم."]
    : ["أوقفت التوجه إلى القاعة المغلقة أولًا.", "اخترت بناءً على السعة واحتياجات الوصول.", "قارنت أثر كل مسار على هدف الورشة."];
  const sharedScheduleUnique = new Set(Object.values(shared.groupSlots)).size === 3;
  const sharedTradeoff = !sharedScheduleUnique ? "" : shared.groupSlots.userOrg !== "A"
    ? `غيّرت موعد منظمتنا من A إلى ${shared.groupSlots.userOrg}.`
    : `أبقيت منظمتنا في A ووزعت بقية المجموعات على ${shared.groupSlots.otherOrg} و${shared.groupSlots.club}.`;
  const tradeoffChoice = isShared ? sharedTradeoff : urgent.option === "annex"
    ? "أنفق 120 من رصيد الطوارئ البالغ 180 على المواد، فيبقى 60."
    : urgent.option === "small"
      ? "سعة القاعة الصغيرة 16 مقابل 18 حضورًا مؤكدًا؛ أحتاج موافقة المتأثرين وخطة لهم."
      : "الموعد البديل يناسب 14 من أصل 18 مشاركًا مؤكدًا.";
  const tradeoffChoiceEnglish = isShared
    ? !sharedScheduleUnique ? "" : shared.groupSlots.userOrg !== "A"
      ? `I moved our organization's time from A to ${shared.groupSlots.userOrg}.`
      : `I kept our organization in A and assigned the other groups to ${shared.groupSlots.otherOrg} and ${shared.groupSlots.club}.`
    : urgent.option === "annex"
      ? "I used 120 of the 180-unit emergency fund for materials, leaving 60."
      : urgent.option === "small"
        ? "The small room holds 16, compared with 18 confirmed attendees; I need the affected participants' agreement and a plan for them."
        : "The alternative time works for 14 of the 18 confirmed attendees.";

  async function save() {
    if (saving) return;
    setSaving(true); setSaveError("");
    try {
      await saveDecisionVersion(id, identity, {
        decisionType: data.decisionType, payload: payload as unknown as Record<string, unknown>,
        justification: { criteriaAr, evidenceUsed, tradeoffsAr },
        changeReason: data.currentVersionNumber ? "review_revision" : "initial",
      });
      onSaved();
    } catch (e) { setSaveError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر إرسال القرار للمراجعة.")); }
    finally { setSaving(false); }
  }

  if (loading) return <div className="empty-state"><span className="spinner"/> {t("جارٍ تحميل نموذج القرار...")}</div>;
  return <div className="workspace-grid decision-grid decision-studio is-structured">
    <header className="ds-thinking-banner"><span className="ds-mark"><Lightbulb/></span><div><span className="ds-kicker">{t("استوديو القرار")}</span><strong>{displayTranslated("اختر، افحص الأثر، ثم أرسل للمراجعة.", "Choose, review the impact, then send for review.")}</strong></div><span className="ds-stage">02 <i/> {t("بناء القرار")}</span></header>
    <section className="panel decision-main">
      <div className="panel-top"><span className="eyebrow"><ShieldCheck/> {t("اتخذ قرارك")}</span><span className="status-chip">{t("المرحلة ٢")}</span></div>
      <h1>{t(discovery.objectiveAr)}</h1>
      <p className="lead">{displayTranslated("اختر المسار المستوفي للقيود، ثم اختبره.", "Choose an option that meets the constraints, then test it.")}</p>
      <form onSubmit={(event) => { event.preventDefault(); void save(); }}>
        <nav className="dm-flow-steps" aria-label={t("خطوات القرار")}>{["اختر", "تأكد", "علّل"].map((label, index) => <button type="button" key={label} className={decisionStage === index ? "is-current" : decisionStage > index ? "is-done" : ""} aria-current={decisionStage === index ? "step" : undefined} onClick={() => setDecisionStage(index)}><span>{index + 1}</span>{t(label)}</button>)}</nav>
        <section className="panel-inner"><h2>{isShared ? t("جدول استخدام القاعة") : t("مسار الاستجابة")}</h2>
          {isShared ? <>
            {decisionStage === 0 && <div className="dm-schedule-map" aria-label={t("خريطة المواعيد")}><div className="dm-time-legend">{Object.entries(slotLabels).map(([slotKey, slotLabel]) => <span key={slotKey}><b>{slotKey}</b><small>{t(slotLabel).split("·")[1]?.trim()}</small></span>)}</div>{([ ["userOrg", t("منظمتك")], ["otherOrg", t("المنظمة الأخرى")], ["club", t("النادي")] ] as const).map(([key, label]) => <section className="dm-schedule-branch" key={key}><strong>{label}</strong><div className="dm-slot-options" role="group" aria-label={`${t("موعد")}: ${label}`}>{Object.entries(slotLabels).map(([slotKey, slotLabel]) => <button type="button" key={slotKey} title={t(slotLabel)} aria-label={`${label}: ${t(slotLabel)}`} aria-pressed={shared.groupSlots[key] === slotKey} onClick={() => { setShared((current) => ({ ...current, groupSlots: { ...current.groupSlots, [key]: slotKey } })); setTradeoffs(""); }}>{slotKey}</button>)}</div></section>)}</div>}
            {decisionStage === 1 && <>
            <div className="check-list">
              {([ ["userOrg", t("وافقت منظمتك على هذا الموعد")], ["otherOrg", t("أكد ممثل المنظمة الأخرى موافقته")], ["club", t("وافق مسؤول النادي على الموعد وحماية المعدات")], ["facilities", t("وافق مسؤول المرافق على تسجيل الجدول")] ] as const).map(([key, label]) => <label key={key}><input type="checkbox" checked={shared.agreements[key]} onChange={(event) => { setShared((current) => ({ ...current, agreements: { ...current.agreements, [key]: event.target.checked } })); }}/><span>{label}</span></label>)}
              <label><input type="checkbox" checked={shared.supervisorConfirmed} onChange={(event) => updateShared("supervisorConfirmed", event.target.checked)}/><span>{t("المشرف المعتمد متاح إذا تجاوز الحضور 15 شخصًا")}</span></label>
              {(shared.groupSlots.userOrg === "B" || shared.groupSlots.userOrg === "D") && <label><input type="checkbox" checked={shared.projectorConfirmed} onChange={(event) => updateShared("projectorConfirmed", event.target.checked)}/><span>{t("تحققت من توفر جهاز العرض في الموعد المختار")}</span></label>}
              <label><input type="checkbox" checked={shared.equipmentLocked} onChange={(event) => updateShared("equipmentLocked", event.target.checked)}/><span>{t("تبقى معدات النادي في مكانها والخزانة مقفلة")}</span></label>
            </div>
            <div className="dm-quick-group"><small>{t("مسؤول استلام القاعة وإعادتها")}</small><div className="dm-reason-chips">{["ممثل منظمتك", "ممثل المنظمة الأخرى", "مسؤول النادي", "مسؤول المرافق"].map((role) => <button type="button" key={role} aria-pressed={shared.handoffResponsible === t(role)} onClick={() => updateShared("handoffResponsible", t(role))}>{t(role)}</button>)}</div></div>
            <div className="dm-quick-group"><small>{t("ترتيبات التسليم وإعادة المكان")}</small><div className="dm-reason-chips">{["أغلق الخزانة ووثّق حالة القاعة عند التسليم والإعادة.", "سلّم القاعة لمسؤول المرافق وسجّل حالتها قبل المغادرة."].map((plan) => <button type="button" key={plan} aria-pressed={shared.resetPlan === plan} onClick={() => updateShared("resetPlan", plan)}>{t(plan)}</button>)}</div></div>
            <div className="dm-quick-group"><small>{t("الخطة البديلة عند تعذر الموعد")}</small><div className="dm-reason-chips">{["أبقي الموعد مؤقتًا وأختار فترة أخرى بعد موافقة الطرف المتأثر.", "أؤجل تثبيت الجدول حتى أجد فترة متاحة توافق عليها المجموعات."].map((plan) => <button type="button" key={plan} aria-pressed={shared.contingencyAr === plan} onClick={() => updateShared("contingencyAr", plan)}>{t(plan)}</button>)}</div></div>
            </>}
          </> : <>
            {decisionStage === 0 && <div className="dm-choice-map" role="group" aria-label={t("اختر بديلًا")}>{([ ["annex", t("القاعة الملحقة · سعة 24 · بلا جهاز إسقاط")], ["small", t("القاعة الصغيرة · سعة 16 · جهاز إسقاط متاح")], ["postpone", t("التأجيل · 14 من 18 يستطيعون الحضور")] ] as const).map(([value, label]) => <button type="button" key={value} aria-pressed={urgent.option === value} onClick={() => { setUrgent((current) => ({ ...current, option: value, attendees: value === "postpone" ? 14 : value === "small" ? 16 : 18, participantPlanAr: "" })); setTradeoffs(""); }}>{label}</button>)}</div>}
            {decisionStage === 1 && <>
            <div className="check-list">
              <label><input type="checkbox" checked={urgent.safeHold} onChange={(event) => updateUrgent("safeHold", event.target.checked)}/><span>{t("أوقفت التوجه إلى القاعة الرئيسية وأبلغت الفريق")}</span></label>
              {urgent.option === "annex" && <>
                <label><input type="checkbox" checked={urgent.activityAdapted} onChange={(event) => updateUrgent("activityAdapted", event.target.checked)}/><span>{t("عدّلت العرض إلى بطاقات موقف ولوحة ورقية للحفاظ على هدف الورشة")}</span></label>
                <label><input type="checkbox" checked={urgent.materialsReady} onChange={(event) => updateUrgent("materialsReady", event.target.checked)}/><span>{t("أكد منسق الفعالية تجهيز المواد خلال 15 دقيقة")}</span></label>
                <label><input type="checkbox" checked={urgent.budgetConfirmed} onChange={(event) => updateUrgent("budgetConfirmed", event.target.checked)}/><span>{t("أكد مسؤول الميزانية توفر 120 وحدة من رصيد الطوارئ")}</span></label>
              </>}
              {urgent.option === "small" && <>
                <label><input type="checkbox" checked={urgent.participantConsent} onChange={(event) => updateUrgent("participantConsent", event.target.checked)}/><span>{t("تواصلت مع المشاركين المتأثرين وحصلت على موافقتهم على خطة الحضور والوصول")}</span></label>
                <label><input type="checkbox" checked={urgent.effectAcknowledged} onChange={(event) => updateUrgent("effectAcknowledged", event.target.checked)}/><span>{t("أوضحت أثر خفض العدد عن 18 مشاركًا مؤكدًا")}</span></label>
                <div className="dm-quick-group"><small>{t("خطة المشاركين المتأثرين")}</small><div className="dm-reason-chips"><button type="button" aria-pressed={urgent.participantPlanAr === "لن أعتمد القاعة قبل التواصل مع المشاركَين المتأثرين وتسجيل موافقتهما على خطة الحضور."} onClick={() => updateUrgent("participantPlanAr", "لن أعتمد القاعة قبل التواصل مع المشاركَين المتأثرين وتسجيل موافقتهما على خطة الحضور.")}>{t("لن أعتمد القاعة قبل التواصل مع المشاركَين المتأثرين وتسجيل موافقتهما على خطة الحضور.")}</button></div></div>
              </>}
              {urgent.option === "postpone" && <>
                <label><input type="checkbox" checked={urgent.effectAcknowledged} onChange={(event) => updateUrgent("effectAcknowledged", event.target.checked)}/><span>{t("أوضحت أثر غياب الأربعة الذين لا يستطيعون الحضور")}</span></label>
                <div className="dm-quick-group"><small>{t("خطة المشاركين المتأثرين")}</small><div className="dm-reason-chips"><button type="button" aria-pressed={urgent.participantPlanAr === "أتواصل مع الأربعة المتأثرين وأتأكد من استلامهم تفاصيل الموعد البديل قبل تثبيته."} onClick={() => updateUrgent("participantPlanAr", "أتواصل مع الأربعة المتأثرين وأتأكد من استلامهم تفاصيل الموعد البديل قبل تثبيته.")}>{t("أتواصل مع الأربعة المتأثرين وأتأكد من استلامهم تفاصيل الموعد البديل قبل تثبيته.")}</button></div></div>
              </>}
              <label><input type="checkbox" checked={urgent.leaderApproval} onChange={(event) => updateUrgent("leaderApproval", event.target.checked)}/><span>{t("اعتمدت رئيسة المنظمة تغيير المكان أو البرنامج أو التأجيل")}</span></label>
              <label><input type="checkbox" checked={urgent.participantsNotified} onChange={(event) => updateUrgent("participantsNotified", event.target.checked)}/><span>{t("أرسلت للمشاركين إشعارًا واضحًا بالمكان أو الموعد والبرنامج")}</span></label>
            </div>
            <div className="dm-quick-group"><small>{t("ما خطتك إذا تعذر تنفيذ هذا الاختيار؟")}</small><div className="dm-reason-chips">{["إذا تعذر تنفيذ الاختيار، أوقف البدء وأبلغ المشاركين قبل نقلهم إلى خيار آخر.", "إذا تعذر التنفيذ، أوقف النشاط وأعيد التواصل مع الأطراف قبل تأكيد بديل."].map((plan) => <button type="button" key={plan} aria-pressed={urgent.fallbackAr === plan} onClick={() => updateUrgent("fallbackAr", plan)}>{t(plan)}</button>)}</div></div>
            </>}
          </>}
        </section>
        {decisionStage === 2 && <><section className="panel-inner dm-evidence"><div><small>{t("من دفتر الاستكشاف")}</small><h2>{t("معلومات يمكن أن تسند قرارك")}</h2></div>
          {facts?.facts.length ? <div className="dm-fact-chips">{facts.facts.map((fact) => <button type="button" key={fact.factId} className={evidenceUsed.includes(fact.factId) ? "is-linked" : ""} aria-pressed={evidenceUsed.includes(fact.factId)} onClick={() => toggleEvidence(fact.factId)}><span>{evidenceUsed.includes(fact.factId) ? <Check/> : <FileSearch/>}</span><strong>{t(fact.sourceNameAr)}</strong>{displayTranslated(fact.textAr, "This fact is not available in English.")}</button>)}</div> : <p className="muted">{t("ارجع إلى الاستكشاف لجمع المعلومات من الشخصيات.")}</p>}
        </section>
        <section className="panel-inner dm-quick-reasons"><h2>{t("معيار القرار والمفاضلة")}</h2><p>{t("اختر ما يصف تفكيرك؛ يمكنك تعديل اختيارك قبل التجربة.")}</p><small>{t("معيارك")}</small><div className="dm-reason-chips">{criterionChoices.map((choice) => <button type="button" key={choice} aria-pressed={criteriaAr === choice} onClick={() => { setCriteria(choice); }}>{t(choice)}</button>)}</div><small>{t("المفاضلة التي قبلتها")}</small><div className="dm-reason-chips">{tradeoffChoice ? <button type="button" aria-pressed={tradeoffsAr === tradeoffChoice} onClick={() => { setTradeoffs(tradeoffChoice); }}>{displayTranslated(tradeoffChoice, tradeoffChoiceEnglish)}</button> : <span className="muted">{t("اختر فترات مختلفة قبل تحديد المفاضلة.")}</span>}</div></section></>}
        <div className="actions-row dm-stage-actions"><button type="button" className="secondary" onClick={onBack}><ArrowRight/>{t("العودة إلى الاستكشاف")}</button>{decisionStage > 0 && <button type="button" className="secondary" onClick={() => setDecisionStage((stage) => stage - 1)}>{t("السابق")}</button>}{decisionStage < 2 ? <button type="button" className="primary" onClick={() => setDecisionStage((stage) => stage + 1)}>{t("التالي")}<ArrowLeft/></button> : <button type="button" className="primary" onClick={() => void save()} disabled={saving}>{saving ? t("جارٍ الإرسال...") : t("إرسال للمراجعة")}<ArrowLeft/></button>}</div>
      </form>
      {saveError && <p className="field-error" role="alert">{t(saveError)}</p>}
    </section>
    <aside className="side-stack">
      <section className="panel summary-panel decision-context"><h2><ShieldCheck/>{displayTranslated("حدود القرار", "Decision context")}</h2>{data.resources.map((resource) => <div className="resource-row" key={resource.key}><span>{t(resource.labelAr)}</span><strong>{resource.value.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")} {t(resource.unitAr)}</strong></div>)}{data.visibleConstraints.length > 0 && <div className="constraint-list">{data.visibleConstraints.map((constraint) => <p key={constraint.key}><Check/>{t(constraint.labelAr)}</p>)}</div>}</section>
    </aside>
  </div>;
}

function reviewStatusLabel(status: string) {
  return ({ pending: t("بانتظار المراجعة"), accepted: t("قُبلت"), clarification_requested: t("طلب توضيح"), modification_requested: t("طلب تعديل") } as Record<string, string>)[status] ?? t("قيد المراجعة");
}

function displayTranslated(value: string, englishFallback: string) {
  const translated = t(value);
  return currentLanguage() === "en" && /[\u0600-\u06ff]/u.test(translated) ? englishFallback : translated;
}

function decisionViolationText(violation: Validation["violations"][number]) {
  if (currentLanguage() !== "en") return t(violation.messageAr);
  const messages: Record<string, string> = {
    CRITERIA_REQUIRED: "Choose a decision criterion that explains your choice.",
    TRADEOFFS_REQUIRED: "Select the trade-off or expected impact for this schedule in the final step.",
    UNKNOWN_EVIDENCE: "Remove evidence that you did not discover in this session.",
    DUPLICATE_EVIDENCE: "Select each discovered fact only once.",
    EVIDENCE_REQUIRED: "Select at least two discovered facts as evidence.",
    SLOT_COLLISION: "Assign a different time slot to each group; bookings cannot overlap.",
    PARTY_CONSENT: "Record agreement from your organization, the other organization, the club, and the facilities coordinator.",
    EQUIPMENT_UNPROTECTED: "Confirm that the club equipment stays in place and the cabinet remains locked.",
    HANDOFF_UNDEFINED: "Choose who receives and returns the room, and how its condition is recorded.",
    CONTINGENCY_REQUIRED: "Choose a backup plan in case the agreed time becomes unavailable.",
    PROJECTOR_UNCONFIRMED: "Confirm that the projector works in the selected alternative slot.",
    SUPERVISOR_REQUIRED: "Confirm that the approved supervisor will be present.",
    SAFETY_HOLD_REQUIRED: "Stop participants from going to the closed room and notify the team.",
    PARTICIPANTS_NOT_NOTIFIED: "Confirm that participants will receive a clear notice about the new room or time.",
    FALLBACK_REQUIRED: "Choose a backup action in case the selected response cannot be carried out.",
    ATTENDANCE_MISMATCH: "Set attendance to the confirmed number for the selected room.",
    CAPACITY_EXCEEDED: "The selected room cannot accommodate the current attendance count.",
    MATERIALS_NOT_READY: "Confirm the replacement materials will be ready before the activity starts.",
    SPENDING_NOT_APPROVED: "Confirm approval from both the budget owner and the organization lead for the emergency spending.",
    ATTENDANCE_NOT_AGREED: "Contact affected participants and record their agreement before reducing attendance.",
    ATTENDANCE_IMPACT_OMITTED: "Acknowledge the impact on participants who cannot fit in the selected room.",
    PARTICIPANT_PLAN_REQUIRED: "Choose a communication plan for participants affected by the room capacity.",
    LEADER_APPROVAL_REQUIRED: "Record the organization lead’s approval for this change.",
    POSTPONEMENT_ATTENDANCE: "Set attendance to the number confirmed for the alternative date.",
    PARTICIPANT_IMPACT_OMITTED: "Acknowledge the impact on the four participants who cannot attend the alternative date.",
  };
  const facts: Record<string, string> = {
    other_org_tuesday_b: "Tuesday slot B is possible for the other organization only with its team’s agreement.",
    club_equipment_access: "The club’s equipment and locked-cabinet access rules.",
    facility_registration: "The facilities coordinator must register the schedule after affected parties agree.",
    facility_projector_other: "Confirm projector availability in the selected alternative slot.",
    other_org_thursday_limit: "The other organization’s Thursday attendance limitation.",
    club_shared_room: "The club’s room-sharing and equipment-safety conditions.",
    facility_rules: "The facilities coordinator’s capacity, supervision, handoff, and equipment rules.",
    main_room_closed: "The main room is closed and must not be used.",
    approval_authority: "Who is authorized to approve the emergency change.",
    confirmed_attendance: "The confirmed attendance count and access needs.",
    annex_room: "The annex room’s capacity and equipment limitations.",
    workshop_goal: "The workshop goal that the adapted activity must preserve.",
    adaptation_cost_time: "The time and preparation required to adapt the activity.",
    emergency_budget: "The available emergency budget.",
    access_needs: "Participants’ access requirements.",
    small_room: "The small room’s capacity and projector availability.",
    postponement_attendance: "How many confirmed participants can attend the alternative time.",
  };
  if (messages[violation.ruleCode]) return messages[violation.ruleCode];
  if (violation.ruleCode === "INFORMATION_REQUIRED" || violation.ruleCode === "DECISION_EVIDENCE_REQUIRED") {
    const factId = /[«\"]([^»\"]+)[»\"]/.exec(violation.messageAr)?.[1];
    const fact = factId ? facts[factId] ?? factId.replaceAll("_", " ") : "the required scenario information";
    return violation.ruleCode === "INFORMATION_REQUIRED"
      ? `Discover this fact from the relevant character first: ${fact}`
      : `Select this discovered fact as evidence for your decision: ${fact}`;
  }
  const original = t(violation.messageAr);
  return /[\u0600-\u06ff]/u.test(original) ? `${violation.ruleCode}: ${violation.messageAr}` : original;
}
function reviewCommentText(status: string, messageAr: string, fieldLabelAr?: string, reasonAr?: string) {
  if (currentLanguage() !== "en") return t(messageAr);
  const translated = displayTranslated(messageAr, "");
  if (translated) return translated;
  if (status === "accepted") {
    const criterion = /أؤيد الخطة لأنها تستوفي معيارًا مهمًا لي: «(.+)»\./u.exec(messageAr)?.[1];
    const translatedCriterion = criterion ? displayTranslated(criterion, "") : "";
    return translatedCriterion ? `I support this plan because it meets this criterion: “${translatedCriterion}.”` : "I support this plan because it meets an important criterion for my role.";
  }
  if (fieldLabelAr && reasonAr) {
    const field = displayTranslated(fieldLabelAr, "");
    const reason = displayTranslated(reasonAr, "");
    if (field && reason) return `I object to “${field}” because ${reason}`;
  }
  return "This member requests a change. See the field, reason, and action below.";
}

function hashVoiceKey(value: string) { let hash = 0; for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) | 0; return Math.abs(hash); }

function ReviewView({ id, identity, data, decision, facts, loading, error, onRefresh, onNext, onRevise, preview = false }: {
  id: string; identity: string; data?: Review; decision?: Decision; facts?: FactJournal;
  loading: boolean; error: string; onRefresh: () => void; onNext?: () => void; onRevise?: () => void; preview?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [speakingId, setSpeakingId] = useState("");
  const [mutedSpeakerKeys, setMutedSpeakerKeys] = useState<Set<string>>(() => new Set());
  const [speechProgress, setSpeechProgress] = useState<{ key: string; charIndex: number } | null>(null);
  const [reviewTurnIndex, setReviewTurnIndex] = useState(0);
  const speechSequence = useRef(0);
  const lastAutoSpeechKey = useRef("");
  const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  useEffect(() => () => {
    speechSequence.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);
  function startReviewSpeech(key: string, characterKey: string, text: string) {
    if (!speechSupported) { setActionError(reviewText("هذا المتصفح لا يدعم قراءة المداخلة صوتيًا.", "This browser does not support spoken reviews.")); return; }
    const token = ++speechSequence.current;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const language = currentLanguage();
    const languagePrefix = language === "en" ? "en" : "ar";
    const fallbackLocale = language === "en" ? "en-US" : "ar-SA";
    const profiles: Record<string, { gender: "female" | "male"; pitch: number; rate: number }> = {
      president: { gender: "female", pitch: 1.12, rate: .92 }, treasurer: { gender: "male", pitch: .86, rate: .90 },
      event_lead: { gender: "female", pitch: 1.18, rate: 1.02 }, training_lead: { gender: "male", pitch: .94, rate: .98 },
      training_coordinator: { gender: "male", pitch: 1.00, rate: .91 },
      volunteer_lead: { gender: "female", pitch: 1.05, rate: .95 }, membership_lead: { gender: "female", pitch: 1.22, rate: .98 },
      member_rep: { gender: "male", pitch: .91, rate: 1.04 },
    };
    const profile = profiles[characterKey] ?? { gender: "male" as const, pitch: .98, rate: .96 };
    const voices = window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(languagePrefix));
    const genderHint = profile.gender === "female" ? /\bfemale\b|\bwoman\b|zira|samantha|aria|jenny/i : /\bmale\b|\bman\b|david|guy|mark/i;
    const genderVoices = voices.filter((voice) => genderHint.test(voice.name));
    const matchingVoice = genderVoices.length ? genderVoices[hashVoiceKey(characterKey) % genderVoices.length] : undefined;
    utterance.lang = matchingVoice?.lang ?? fallbackLocale;
    if (matchingVoice) utterance.voice = matchingVoice;
    utterance.rate = profile.rate;
    utterance.pitch = profile.pitch;
    utterance.onboundary = (event) => { if (speechSequence.current === token) setSpeechProgress({ key, charIndex: event.charIndex }); };
    utterance.onend = () => { if (speechSequence.current === token) { setSpeakingId(""); setSpeechProgress(null); } };
    utterance.onerror = (event) => {
      if (speechSequence.current !== token) return;
      setSpeakingId("");
      setSpeechProgress(null);
      if (event.error !== "canceled" && event.error !== "interrupted") setActionError(reviewText("تعذر تشغيل الصوت على هذا الجهاز.", "Audio could not be played on this device."));
    };
    setSpeakingId(key);
    setSpeechProgress({ key, charIndex: 0 });
    window.speechSynthesis.speak(utterance);
  }
  function stopReviewSpeech() {
    speechSequence.current += 1;
    if (speechSupported) window.speechSynthesis.cancel();
    setSpeakingId("");
    setSpeechProgress(null);
  }
  function toggleSpeakerAudio(characterKey: string) {
    const currentCharacterKey = data?.activeInteraction?.characterKey ?? data?.participantsSummary[Math.min(reviewTurnIndex, Math.max((data?.participantsSummary.length ?? 0) - 1, 0))]?.characterKey;
    if (currentCharacterKey === characterKey) lastAutoSpeechKey.current = "";
    setMutedSpeakerKeys((current) => {
      const next = new Set(current);
      if (next.has(characterKey)) next.delete(characterKey); else next.add(characterKey);
      return next;
    });
  }
  const currentSpeech = data?.activeInteraction
    ? { key: data.activeInteraction._id, characterKey: data.activeInteraction.characterKey, text: reviewCommentText(data.activeInteraction.status, data.activeInteraction.messageAr) }
    : (() => {
        const parties = data?.participantsSummary ?? [];
        const speaker = parties[Math.min(reviewTurnIndex, Math.max(parties.length - 1, 0))];
        return speaker ? { key: speaker.interactionId, characterKey: speaker.characterKey, text: reviewCommentText(speaker.status, speaker.messageAr ?? speaker.summaryAr ?? "", speaker.fieldLabelAr, speaker.reasonAr) } : null;
      })();
  useEffect(() => {
    if (!currentSpeech?.key || !currentSpeech.text.trim()) return;
    const currentTurnKey = `${currentSpeech.key}:${currentSpeech.text}`;
    if (mutedSpeakerKeys.has(currentSpeech.characterKey)) {
      if (speakingId === currentSpeech.key) stopReviewSpeech();
      return;
    }
    if (lastAutoSpeechKey.current !== currentTurnKey) {
      lastAutoSpeechKey.current = currentTurnKey;
      startReviewSpeech(currentSpeech.key, currentSpeech.characterKey, currentSpeech.text);
    }
  }, [currentSpeech?.key, currentSpeech?.characterKey, currentSpeech?.text, mutedSpeakerKeys, speakingId]);
  function renderLiveSpeechText(text: string, key: string) {
    if (speakingId !== key || speechProgress?.key !== key) return text;
    const start = Math.max(0, Math.min(text.length, text.lastIndexOf(" ", speechProgress.charIndex - 1) + 1));
    let end = text.indexOf(" ", Math.max(start, speechProgress.charIndex));
    if (end < 0) end = text.length;
    if (end <= start) end = Math.min(text.length, start + 1);
    return <>{text.slice(0, start)}<mark className="review-live-word">{text.slice(start, end)}</mark>{text.slice(end)}</>;
  }
  function renderVoiceStatus(key: string) {
    return speakingId === key ? <div className="review-live-audio"><span className="review-waveform" role="img" aria-label={reviewText("مؤشر بصري زخرفي أثناء القراءة الصوتية، وليس قياسًا لشدة الصوت", "Decorative visual indicator while speech is playing; it does not measure loudness")}>{Array.from({ length: 18 }, (_, index) => <i key={index} style={{ "--wave-index": index } as React.CSSProperties}/>)}</span><small>{reviewText("يُقرأ النص الآن", "Reading aloud")}</small></div> : null;
  }
  if (loading && !data) return <div className="empty-state"><span className="spinner"/> {t("جارٍ تحميل اجتماع المراجعة...")}</div>;
  if (!data) return <div className="empty-state" role="alert"><MessagesSquare/><h1>{t("تعذر تحميل مراجعة الخطة")}</h1><p>{t(error || "أعد المحاولة بعد التحقق من اتصال الجلسة.")}</p><button className="secondary" onClick={onRefresh}>{t("إعادة المحاولة")}<ArrowLeft/></button></div>;

  const active = data.activeInteraction;
  const progress = data.meetingProgress;
  const summaryTurnIndex = Math.min(reviewTurnIndex, Math.max(0, data.participantsSummary.length - 1));
  const summarySpeaker = data.participantsSummary[summaryTurnIndex];
  const summaryMessage = summarySpeaker?.messageAr ?? summarySpeaker?.summaryAr ?? "";
  const summarySessionComplete = !active && data.participantsSummary.length > 0 && data.participantsSummary.every((participant) => participant.status !== "pending");
  const completedCount = active ? progress.acceptedCount : data.participantsSummary.filter((participant) => participant.status !== "pending").length;
  const current = active
    ? Math.min(progress.totalParticipants, progress.acceptedCount + 1)
    : summarySessionComplete ? progress.totalParticipants : Math.min(progress.totalParticipants, summaryTurnIndex + 1);
  const allocations = decision?.latestDecision?.payload.allocations ?? [];
  const available = decision ? Math.max(0, decision.activeConstraints.applicableCap) : undefined;
  const unresolvedMembers = data.participantsSummary.filter((participant) => participant.status !== "accepted");
  const blockingReasons = [...(data.blockingReasons ?? []), ...unresolvedMembers.map((participant) => `${t(participant.nameAr)} — ${reviewStatusLabel(participant.status)}`)];
  const unresolved = !!active && active.status !== "accepted";
  const reviewText = (ar: string, en: string) => currentLanguage() === "en" ? en : ar;
  const councilQueue = [...data.participantsSummary];
  if (active) {
    const previousSeat = councilQueue.findIndex((party) => party.characterKey === active.characterKey);
    if (previousSeat >= 0) councilQueue.splice(previousSeat, 1);
    const activeSeat = { interactionId: active._id, characterKey: active.characterKey, nameAr: active.nameAr, roleAr: active.roleAr, status: active.status, reactivatedOnCurrentVersion: false, messageAr: active.messageAr, summaryAr: active.messageAr };
    councilQueue.splice(Math.min(Math.max(current - 1, 0), councilQueue.length), 0, activeSeat);
  }
  const planRows: Array<{ label: string; value: string; key?: string }> = !decision?.latestDecision ? [] : decision.decisionType === "budget_allocation"
    ? [...allocations.map((item) => ({ label: t(decision.itemsToExamine.find((entry) => entry.key === item.initiativeKey)?.titleAr ?? item.initiativeKey), value: item.amount.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG"), key: item.initiativeKey })), ...(allocations.length ? [{ label: reviewText("إجمالي التوزيع", "Total allocation"), value: allocations.reduce((sum, item) => sum + item.amount, 0).toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG"), key: "total_allocation" }] : [])]
    : structuredDecisionRows({ versionNumber: decision.currentVersionNumber, decisionType: decision.decisionType, payload: decision.latestDecision.payload, justification: decision.latestDecision.justification });


  async function acceptObjection(interactionId: string) {
    if (busy || preview) return;
    setBusy(true); setActionError("");
    try { await acceptReviewConstraint(id, identity, interactionId); onRefresh(); }
    catch (e) { setActionError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر تسجيل الاعتراض كقيد.")); }
    finally { setBusy(false); }
  }
  async function createObjectionProposal(interactionId: string) {
    if (busy || preview) return;
    setBusy(true); setActionError("");
    try {
      await prepareReviewProposal(id, identity, interactionId);
      await applyReviewProposal(id, identity, interactionId);
      setReviewTurnIndex(0);
      onRefresh();
    }
    catch (e) { setActionError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر إعداد تعديل مقترح.")); }
    finally { setBusy(false); }
  }
  async function confirmObjectionProposal(interactionId: string) {
    if (busy || preview) return;
    setBusy(true); setActionError("");
    try { await applyReviewProposal(id, identity, interactionId); setReviewTurnIndex(0); onRefresh(); }
    catch (e) { setActionError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر تطبيق التعديل بعد التحقق منه.")); }
    finally { setBusy(false); }
  }
  const seatStatusLabel = (status: string) => currentLanguage() === "en"
    ? ({ accepted: "Agrees", modification_requested: "Objects", clarification_requested: "Needs clarification", pending: "Waiting" } as Record<string, string>)[status] ?? "In review"
    : ({ accepted: "موافق", modification_requested: "معترض", clarification_requested: "يطلب توضيحًا", pending: "بانتظار الدور" } as Record<string, string>)[status] ?? "قيد المراجعة";
  const activeMessageForSpeech = active ? reviewCommentText(active.status, active.messageAr) : "";
  const summaryMessageForSpeech = summarySpeaker ? reviewCommentText(summarySpeaker.status, summaryMessage, summarySpeaker.fieldLabelAr, summarySpeaker.reasonAr) : "";
  const speakerKey = active?.characterKey ?? summarySpeaker?.characterKey ?? "council";
  const speakerName = active?.nameAr ?? summarySpeaker?.nameAr ?? reviewText("مجلس المراجعة", "Review council");
  const speakerRole = active?.roleAr ?? summarySpeaker?.roleAr ?? reviewText("وجهة نظر مرتبطة بالخطة", "A perspective on the plan");
  const speakerIsSpeaking = !!currentSpeech && speakingId === currentSpeech.key;
  const speakerStateLabel = speakerIsSpeaking ? reviewText("يتحدث الآن", "SPEAKING NOW") : active ? seatStatusLabel(active.status) : summarySpeaker ? seatStatusLabel(summarySpeaker.status) : reviewText("بانتظار المداخلة", "WAITING TO SPEAK");
  const speakerMood = active ? (speakerIsSpeaking ? "speaking" : active.status === "modification_requested" ? "objecting" : active.status === "clarification_requested" ? "considering" : active.status === "accepted" ? "convinced" : "waiting")
    : summarySpeaker ? (speakingId === summarySpeaker.interactionId ? "speaking" : summarySessionComplete ? "finished" : summarySpeaker.status === "modification_requested" ? "objecting" : summarySpeaker.status === "clarification_requested" ? "considering" : summarySpeaker.status === "accepted" ? "convinced" : "waiting") : "waiting";

  return <div className="review-page">
    <header className="review-hero">
      <div className="review-hero-copy"><span className="review-hero-kicker"><MessagesSquare/> {reviewText("مجلس مراجعة الخطة", "PLAN REVIEW COUNCIL")}</span><h1>{reviewText("مواجهة الخطة", "Put your plan to the test")}</h1><p>{reviewText("كل عضو يأخذ دوره؛ استمع إلى رأيه وراجع خطتك.", "Each member takes a turn. Hear their view and review your plan.")}</p></div>
      <div className="review-session-count"><span>{active || data.participantsSummary.length ? reviewText("المداخلة", "INTERVENTION") : reviewText("الجلسة", "SESSION")}</span><strong dir="ltr">{active || !summarySessionComplete ? current + " / " + progress.totalParticipants : progress.totalParticipants + " / " + progress.totalParticipants}</strong><div className="review-progress-track" aria-label={current + " " + reviewText("من", "of") + " " + progress.totalParticipants}><span style={{ width: (progress.totalParticipants ? (completedCount / progress.totalParticipants) * 100 : 0) + "%" }}/></div><small>{active || !summarySessionComplete ? reviewText("المجلس في مداولاته", "Council in session") : reviewText("اكتملت المداخلات", "Interventions complete")}</small></div>
    </header>
    {preview && <p className="preview-banner" role="note">{t("معاينة تصميمية ببيانات توضيحية غير منشورة. لا تُرسل ردودًا إلى الخادم.")}</p>}
    <div className="review-council-layout">
      <section className="panel review-main review-stage">
        {data.activeEvent && <div className="event-notice"><span><Clock3/> {t("حدث مؤثر في الخطة")}</span><strong>{t(data.activeEvent.titleAr)}</strong>{data.activeEvent.applicableCap !== undefined && <small>{t("السقف المتاح الآن:")} {data.activeEvent.applicableCap.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")} {t("وحدة")}</small>}</div>}
        <section className="review-turn-sequence" aria-label={reviewText("أعضاء مجلس المراجعة", "Plan review council members")}>
          <div className="review-turn-heading"><span>{reviewText("أصوات المجلس", "COUNCIL VOICES")}</span><b dir="ltr">{active || !summarySessionComplete ? current + " / " + progress.totalParticipants : reviewText("اكتملت الجلسة", "Session complete")}</b></div>
          <div className="review-turn-track">
            {councilQueue.map((party, index) => {
              const seatStatus = active && party.interactionId === active._id ? active.status : party.status;
              const isCurrentSpeaker = active ? party.interactionId === active._id : party.interactionId === summarySpeaker?.interactionId;
              return <button className={"review-turn-stop" + (isCurrentSpeaker ? " is-current" : "") + (seatStatus === "accepted" ? " is-resolved" : "")} key={party.interactionId} type="button" aria-current={isCurrentSpeaker ? "step" : undefined} aria-label={`${t(party.nameAr)} — ${seatStatusLabel(seatStatus)}`} onClick={() => { stopReviewSpeech(); setReviewTurnIndex(Math.max(0, data.participantsSummary.findIndex((item) => item.interactionId === party.interactionId))); }}>
                <span className="review-turn-avatar"><CouncilAvatar3D compact characterKey={party.characterKey} name={t(party.nameAr)} mood={isCurrentSpeaker && speakingId === party.interactionId ? "speaking" : seatStatus === "modification_requested" ? "objecting" : seatStatus === "clarification_requested" ? "considering" : seatStatus === "accepted" ? "convinced" : "waiting"}/></span>
                <span className="review-turn-copy"><b>{t(party.nameAr)}</b><small>{seatStatusLabel(seatStatus)}</small></span>
              </button>;
            })}
          </div>
        </section>
        <div className="review-live-presence" role="group" aria-live="polite" aria-label={reviewText("المتحدث الحالي في مجلس المراجعة", "Current speaker in the review council")}><div className="review-live-face"><CouncilAvatar3D key={speakerKey} characterKey={speakerKey} name={t(speakerName)} mood={speakerMood} speaking={speakerIsSpeaking} speechStep={speechProgress?.charIndex ?? 0}/></div><div className="review-live-caption"><span>{speakerStateLabel}</span><strong>{t(speakerName)}</strong><small>{t(speakerRole)}</small><button type="button" className="review-mute-toggle" aria-pressed={!mutedSpeakerKeys.has(speakerKey)} onClick={() => toggleSpeakerAudio(speakerKey)}>{mutedSpeakerKeys.has(speakerKey) ? <><MicOff/>{reviewText("تشغيل الصوت", "Enable voice")}</> : <><Mic/>{reviewText("كتم الصوت", "Mute voice")}</>}</button></div></div>
        {!!data.acknowledgedConstraints.length && <section className="review-constraints" aria-label={reviewText("الاعتراضات المسجلة كقيود", "Objections recorded as constraints")}><strong>{reviewText("قيود سجّلتها للمجلس", "Constraints recorded for the council")}</strong>{data.acknowledgedConstraints.map((constraint) => <p key={constraint.interactionId}><b>{t(constraint.nameAr)}:</b> {constraint.constraintAr}</p>)}</section>}
        {active ? <>
          <article className="review-interaction review-current-interaction">
            <blockquote>{renderLiveSpeechText(activeMessageForSpeech, active._id)}</blockquote>
            {renderVoiceStatus(active._id)}
            {!!active.basis.length && <div className="review-basis"><h3><ShieldCheck/> {reviewText("ما يستند إليه الرأي", "Basis for this view")}</h3>{active.basis.map((item) => <p key={item.ruleCode}>{t(item.labelAr)}</p>)}</div>}
            {!!active.affectedItems.length && <div className="review-objection-links"><strong>{reviewText("مرتبط بجزء من الخطة", "Linked to this part of the plan")}</strong><div>{active.affectedItems.map((item) => <span key={item}>{displayTranslated(item, item)}</span>)}</div></div>}
          </article>
          {active.userResponseAr && <div className="user-response"><strong>{t("ردك السابق")}</strong><p>{active.userResponseAr}</p></div>}
          {active.status === "modification_requested" && <div className="review-objection-actions"><p>{active.userDisposition === "accepted_as_constraint" ? reviewText("سُجّل الاعتراض كقيد؛ لم تتغير الخطة وما زال العضو غير مقتنع.", "The objection is recorded as a constraint; the plan is unchanged and the member remains unconvinced.") : reviewText("عالج الاعتراض لتنفيذ التعديلات المطلوبة تلقائيًا، أو سجّله كقيد.", "Address the objection to apply the required changes automatically, or record it as a constraint.")}</p><div className="review-objection-buttons"><button className="secondary" type="button" disabled={busy || preview} onClick={() => void createObjectionProposal(active._id)}>{busy ? reviewText("جارٍ التنفيذ…", "Applying changes…") : reviewText("معالجة الاعتراض", "Address objection")}</button><button className="review-constraint-button" type="button" disabled={busy || preview || active.userDisposition === "accepted_as_constraint"} onClick={() => void acceptObjection(active._id)}>{reviewText("قبول الاعتراض كقيد", "Record as constraint")}</button></div></div>}
          {active.proposal && active.proposal.decisionVersion === data.decisionVersion && <section className="review-proposal" aria-label={reviewText("معاينة التعديل المقترح", "Proposed change preview")}><div className="review-proposal-heading"><span>{reviewText("اقتراح غير مطبّق", "UNAPPLIED PROPOSAL")}</span><small>{reviewText("النسخة", "VERSION")} {active.proposal.decisionVersion}</small></div><h3>{t(active.proposal.fieldLabelAr)}</h3><div className="review-proposal-diff"><div><small>{reviewText("قبل", "BEFORE")}</small><code>{active.proposal.beforeAr}</code></div><ArrowLeft/><div><small>{reviewText("بعد", "AFTER")}</small><code>{active.proposal.afterAr}</code></div></div><p>{t(active.proposal.impactAr)}</p>{active.proposal.validation.violations.length > 0 && <div className="review-proposal-warnings"><strong>{reviewText("تبقى قيود تحتاج الانتباه", "Remaining constraints")}</strong>{active.proposal.validation.violations.map((violation) => <small key={violation.ruleCode}>{t(violation.messageAr)}</small>)}</div>}<button className="primary review-proposal-apply" type="button" disabled={busy || preview || !active.proposal.validation.isValid} onClick={() => void confirmObjectionProposal(active._id)}>{busy ? reviewText("جارٍ الحفظ…", "Saving…") : reviewText("تأكيد التعديل وتطبيقه", "Confirm and apply change")}<Check/></button></section>}
          {!unresolved && <p className="success-note"><Check/> {t("تمت معالجة هذه الملاحظة.")}</p>}
        </> : <div className="review-round">
          {summarySpeaker && <>
            <article className={summarySpeaker.status === "accepted" ? "review-comment is-accepted" : "review-comment needs-change"} key={summarySpeaker.interactionId}>
              <p>{summarySpeaker.status === "pending" && !summaryMessage.trim() ? reviewText("لم تسجل هذه الشخصية مداخلة بعد؛ وهي بانتظار دورها.", "This member has not spoken yet and is waiting for their turn.") : renderLiveSpeechText(summaryMessageForSpeech, summarySpeaker.interactionId)}</p>
              {renderVoiceStatus(summarySpeaker.interactionId)}
              {summarySpeaker.status !== "accepted" && <dl className="review-guidance">{summarySpeaker.fieldLabelAr && <div><dt>{t("الحقل محل الاعتراض")}</dt><dd>{displayTranslated(summarySpeaker.fieldLabelAr, "Decision details")}</dd></div>}{summarySpeaker.reasonAr && <div><dt>{t("سبب الاعتراض")}</dt><dd>{displayTranslated(summarySpeaker.reasonAr, "A simulation requirement has not been met.")}</dd></div>}{summarySpeaker.actionAr && <div><dt>{t("ما المطلوب")}</dt><dd>{displayTranslated(summarySpeaker.actionAr, "Update the relevant field to meet this requirement before resubmitting.")}</dd></div>}{summarySpeaker.basis?.map((basis) => <div key={basis.ruleCode}><dt>{reviewText("المصدر / الأساس", "Source / basis")}</dt><dd>{t(basis.labelAr)}</dd></div>)}</dl>}
              {summarySpeaker.status === "modification_requested" && !preview && <div className="review-objection-actions"><p>{summarySpeaker.userDisposition === "accepted_as_constraint" ? reviewText("سُجّل الاعتراض كقيد دون تعديل الخطة؛ ما زال هذا العضو غير مقتنع بالنسخة الحالية.", "The objection is recorded as a constraint; the plan is unchanged and this member remains unconvinced.") : reviewText("عالج الاعتراض لتنفيذ التعديلات المطلوبة تلقائيًا، أو سجّله كقيد.", "Address the objection to apply the required changes automatically, or record it as a constraint.")}</p><div className="review-objection-buttons"><button className="secondary" type="button" disabled={busy} onClick={() => void createObjectionProposal(summarySpeaker.interactionId)}>{busy ? reviewText("جارٍ التنفيذ…", "Applying changes…") : reviewText("معالجة الاعتراض", "Address objection")}</button><button className="review-constraint-button" type="button" disabled={busy || summarySpeaker.userDisposition === "accepted_as_constraint"} onClick={() => void acceptObjection(summarySpeaker.interactionId)}>{reviewText("قبول الاعتراض كقيد", "Record as constraint")}</button></div></div>}
              {summarySpeaker.proposal && summarySpeaker.proposal.decisionVersion === data.decisionVersion && <section className="review-proposal" aria-label={reviewText("معاينة التعديل المقترح", "Proposed change preview")}><div className="review-proposal-heading"><span>{reviewText("اقتراح غير مطبّق", "UNAPPLIED PROPOSAL")}</span><small>{reviewText("النسخة", "VERSION")} {summarySpeaker.proposal.decisionVersion}</small></div><h3>{t(summarySpeaker.proposal.fieldLabelAr)}</h3><div className="review-proposal-diff"><div><small>{reviewText("قبل", "BEFORE")}</small><code>{summarySpeaker.proposal.beforeAr}</code></div><ArrowLeft/><div><small>{reviewText("بعد", "AFTER")}</small><code>{summarySpeaker.proposal.afterAr}</code></div></div><p>{summarySpeaker.proposal.impactAr}</p>{summarySpeaker.proposal.validation.violations.length > 0 && <div className="review-proposal-warnings"><strong>{reviewText("تبقى قيود تحتاج الانتباه", "Remaining constraints")}</strong>{summarySpeaker.proposal.validation.violations.map((violation) => <small key={violation.ruleCode}>{t(violation.messageAr)}</small>)}</div>}<button className="primary review-proposal-apply" type="button" disabled={busy} onClick={() => void confirmObjectionProposal(summarySpeaker.interactionId)}>{busy ? reviewText("جارٍ الحفظ…", "Saving…") : reviewText("تأكيد التعديل وتطبيقه", "Confirm and apply change")}<Check/></button></section>}
            </article>
            <div className="review-turn-controls" aria-label={reviewText("التنقل بين مداخلات المجلس", "Move through council interventions")}>
              <button className="secondary" type="button" disabled={summaryTurnIndex <= 0} onClick={() => { stopReviewSpeech(); setReviewTurnIndex(Math.max(0, summaryTurnIndex - 1)); }}><ArrowRight/>{reviewText("السابق", "Previous")}</button>
              <span dir="ltr">{summaryTurnIndex + 1} / {data.participantsSummary.length}</span>
              <button className="primary" type="button" disabled={summaryTurnIndex >= data.participantsSummary.length - 1} onClick={() => { stopReviewSpeech(); setReviewTurnIndex(Math.min(data.participantsSummary.length - 1, summaryTurnIndex + 1)); }}>{reviewText("التالي", "Next member")}<ArrowLeft/></button>
            </div>
          </>}
          {!summarySpeaker && <p className="review-plan-empty">{reviewText("لا توجد مداخلات مسجلة في هذه الجلسة.", "No interventions are recorded for this session.")}</p>}
          {summarySessionComplete && (blockingReasons.length ? <div className="review-outcome needs-change" role="status"><h3>{t("القرار يحتاج إلى تعديل")}</h3><p>{t("توجد")} {blockingReasons.length} {t("ملاحظات مرتبطة بقيود المحاكاة. راجع تعليقات الأعضاء ثم عدّل القرار.")}</p>{!preview && onRevise && <button className="primary" onClick={onRevise}><ArrowRight/>{t("العودة إلى القرار وتعديله")}</button>}</div> : <div className="review-outcome is-accepted" role="status"><h3><Check/> {t("اكتملت مراجعة المجلس")}</h3><p>{t("لا توجد مخالفة أساسية تمنع اعتماد هذا القرار.")}</p>{!preview && onNext && <button className="primary" onClick={onNext}>{t("متابعة إلى النتيجة")}<ArrowLeft/></button>}</div>)}
        </div>}
        {actionError && <p className="field-error" role="alert">{t(actionError)}</p>}
      </section>
      <aside className="review-aside review-council-rail">
        <section className="panel review-plan-sidebar">
          <div className="review-plan-sidebar-heading"><span><FileText/></span><div><small>{reviewText("للمراجعة", "FOR REVIEW")}</small><h2>{reviewText("الخطة المقدمة", "The submitted plan")}</h2></div><b>{reviewText("النسخة", "VERSION")} {decision?.currentVersionNumber ?? data.decisionVersion}</b></div>
          {planRows.length ? <div className="review-sidebar-plan-rows">{planRows.map((row, index) => <article key={(row.key ?? row.label) + "-" + index}><small>{row.label}</small><strong>{row.value}</strong></article>)}</div> : <p className="review-plan-empty">{reviewText("تفاصيل الخطة غير متاحة في هذه الجلسة.", "Plan details are not available in this session.")}</p>}
          {decision?.decisionType === "budget_allocation" && <div className="review-sidebar-budget"><div><span>{reviewText("الميزانية الكلية", "Total budget")}</span><strong>{decision.activeConstraints.totalBudget.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></div><div><span>{reviewText("الالتزامات", "Committed")}</span><strong>{decision.activeConstraints.committedAmount.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></div><div><span>{reviewText("المتاح بعد القيود", "Available after constraints")}</span><strong>{available?.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></div><div><span>{reviewText("الاحتياطي الأدنى", "Minimum reserve")}</span><strong>{decision.activeConstraints.minReserve.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></div></div>}
          {decision?.latestDecision && <div className="review-sidebar-rationale"><h3>{reviewText("سبب الاختيار", "Why this plan")}</h3><p>{decision.latestDecision.justification.criteriaAr}</p><p>{decision.latestDecision.justification.tradeoffsAr}</p></div>}
        </section>
      </aside>
    </div>
  </div>;
}

function structuredDecisionRows(plan: Result["finalDecision"]): Array<{ label: string; value: string; key?: string }> {
  if (!plan) return [];
  const payload = plan.payload;
  if (plan.decisionType === "shared_space_schedule") {
    const slots = payload.groupSlots && typeof payload.groupSlots === "object" ? payload.groupSlots as Record<string, unknown> : {};
    const agreements = payload.agreements && typeof payload.agreements === "object" ? payload.agreements as Record<string, unknown> : {};
    const groupNamesAr: Record<string, string> = { userOrg: "منظمتك", otherOrg: "المنظمة الأخرى", club: "النادي" };
    const groupNames: Record<string, string> = Object.fromEntries(Object.entries(groupNamesAr).map(([key, label]) => [key, t(label)]));
    const rows: Array<{ label: string; value: string; key?: string }> = Object.entries(slots).map(([key, value]) => ({ label: t(`موعد ${groupNamesAr[key] ?? key}`), value: t(slotLabels[String(value)] ?? String(value)), key }));
    rows.push({ label: t("موافقات الأطراف"), value: Object.entries(agreements).filter(([, ok]) => ok === true).map(([key]) => groupNames[key] ?? t("مسؤول المرافق")).join(t("، ")) || t("لم تسجل"), key: "agreements" });
    for (const [key, label] of [["handoffResponsible", t("مسؤول التسليم")], ["resetPlan", t("ترتيبات إعادة القاعة")], ["contingencyAr", t("الخطة البديلة")]] as const) if (typeof payload[key] === "string") rows.push({ label, value: currentLanguage() === "en" ? displayTranslated(payload[key] as string, ({ handoffResponsible: "Our organization representative", resetPlan: "Document the room condition, return the equipment to the locked cabinet, then lock it.", contingencyAr: "Pause schedule confirmation until the affected groups and facilities coordinator agree." } as Record<string, string>)[key] ?? "Details are available in Arabic.") : payload[key] as string, key });
    return rows;
  }
  const options: Record<string, string> = { annex: t("القاعة الملحقة مع تعديل النشاط"), small: t("القاعة الصغيرة بعد معالجة السعة"), postpone: t("التأجيل إلى الموعد البديل") };
  const rows: Array<{ label: string; value: string; key?: string }> = [{ label: t("البديل المختار"), value: options[String(payload.option)] ?? String(payload.option ?? ""), key: "option" }];
  if (typeof payload.attendees === "number") rows.push({ label: t("عدد المشاركين في الخطة"), value: String(payload.attendees), key: "attendees" });
  const fields: Array<[string, string]> = [
    ["safeHold", t("إيقاف التوجه إلى القاعة المغلقة")], ["activityAdapted", t("تعديل نشاط الورشة")], ["materialsReady", t("تجهيز المواد")],
    ["budgetConfirmed", t("تأكيد الميزانية")], ["leaderApproval", t("اعتماد رئيسة المنظمة")], ["participantConsent", t("التواصل وموافقة المتأثرين")],
    ["effectAcknowledged", t("إظهار أثر التأجيل")], ["participantsNotified", t("إبلاغ المشاركين")],
  ];
  for (const [key, label] of fields) if (typeof payload[key] === "boolean") rows.push({ label, value: payload[key] ? t("مؤكد") : t("غير مؤكد"), key });
  if (typeof payload.fallbackAr === "string") rows.push({ label: t("الخطة البديلة"), value: currentLanguage() === "en" ? displayTranslated(payload.fallbackAr, "Fallback details are not available in English.") : payload.fallbackAr, key: "fallbackAr" });
  if (typeof payload.participantPlanAr === "string" && payload.participantPlanAr) rows.push({ label: t("خطة التواصل مع المتأثرين"), value: currentLanguage() === "en" ? displayTranslated(payload.participantPlanAr, "Participant plan is not available in English.") : payload.participantPlanAr, key: "participantPlanAr" });
  return rows;
}

function ResultView({ id, identity, data, loading, error, onRefresh, preview = false, previewReport, previewTransferTest }: {
  id: string; identity: string; data?: Result; loading: boolean; error: string; onRefresh: () => void; preview?: boolean;
  previewReport?: Report; previewTransferTest?: TransferTest;
}) {
  const [justification, setJustification] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [report, setReport] = useState<Report | undefined>(previewReport);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportAttempt, setReportAttempt] = useState(0);
  const [transfer, setTransfer] = useState<TransferTest | undefined>(previewTransferTest);
  const [transferOpened, setTransferOpened] = useState(!!previewTransferTest);
  const [transferLoading, setTransferLoading] = useState(false);
  const [transferBusy, setTransferBusy] = useState(false);
  const [transferError, setTransferError] = useState("");
  const [selectedOptionKey, setSelectedOptionKey] = useState("");
  const [transferJustification, setTransferJustification] = useState("");
  const [transferResult, setTransferResult] = useState<NonNullable<Report["transferResult"]> | null>(previewTransferTest?.previousResult ?? null);
  useEffect(() => {
    if (preview || !id || !data || !["REPORT_READY", "TRANSFER_TEST", "COMPLETED"].includes(data.sessionStatus)) return;
    const abort = new AbortController();
    setReportLoading(true); setReportError("");
    loadReport(id, identity, abort.signal).then((value) => {
      if (!abort.signal.aborted) { setReport(value); setTransferResult(value.transferResult ?? null); }
    }).catch((e: Error) => {
      if (!abort.signal.aborted) setReportError(errors[e.message] ?? t("تعذر تحميل التقرير."));
    }).finally(() => { if (!abort.signal.aborted) setReportLoading(false); });
    return () => abort.abort();
  }, [id, identity, data?.sessionStatus, preview, reportAttempt]);

  if (loading && !data) return <div className="empty-state"><span className="spinner"/> {t("جارٍ إعداد النتيجة...")}</div>;
  if (!data) return <div className="empty-state" role="alert"><ShieldCheck/><h1>{t("تعذر تحميل نتيجة القرار")}</h1><p>{t(error || "أعد المحاولة بعد التحقق من اتصال الجلسة.")}</p><button className="secondary" onClick={onRefresh}>{t("إعادة المحاولة")}<ArrowLeft/></button></div>;

  const plan = data.finalDecision;
  const allocations = plan?.payload.allocations ?? [];
  const decisionRows = structuredDecisionRows(plan);
  const outcome = data.outcome;
  const approved = ["APPROVED", "EXECUTED", "REPORT_READY", "TRANSFER_TEST", "COMPLETED"].includes(data.sessionStatus);
  const executed = !!outcome;
  const statusText = executed ? t("نُفذ القرار") : approved ? t("اعتمدت الخطة") : data.canApprove ? t("جاهز للاعتماد") : t("بانتظار استكمال المراجعة");

  async function approve() {
    if (busy || !justification.trim()) return;
    setBusy(true); setActionError("");
    try { await approveResult(id, identity, justification.trim()); onRefresh(); }
    catch (e) { setActionError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر اعتماد الخطة.")); }
    finally { setBusy(false); }
  }
  async function execute() {
    if (busy) return;
    setBusy(true); setActionError("");
    try { await executeResult(id, identity); onRefresh(); }
    catch (e) { setActionError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر تنفيذ القرار.")); }
    finally { setBusy(false); }
  }

  async function openTransfer() {
    if (preview || transferLoading || transferOpened) return;
    setTransferLoading(true); setTransferError("");
    try {
      const value = await loadTransferTest(id, identity);
      setTransfer(value); setTransferOpened(true);
      setTransferResult(value.previousResult ?? null);
    } catch (e) { setTransferError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر فتح اختبار النقل.")); }
    finally { setTransferLoading(false); }
  }

  async function submitTransfer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!transfer || preview || transferBusy || !transferJustification.trim()) return;
    setTransferBusy(true); setTransferError("");
    try {
      const answer = await answerTransferTest(id, identity, {
        ...(selectedOptionKey ? { selectedOptionKey } : {}),
        justificationAr: transferJustification.trim(),
      });
      setTransferResult(answer.transferResult); setTransfer((current) => current ? { ...current, alreadySubmitted: true } : current); onRefresh();
    } catch (e) { setTransferError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر حفظ إجابة اختبار النقل.")); }
    finally { setTransferBusy(false); }
  }

  const itemState = (key: string) => outcome?.deferredItems.includes(key) ? t("مؤجل") : outcome?.reducedItems.includes(key) ? t("مخفض") : outcome?.executedItems.includes(key) ? t("سينفذ") : t("ضمن الخطة");
  const transferContent = transfer?.transferTest ?? {};
  const contextAr = typeof transferContent.contextAr === "string" ? transferContent.contextAr : "";
  const questionAr = typeof transferContent.questionAr === "string" ? transferContent.questionAr : "";
  const transferOptions = Array.isArray(transferContent.options) ? transferContent.options.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const option = item as Record<string, unknown>;
    return typeof option.optionKey === "string" && typeof option.labelAr === "string"
      ? [{ optionKey: option.optionKey, labelAr: option.labelAr }]
      : [];
  }) : [];
  const indicatorLabels: Record<string, string> = {
    informationGathering: t("جمع المعلومات"), evidenceUsage: t("استخدام الأدلة"), alternativesAnalysis: t("تحليل البدائل"),
    criteriaDefinition: t("تحديد المعايير"), resourceAndConstraintCompliance: t("مراعاة الموارد والقيود"),
    stakeholderCoordination: t("التنسيق مع الأطراف"), justificationClarity: t("وضوح المبررات"),
    tradeoffIdentification: t("تحديد المفاضلات"), changeAdaptation: t("التكيف مع التغيير"),
    consequenceCommunication: t("توضيح النتائج"), decisionRevision: t("مراجعة القرار"),
  };
  return <div className="result-page">
    <header className="result-hero">
      <div className="result-hero-copy"><span className="result-kicker"><ShieldCheck/>{displayTranslated("القرار • الاعتماد", "DECISION • APPROVAL")}</span>
        <h1>{plan?.decisionType === "shared_space_schedule" ? t("اتفاق استخدام القاعة") : plan?.decisionType === "urgent_response" ? t("الاستجابة النهائية") : t("قرار اللجنة النهائي")}</h1>
        <p>{displayTranslated("الخطة، موافقات الأطراف، وحالة التنفيذ — في مشهد واحد واضح.", "The plan, stakeholder approvals, and execution status — together in one clear view.")}</p>
      </div>
      <div className={`result-seal${executed ? " is-complete" : approved ? " is-approved" : data.canApprove ? " is-ready" : " is-waiting"}`} role="status">
        <span className="result-seal-icon">{executed || approved ? <Check/> : <Clock3/>}</span><small>{displayTranslated("الحالة الآن", "CURRENT STATUS")}</small><strong>{statusText}</strong>
      </div>
    </header>
    <div className="result-layout">
      <section className="panel final-plan"><div className="section-title"><h2><FileText/>{t("الخطة المعتمدة")}</h2><span className={`status-chip ${executed ? "status-accepted" : ""}`}>{statusText}</span></div>
        {plan ? <>
          {allocations.length ? <div className="result-items">{allocations.map((item) => <div className="result-item" key={item.initiativeKey}><span className="result-check"><Check/></span><strong>{t(item.titleAr ?? item.initiativeKey)}</strong><span className="result-amount">{item.amount.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</span><span className="muted">{outcome ? itemState(item.initiativeKey) : t("مقترح")}</span></div>)}</div> : decisionRows.length ? <div className="result-items">{decisionRows.map((row, index) => <div className="result-item structured-result-row" key={`${row.label}-${index}`}><span className="result-check"><Check/></span><strong>{row.label}</strong><span className="structured-result-value">{row.value}</span></div>)}</div> : <p className="muted">{t("لا توجد تفاصيل قرار متاحة.")}</p>}
        </> : <p className="muted">{t("لا توجد نسخة قرار نهائية متاحة بعد.")}</p>}
      </section>
      {outcome && <aside className="panel outcome-summary"><h2><Layers/>{t("ملخص التنفيذ")}</h2>
        {outcome ? <>
          {plan?.decisionType === "shared_space_schedule" ? <>
            <div className="resource-row"><span>{t("حالة الاتفاق")}</span><strong className="teal">{t("قابل للتنفيذ")}</strong></div>
            <div className="resource-row"><span>{t("الأطراف الموافقة")}</span><strong>{Array.isArray(plan.calculatedState?.acceptedParties) ? plan.calculatedState.acceptedParties.filter((party) => party !== "userOrg").length : 0}</strong></div>
            <div className="resource-row"><span>{t("حماية المعدات")}</span><strong>{plan.calculatedState?.equipmentSecured === true ? t("مؤكدة") : t("غير مؤكدة")}</strong></div>
            <p className="success-note">{t("اعتمد الجدول بعد التحقق من المواعيد والموافقات ومسؤولية التسليم.")}</p>
            <p className="success-note">{t("أتقنت مهارة التفاوض")}</p>
          </> : <>
            <div className="resource-row"><span>{t("إجمالي الموارد المستخدمة")}</span><strong className="teal">{outcome.resourcesConsumed.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></div>
            <div className="resource-row"><span>{t("الاحتياطي المتبقي")}</span><strong>{outcome.remainingReserve.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</strong></div>
            {outcome.objectiveCoverage !== undefined && <div className="resource-row"><span>{t("تغطية الهدف")}</span><strong>{Math.round(outcome.objectiveCoverage * 100)}{t("٪")}</strong></div>}
            <div className="outcome-counts"><span>{t("قابلة للتنفيذ")} <b>{outcome.executedItems.length}</b></span><span>{t("مخفضة")} <b>{outcome.reducedItems.length}</b></span><span>{t("مؤجلة")} <b>{outcome.deferredItems.length}</b></span></div>
            {plan?.decisionType !== "budget_allocation" && <p className={outcome.metrics.masteryAcquired === true ? "success-note" : "muted"}>{outcome.metrics.masteryAcquired === true ? t("أتقنت مهارة اتخاذ القرار العاجل") : t("لم تكتمل المهارة بعد")}</p>}
          </>}
        </> : <p className="muted">{t("سيظهر ملخص التنفيذ بعد اعتماد القرار وتشغيل المحاكاة.")}</p>}
      </aside>}
    </div>
    {!!data.blockingReasons.length && <section className="blocking-reasons" role="status"><CircleHelp/><div><strong>{t("يلزم استكمال هذه النقاط قبل الاعتماد")}</strong><ul>{data.blockingReasons.map((reason, i) => <li key={`${reason}-${i}`}>{displayTranslated(reason, "A simulation requirement still needs attention. See the review comments for details.")}</li>)}</ul></div></section>}
    <div className="result-lower-grid">
      <section className={`panel approval-panel ${data.canApprove || approved ? "ready" : "blocked"}`}>
        {!approved && !preview && <><label htmlFor="final-justification">{t("التبرير النهائي للاعتماد")}</label><textarea id="final-justification" value={justification} onChange={(e) => setJustification(e.target.value)} maxLength={2000} placeholder={t("اكتب سبب اعتماد الخطة...")} /></>}
        <div className="approval-actions">
          {!approved && !preview && <button className="primary" disabled={!data.canApprove || !justification.trim() || busy} onClick={() => void approve()}>{busy ? t("جارٍ الحفظ...") : t("اعتمد الخطة")}<Check/></button>}
          {data.sessionStatus === "APPROVED" && !preview && <button className="primary" disabled={busy} onClick={() => void execute()}>{busy ? t("جارٍ التنفيذ...") : t("نفّذ القرار داخل المحاكاة")}<ArrowLeft/></button>}
        </div>
        {preview && <p className="preview-banner" role="note">{t("معاينة تصميمية ببيانات توضيحية غير منشورة. الأزرار غير مفعلة.")}</p>}
        {actionError && <p className="field-error" role="alert">{t(actionError)}</p>}
        {!data.canApprove && !approved && <p className="muted">{t("لن يتاح الاعتماد قبل استيفاء شروط الخطة على الخادم.")}</p>}
      </section>
    </div>
      {!!data.modificationsSummary.length && <details className="result-disclosure"><summary><History/>{t("سجل التعديلات")}<small>{data.modificationsSummary.length}</small></summary><section className="panel change-history"><h2><History/>{t("سجل التعديلات")}</h2>{data.modificationsSummary.map((change, i) => <article key={`${change.fromVersion}-${change.toVersion}-${i}`}><span>{t("نسخة")} {change.fromVersion} ← {change.toVersion}</span><strong>{displayTranslated(change.summaryAr, "Decision updated.")}</strong><small>{change.changeReason === "event_adaptation" ? t("تعديل بسبب حدث") : change.changeReason === "review_revision" ? t("تعديل بعد المراجعة") : t("تغيير على الخطة")}</small></article>)}</section></details>}
    {["REPORT_READY", "TRANSFER_TEST", "COMPLETED"].includes(data.sessionStatus) && <details className="result-disclosure"><summary><Sparkles/>{t("تقرير القرار ومؤشرات الأداء")}</summary><section className="panel report-panel">
      <div className="section-title"><h2><Sparkles/>{t("تقرير القرار ومؤشرات الأداء")}</h2>{report?.generatedAt && <span className="muted">{new Date(report.generatedAt).toLocaleDateString(currentLanguage() === "en" ? "en-US" : "ar-EG")}</span>}</div>
      {reportLoading && <p className="muted" aria-live="polite">{t("جارٍ تحميل التقرير...")}</p>}
      {reportError && <div className="alert" role="alert">{t(reportError)}<button className="secondary" onClick={() => setReportAttempt((value) => value + 1)}>{t("إعادة المحاولة")}</button></div>}
      {report && <>
        <p className="report-note">{t("تعرض المؤشرات ما تدعمه أفعال مسجلة في هذه الجلسة فقط. عدم وجود دليل لا يعني أن السلوك لم يحدث.")}</p>
        <div className="indicator-grid">{Object.entries(report.skillIndicators).map(([key, indicator]) => <article className={`indicator-card ${indicator.observed ? "is-observed" : ""}`} key={key}>
          <strong>{indicatorLabels[key] ?? key}</strong><span>{indicator.observed ? t("ظهر دليل مسجل") : t("لا توجد أدلة مسجلة")}</span>
          {indicator.evidenceCount !== undefined && <small>{indicator.evidenceCount.toLocaleString(currentLanguage() === "en" ? "en-US" : "ar-EG")} {t("دليل")}</small>}
        </article>)}</div>
        <div className="report-observations"><h3>{t("ملاحظات مرتبطة بالأدلة")}</h3>
          {report.observations.length ? report.observations.map((item, index) => <article className="observation-card" key={`${item.indicatorKey}-${index}`}>
            <h4>{indicatorLabels[item.indicatorKey] ?? item.indicatorKey}</h4>
            <dl><div><dt>{t("الفعل المرصود")}</dt><dd>{displayTranslated(item.observedActionAr, "Observation is not available in English.")}</dd></div><div><dt>{t("المعلومة أو القاعدة")}</dt><dd>{displayTranslated(item.relatedRuleOrInfoAr, "Related information is not available in English.")}</dd></div><div><dt>{t("الأثر")}</dt><dd>{displayTranslated(item.producedEffectAr, "Impact is not available in English.")}</dd></div><div><dt>{t("تحسين للتجربة المقبلة")}</dt><dd>{displayTranslated(item.concreteImprovementAr, "Suggested improvement is not available in English.")}</dd></div></dl>
          </article>) : <p className="muted">{t("لا توجد ملاحظات كافية مدعومة بأدلة في التقرير.")}</p>}
        </div>
      </>}
      {preview && <p className="preview-banner" role="note">{t("بيانات هذا التقرير توضيحية وغير منشورة؛ لا تمثل تقييمًا فعليًا.")}</p>}
    </section></details>}
    {(preview || (data.supportsTransferTest !== false && report && ["REPORT_READY", "TRANSFER_TEST", "COMPLETED"].includes(data.sessionStatus))) && <details className="result-disclosure"><summary><BookOpen/>{t("اختبار نقل المهارة")}</summary><section className="panel transfer-panel">
      <div className="section-title"><h2><BookOpen/>{t("اختبار نقل المهارة")}</h2><span className="muted">{t("سياق جديد، ومهارة قابلة للتطبيق")}</span></div>
      {!transferOpened && !transferResult && <button className="secondary" onClick={() => void openTransfer()} disabled={transferLoading || preview}>
        {transferLoading ? t("جارٍ فتح الاختبار...") : t("ابدأ اختبار النقل")}<ArrowLeft/>
      </button>}
      {transferError && <p className="field-error" role="alert">{t(transferError)}<button className="secondary" onClick={() => void openTransfer()} disabled={transferLoading || preview}>{t("أعد المحاولة")}</button></p>}
      {transfer && <>
        {contextAr && <div className="transfer-context"><h3>{t("الموقف الجديد")}</h3><p>{displayTranslated(contextAr, "Transfer scenario is not available in English.")}</p></div>}
        {questionAr && <div className="transfer-question"><strong>{t("السؤال")}</strong><p>{displayTranslated(questionAr, "Transfer question is not available in English.")}</p></div>}
        {transferResult ? <div className="transfer-feedback" role="status"><h3>{t("نتيجة إجابتك")}</h3><p>{displayTranslated(transferResult.feedbackAr, "Feedback is not available in English.")}</p><small>{t("ملاحظة تعليمية من هذه التجربة، وليست شهادة نهائية.")}</small></div>
          : transfer.alreadySubmitted ? <p className="muted">{t("سبق إرسال هذا الاختبار. لا يمكن إرسال إجابة ثانية.")}</p>
            : contextAr && questionAr ? <form className="transfer-form" onSubmit={(e) => void submitTransfer(e)}>
              {!!transferOptions.length && <fieldset><legend>{t("اختر ما يوافق قرارك")}</legend>{transferOptions.map((option) => <label className="transfer-option" key={option.optionKey}><input type="radio" name="transfer-option" value={option.optionKey} checked={selectedOptionKey === option.optionKey} onChange={() => setSelectedOptionKey(option.optionKey)} disabled={preview}/><span>{displayTranslated(option.labelAr, "Option details are not available in English.")}</span></label>)}</fieldset>}
              <label htmlFor="transfer-justification">{t("اشرح معيارك بإيجاز")}</label><textarea id="transfer-justification" value={transferJustification} onChange={(e) => setTransferJustification(e.target.value)} maxLength={2000} required disabled={preview} placeholder={t("اكتب كيف ستتعامل مع الموقف الجديد...")}/>
              <button className="primary" disabled={preview || transferBusy || !transferJustification.trim() || (!!transferOptions.length && !selectedOptionKey)}>{transferBusy ? t("جارٍ حفظ الإجابة...") : t("أرسل الإجابة وأنهِ الجلسة")}<Check/></button>
            </form> : <p className="muted">{t("تعريف الاختبار المنشور لا يحتوي على سياق وسؤال قابلين للعرض.")}</p>}
      </>}
      {!transferOpened && transferResult && <div className="transfer-feedback" role="status"><p>{displayTranslated(transferResult.feedbackAr, "Feedback is not available in English.")}</p><small>{t("ملاحظة تعليمية من هذه التجربة، وليست شهادة نهائية.")}</small></div>}
      {preview && <p className="preview-banner" role="note">{t("اختبار نقل تجريبي. لا تُرسل إجابة من المعاينة.")}</p>}
    </section></details>}
  </div>;
}

function validationTargetId(field: string) {
  if (field === "justification.criteriaAr") return "criteriaAr";
  if (field === "justification.evidenceUsed") return "evidenceUsed";
  if (field === "justification.tradeoffsAr") return "tradeoffsAr";
  const amount = field.match(/^payload\.allocations\.([a-z0-9_-]+)\.amount$/);
  return amount ? `variant-${amount[1]}` : "budget-total";
}

function CharacterIllustration({ variant }: { variant: number }) {
  const palettes = [
    { background: "#e8f3f0", skin: "#c98662", hair: "#29394b", clothing: "#2b7771" },
    { background: "#f0edf7", skin: "#a96f52", hair: "#273950", clothing: "#596d9a" },
    { background: "#f7efe4", skin: "#e0ad83", hair: "#59443b", clothing: "#bd8440" },
    { background: "#e8f0f5", skin: "#8b5d48", hair: "#26394b", clothing: "#477d96" },
    { background: "#f5e9e7", skin: "#d39b74", hair: "#4c3436", clothing: "#a85f59" },
  ];
  const palette = palettes[variant % palettes.length];
  return <svg className="avatar-illustration" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
    <circle cx="48" cy="48" r="47" fill={palette.background}/>
    <path d="M14 96c2-20 14-31 34-31s32 11 34 31" fill={palette.clothing}/>
    <path d="M41 57h14v15H41z" fill={palette.skin}/>
    <ellipse cx="48" cy="42" rx="18" ry="22" fill={palette.skin}/>
    {variant % 3 === 1
      ? <path d="M30 46c-4-23 6-35 21-36 16-1 23 12 18 32-5-5-10-10-16-15-7 8-14 13-23 19z" fill={palette.hair}/>
      : variant % 3 === 2
        ? <path d="M29 45c-5-18 3-35 19-36 18-1 25 13 19 35l-4-2-2-14c-8 7-18 10-31 8l2 7z" fill={palette.hair}/>
        : <path d="M30 43c-2-20 7-32 20-32 16 0 22 13 17 32-4-7-10-11-18-12-5 6-11 9-19 12z" fill={palette.hair}/>}
    <path d="M41 43h1m12 0h1" stroke="#29394b" strokeWidth="2.2" strokeLinecap="round"/>
    <path d="M44 53c2 2 6 2 8 0" fill="none" stroke="#8f5146" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>;
}

function StepFooter({ step, decisionLabel }: { step: Snapshot["session"]["currentStep"]; decisionLabel?: string }) {
  return <footer className="progress-footer"><nav className="stepper" aria-label={t("مراحل المحاكاة")}>{steps.map(({ key, label, Icon }) => <div key={key} className={`step ${step === key ? "active" : ""}`} aria-current={step === key ? "step" : undefined}><span><Icon/></span><b>{t(key === "decide" ? decisionLabel ?? label : label)}</b></div>)}</nav></footer>;
}

function SimulationApp() {
  const [language, setLanguageState] = useState<Language>(currentLanguage);
  const [identity, setIdentityState] = useState(() => sessionStorage.getItem("mirasAuthToken") ?? "");
  const [user, setUser] = useState<AuthUser>();
  const [route, setRoute] = useState(() => location.pathname);
  const [id, setId] = useState(currentSessionId);
  const [session, setSession] = useState<Snapshot>();
  const [discovery, setDiscovery] = useState<Discovery>();
  const [facts, setFacts] = useState<FactJournal>();
  const [decision, setDecision] = useState<Decision>();
  const [review, setReview] = useState<Review>();
  const [result, setResult] = useState<Result>();
  const [reviewError, setReviewError] = useState("");
  const [resultError, setResultError] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [resultLoading, setResultLoading] = useState(false);
  const [previewData, setPreviewData] = useState<{ decision: Decision; review: Review; facts: FactJournal; result: Result; report: Report; transferTest: TransferTest }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const stepChangeInFlight = useRef(false);
  const step = session?.session.currentStep;
  const previewMode = import.meta.env.DEV ? new URLSearchParams(location.search).get("preview") : null;

  useEffect(() => { document.documentElement.classList.remove("miras-booting", "simulation-boot"); }, []);

  function changeLanguage(value: Language) { setLanguage(value); setLanguageState(value); }

  useEffect(() => { setLanguage(language); }, [language]);

  function navigate(path: string) {
    history.pushState({}, "", path);
    setRoute(path);
    if (!path.startsWith("/sessions/")) setId("");
  }

  function commitAuthentication(token: string, authenticatedUser: AuthUser) {
    sessionStorage.setItem("mirasAuthToken", token);
    setIdentityState(token); setUser(authenticatedUser);
    navigate("/simulations");
  }

  function signOut() {
    const token = identity;
    if (token) void logoutAccount(token).catch(() => undefined);
    sessionStorage.removeItem("mirasAuthToken"); sessionStorage.removeItem("sessionId");
    setIdentityState(""); setUser(undefined); setId(""); setSession(undefined); setReview(undefined); setResult(undefined);
    navigate("/");
  }

  useEffect(() => {
    if (!import.meta.env.DEV || (previewMode !== "review" && previewMode !== "result")) { setPreviewData(undefined); return; }
    let active = true;
    import("./phase4-preview").then(({ phase4Preview }) => { if (active) setPreviewData(phase4Preview); });
    return () => { active = false; };
  }, [previewMode]);

  function leave() {
    sessionStorage.removeItem("sessionId"); history.replaceState(null, "", "/simulations"); setRoute("/simulations");
    setId(""); setSession(undefined); setDiscovery(undefined); setFacts(undefined); setDecision(undefined); setReview(undefined); setResult(undefined); setError(""); setReviewError(""); setResultError("");
  }
  function openSession(sessionId: string) {
    sessionStorage.setItem("sessionId", sessionId); history.pushState({ sessionId }, "", `/sessions/${sessionId}`); setRoute(`/sessions/${sessionId}`); setId(sessionId);
  }
  useEffect(() => {
    const sync = () => { setRoute(location.pathname); setId(currentSessionId()); setSession(undefined); setReview(undefined); setResult(undefined); setError(""); setReviewError(""); setResultError(""); setRefreshKey((n) => n + 1); };
    window.addEventListener("popstate", sync); return () => window.removeEventListener("popstate", sync);
  }, []);
  useEffect(() => {
    const expired = () => {
      sessionStorage.removeItem("mirasAuthToken"); setIdentityState(""); setUser(undefined); setId("");
      history.replaceState({}, "", "/login"); setRoute("/login");
    };
    window.addEventListener("miras:auth-expired", expired);
    return () => window.removeEventListener("miras:auth-expired", expired);
  }, []);
  useEffect(() => {
    if (!identity) { setUser(undefined); return; }
    const abort = new AbortController();
    loadCurrentUser(identity, abort.signal).then((currentUser) => { if (!abort.signal.aborted) setUser(currentUser); })
      .catch(() => { if (!abort.signal.aborted) { sessionStorage.removeItem("mirasAuthToken"); setIdentityState(""); setUser(undefined); } });
    return () => abort.abort();
  }, [identity]);
  useEffect(() => {
    if (!id) return;
    const abort = new AbortController(); setLoading(true); setError("");
    loadSession(id, identity, abort.signal).then((value) => {
      if (abort.signal.aborted) return;
      setSession(value); setError("");
      const allowed = value.navigation[`canAccess${value.session.currentStep[0].toUpperCase()}${value.session.currentStep.slice(1)}` as keyof Snapshot["navigation"]];
      if (!allowed && value.session.currentStep !== "discover") throw new Error("INVALID_STATE_TRANSITION");
      history.replaceState({ sessionId: id }, "", `/simulations/${encodeURIComponent(value.simulation.slug)}/${value.session.currentStep}`);
    }).catch((e: Error) => { if (!abort.signal.aborted) { setSession(undefined); setError(errors[e.message] ?? t("تعذر الاتصال بالخادم. حاول مرة أخرى.")); } }).finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => abort.abort();
  }, [id, identity, refreshKey]);
  useEffect(() => {
    if (!id || !session || !["discover", "decide"].includes(session.session.currentStep)) { setDiscovery(undefined); setFacts(undefined); setDecision(undefined); return; }
    const abort = new AbortController(); setLoading(true);
    Promise.all([loadDiscovery(id, identity, abort.signal), loadFacts(id, identity, undefined, abort.signal), session.session.currentStep === "decide" ? loadDecision(id, identity, abort.signal) : Promise.resolve(undefined)])
      .then(([d, f, current]) => { if (!abort.signal.aborted) { setDiscovery(d); setFacts(f); setDecision(current); setError(""); } })
      .catch((e: Error) => { if (!abort.signal.aborted) setError(errors[e.message] ?? t("تعذر تحميل بيانات المرحلة.")); })
      .finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => abort.abort();
  }, [id, identity, session?.session.currentStep, refreshKey]);
  useEffect(() => {
    if (!id || !session) { setReview(undefined); setResult(undefined); return; }
    const stepNow = session.session.currentStep;
    if (stepNow !== "review" && stepNow !== "result") { setReview(undefined); setResult(undefined); return; }
    const abort = new AbortController();
    if (stepNow === "review") {
      setReviewLoading(true); setReviewError("");
      Promise.all([loadReview(id, identity, abort.signal), loadDecision(id, identity, abort.signal), loadFacts(id, identity, undefined, abort.signal)])
        .then(([current, plan, journal]) => { if (!abort.signal.aborted) { setReview(current); setDecision(plan); setFacts(journal); } })
        .catch((e: Error) => { if (!abort.signal.aborted) setReviewError(errors[e.message] ?? t("تعذر تحميل بيانات المراجعة.")); })
        .finally(() => { if (!abort.signal.aborted) setReviewLoading(false); });
    } else {
      setResultLoading(true); setResultError("");
      loadResult(id, identity, abort.signal)
        .then((current) => { if (!abort.signal.aborted) setResult(current); })
        .catch((e: Error) => { if (!abort.signal.aborted) setResultError(errors[e.message] ?? t("تعذر تحميل نتيجة القرار.")); })
        .finally(() => { if (!abort.signal.aborted) setResultLoading(false); });
    }
    return () => abort.abort();
  }, [id, identity, session?.session.currentStep, refreshKey]);

  async function goto(target: "discover" | "decide" | "result") {
    if (!id || stepChangeInFlight.current) return;
    stepChangeInFlight.current = true; setLoading(true); setError("");
    try {
      await changeStep(id, identity, target);
      const updated = await loadSession(id, identity);
      setSession(updated);
      history.replaceState({ sessionId: id }, "", `/simulations/${encodeURIComponent(updated.simulation.slug)}/${updated.session.currentStep}`);
    } catch (e) { setError(errors[e instanceof Error ? e.message : ""] ?? t("تعذر تغيير المرحلة.")); }
    finally { stepChangeInFlight.current = false; setLoading(false); }
  }
  const refreshData = (newFacts?: Discovery["discoveredFacts"]) => {
    if (newFacts?.length) setFacts((current) => {
      const existing = new Set(current?.facts.map((fact) => fact.factId) ?? []);
      const fresh = newFacts.filter((fact) => !existing.has(fact.factId));
      const merged = [...(current?.facts ?? []), ...fresh];
      return { facts: merged, totalCount: merged.length };
    });
    setRefreshKey((n) => n + 1);
  };
  const active = !!id;
  const isPreview = previewMode === "review" || previewMode === "result";
  if (!identity && !isPreview) {
    if (route === "/") return <WelcomePage navigate={navigate} language={language} onLanguageChange={changeLanguage}/>;
    return <AccountPage mode={route === "/register" ? "register" : "login"} navigate={navigate} onAuthenticated={commitAuthentication} language={language} onLanguageChange={changeLanguage}/>;
  }
  return <div className={`app-shell${(route === "/" || route === "/simulations") && !id && !isPreview ? " catalog-shell" : ""}${id && !session ? " session-loading-shell" : ""}${id && session?.session.currentStep === "discover" ? " mission-shell" : ""}${id && session?.session.currentStep === "decide" ? " decision-shell" : ""}${(id && session?.session.currentStep === "review") || (!id && previewMode === "review") ? " review-shell" : ""}${(id && session?.session.currentStep === "result") || (!id && previewMode === "result") ? " result-shell" : ""}`} dir={language === "ar" ? "rtl" : "ltr"} lang={language}>
    <Header userName={user?.name ?? ""} active={active || previewMode === "review" || previewMode === "result"} leave={leave} signOut={identity ? signOut : undefined} language={language} onLanguageChange={changeLanguage}/>
    {!id && (previewMode === "review" || previewMode === "result") ? <main className="session-content wrap">
      <div className="breadcrumb"><Compass/>{t("معاينة تصميمية")}<ChevronLeft/>{previewMode === "review" ? t("مراجعة الخطة") : t("القرار النهائي")}</div>
      {previewData && previewMode === "review" && <><ReviewView id="" identity={identity} data={previewData.review} decision={previewData.decision} facts={previewData.facts} loading={false} error="" onRefresh={() => {}} onNext={() => {}} preview/><StepFooter step="review"/></>}
      {previewData && previewMode === "result" && <><ResultView id="" identity={identity} data={previewData.result} loading={false} error="" onRefresh={() => {}} preview previewReport={previewData.report} previewTransferTest={previewData.transferTest}/><StepFooter step="result"/></>}
      {!previewData && <div className="empty-state"><span className="spinner"/> {t("جارٍ تحميل المعاينة...")}</div>}
    </main> : !id ? <Catalog identity={identity} onOpen={openSession}/> : <main className="session-content wrap">
      <div className="breadcrumb"><Compass/>{t("المحاكاة")}<ChevronLeft/>{session?.simulation.titleAr ? t(session.simulation.titleAr) : t("الجلسة")}</div>
      {error && <div className="alert" role="alert">{t(error)}<button className="icon-button" aria-label={t("إغلاق")} onClick={() => setError("")}><X/></button></div>}
      {loading && !session && <div className="empty-state"><span className="spinner"/> {t("جارٍ تحميل الجلسة...")}</div>}
      {!loading && !session && error && <div className="empty-state"><button className="primary" onClick={() => setRefreshKey((n) => n + 1)}>{t("إعادة المحاولة")}<ArrowLeft/></button></div>}
      {session && step === "discover" && <DiscoveryView id={id} identity={identity} roleAr={session.simulation.roleAr} scenarioSlug={session.simulation.slug} data={discovery} facts={facts} loading={loading && !discovery} error={error} onRefresh={refreshData} onNext={() => void goto("decide")}/>}
      {session && step === "decide" && <DecisionView id={id} identity={identity} data={decision} discovery={discovery} facts={facts} loading={loading && !decision} onBack={() => void goto("discover")} onSaved={refreshData}/>}
      {session && step === "review" && <ReviewView id={id} identity={identity} data={review} decision={decision} facts={facts} loading={reviewLoading} error={reviewError} onRefresh={refreshData} onNext={() => void goto("result")} onRevise={() => void goto("decide")}/>}
      {session && step === "result" && <ResultView id={id} identity={identity} data={result} loading={resultLoading} error={resultError} onRefresh={refreshData}/>}
      {step && <StepFooter step={step} decisionLabel={session.simulation.stepLabelAr}/>}
    </main>}
  </div>;
}

createRoot(document.getElementById("root")!).render(<SimulationApp/>);
