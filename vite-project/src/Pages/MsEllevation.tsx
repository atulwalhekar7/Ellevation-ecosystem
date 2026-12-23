import { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import banner2 from "../assets/banner2.avif";
import LogoDark from "../assets/ms-ellevation-darkmode-logo.png";
import LogoLight from "../assets/Ms-Ellevation-whitemode-logo.png";
import { submitEnquiry } from "../Emailjs/submitEnquiry"; 
import aboutImage from "../assets/aboutimg1.jpeg";
import { submitRegistration } from "../Emailjs/submitRegistration";
import EventBanner from "../assets/Ms Ellevation/_74A8938.jpg"
import CommunityBanner from "../assets/Ms Ellevation/AdobeStock_815713436.jpeg"
import ProgramBanner from "../assets/Ms Ellevation/Programs.jpeg"
import homeImage from "../assets/Ms Ellevation/Home Banner.jpeg";
import homeImage2 from "../assets/Ms Ellevation/AdobeStock_497266942.jpeg";
import homeImage3 from "../assets/Ms Ellevation/AdobeStock_589576704.jpeg";
import homeImage4 from "../assets/Ms Ellevation/AdobeStock_1271539281.jpeg";
import { EVENTS, EVENT_CATEGORIES, EVENT_CTA } from "./EventsData";
import UpcomingEventsCarousel from "../Components/UpcomingEventsCarousel";
import type { EventItem, EventCategory } from "./EventsData";
import EventInterestModal from "./EventInterestModal";
import EVENT_IMAGE_1 from "../assets/EventImg/Ellevation Networking Event.png";
import EVENT_IMAGE_2 from "../assets/_74A8820.jpg";
// Ms page: Ms events + joint events (Hub-only events hide)
const MS_EVENTS = EVENTS.filter(e => e.brand.includes("Ms. Ellevation"));
const CARD_IMAGES: Record<string, string> = {
  "village-exchange-2027-01-15": EVENT_IMAGE_1,   // ← apni real id
  "i-am-wow-2027-03-27": EVENT_IMAGE_2,   // ← apni real id
};
// ─── Types ───────────────────────────────────────────────────────────────────
type Page = "home" | "about" | "journey" | "programs" | "membership" | "events" | "stories" | "join" | "register";
type MembershipTier = "DISCOVER" | "RISE" | "ELEVATE" | "LEGACY";

// `nav` accepts an optional membership tier so the Membership page can send
// people to the Join form with the right tab already selected.
type NavFn = (p: Page, tier?: string) => void;

interface FormData {
  interest: string;
  firstName: string; lastName: string; email: string; phone: string;
  location: string; profession: string; referral: string; goals: string; agree: boolean;
}
interface FormErrors {
  interest?: string;
  firstName?: string; lastName?: string; email?: string; phone?: string;
  location?: string; profession?: string; referral?: string; goals?: string; agree?: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────
const NAV_LINKS: { label: string; page: Page }[] = [
  { label: "Home", page: "home" },
  { label: "About", page: "about" },
  { label: "Your Journey", page: "journey" },
  { label: "Programs", page: "programs" },
  { label: "Our Community", page: "membership" },
  { label: "Events", page: "events" },
  { label: "Stories", page: "stories" },
  { label: "Start Your Journey", page: "join" },
];
//service Id :service_ux9vfej
//Template ID : template_oczchp4
//Public Key: Pu2wZN2ERnHjdboLI

// ✅ Toggle for the "She Did It. So Can You." transformational-stories teaser
// that lives at the bottom of the About page. Content + markup are left in
// place exactly as they were — this just keeps it out of the rendered page
// until we decide together whether/where to bring it back.
const SHOW_STORIES_TEASER = false;

// ─── SEO: per-page <title> and meta description ─────────────────────────────
// Applied via useEffect in the root component whenever `page` changes.
const PAGE_META: Record<Page, { title: string; description: string }> = {
 home: {
  title: "Ms. Ellevation | A Space for Women, By Women",
  description:
    "Ms. Ellevation supports women and young women to discover their voice, strengthen their identity, build confidence, and lead with purpose and impact, with a special passion for CALD women and young women.",
},
  about: {
    title: "About Us | Ms. Ellevation",
    description:
      "Learn about Ms. Ellevation's story, vision, mission and values — a community dedicated to empowering women through identity, confidence, leadership and impact.",
  },
  journey: {
    title: "Your Journey | Every Rise Has a Path. | Ms. Ellevation",
    description:
      "Discover the Ms. Ellevation journey — a pathway through Identity, Confidence and Leadership designed to help every woman grow with purpose.",
  },
  programs: {
    title: "Our Programs | Ms. Ellevation",
    description:
      "Explore Ms. Ellevation's programs and workshops designed to help women build confidence, strengthen identity, develop leadership and connect with community.",
  },
  membership: {
    title: "Our Community | Discover, Rise, Elevate, Legacy | Ms. Ellevation",
    description:
      "Explore the Ms. Ellevation community — Discover, Rise, Elevate and Legacy — designed to help women move from self-discovery to leadership and lasting impact.",
  },
  events: {
    title: "Events | Ms. Ellevation",
    description:
      "Join upcoming Ms. Ellevation events, workshops and gatherings designed for connection, growth and leadership.",
  },
  stories: {
    title: "Transformational Stories | Ms. Ellevation",
    description:
      "Read real stories of transformation from women whose lives have been changed through the Ms. Ellevation community.",
  },
   join: {
    title: "Join the Community | Ellevation",
    description:
      "New to the Ellevation family? Discover how we bring together individuals, families, communities, businesses, organisations and partners to create opportunities for connection, collaboration, growth and positive change.",
  },
  register: {
    title: "Program Registration | Ms. Ellevation",
    description:
      "Register your interest in a Ms. Ellevation program. Registrations help us run more sessions based on demand.",
  },
};

const HOME_SLIDES = [homeImage, homeImage2, homeImage3, homeImage4];

const BANNER_IMAGES = {
  
  home: homeImage,
  about: aboutImage,      // circle of hands — community & sisterhood
  journey: "https://images.unsplash.com/photo-1607748838605-ebcbe8f15772?auto=format&fit=crop&w=1920&q=80",    // group on steps — path & progression
  programs: ProgramBanner,   // women together — programs & growth
  membership: CommunityBanner, // women collaborating — membership community
 events: EventBanner, 
   stories: "https://images.unsplash.com/photo-1621973856220-29115d9b5d29?auto=format&fit=crop&w=1920&q=80",    // women sitting together — intimate storytelling
  join: "https://images.unsplash.com/photo-1637072103875-1b29a09d9c91?auto=format&fit=crop&w=1920&q=80",       // group of women — joining the community
};

const TIERS: MembershipTier[] = ["DISCOVER", "RISE", "ELEVATE", "LEGACY"];
const TIER_META: Record<MembershipTier, { label: string; tagline: string; color: string }> = {
  DISCOVER: { label: "Discover", tagline: "Confidence & Connection — build confidence, connection and clarity.", color: "#4B1E56" },
  RISE:     { label: "Rise",     tagline: "Leadership & Growth — develop leadership, visibility and influence.", color: "#662369" },
  ELEVATE:  { label: "Elevate",  tagline: "Influence & Legacy — create meaningful impact across the wider Ellevation ecosystem.",  color: "#6b2f7a" },
  LEGACY:   { label: "Legacy",   tagline: "Leadership • Influence • Legacy — create opportunities, support others and build lasting community impact.", color: "#3a1a48" },
};
const REFERRAL_OPTIONS = ["Social Media","Friend or Colleague","Event","Search Engine","Press / Media","Other"];
const INTEREST_OPTIONS = [
  "Join Ellevation Hub",
  "Join Ms Ellevation",
  "Attend an Event or Program",
  "Volunteer with Ellevation",
  "Partner with Us",
  "Sponsor an Initiative or Event",
  "Business or Organisation Enquiry",
  "Collaboration Opportunity",
  "Learn More About Ellevation",
  "General Enquiry",
];

const emptyForm = (interest = ""): FormData => ({
  interest, firstName:"", lastName:"", email:"", phone:"", location:"",
  profession:"", referral:"", goals:"", agree:true,
});
function validateForm(data: FormData): FormErrors {
  const e: FormErrors = {};
  if (!data.interest) e.interest = "Please tell us what brings you to Ellevation.";
  if (!data.firstName.trim()) e.firstName = "First name is required.";
  if (!data.lastName.trim())  e.lastName  = "Last name is required.";
  if (!data.email.trim()) e.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = "Enter a valid email address.";
  if (data.phone && !/^\+?[\d\s\-().]{7,}$/.test(data.phone)) e.phone = "Enter a valid phone number.";
  if (!data.location.trim())   e.location   = "City, State, Country is required.";
  if (!data.profession.trim()) e.profession = "Profession / Industry / Organisation is required.";
  if (!data.referral) e.referral = "Please select how you heard about us.";
  if (!data.goals.trim()) e.goals = "Please tell us how we can help.";
  if (!data.agree) e.agree = "You must agree to the Privacy Policy and Terms.";
  return e;
}

// ─── Navbar ──────────────────────────────────────────────────────────────────
function Navbar({ current, nav }: { current: Page; nav: NavFn }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  const routerNavigate = useNavigate(); // ✅ react-router navigation (same tab)

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  // close mobile menu whenever the active page changes
  useEffect(() => { setMenuOpen(false); }, [current]);

  // The navbar is `position: fixed`, so measure its real height (including the
  // expanded mobile dropdown) and publish it as --nav-height for page content.
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;

    const setVar = () => {
      document.documentElement.style.setProperty("--nav-height", `${el.offsetHeight}px`);
    };

    setVar();

    const ro = new ResizeObserver(setVar);
    ro.observe(el);
    window.addEventListener("resize", setVar);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", setVar);
    };
  }, [menuOpen, current]);

  const goHome = () => { routerNavigate("/"); setMenuOpen(false); };
  const goPage = (p: Page) => { nav(p); setMenuOpen(false); };

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    }
    return "light";
  });

  useEffect(() => {
    const target = document.documentElement;
    setTheme(target.getAttribute("data-theme") === "dark" ? "dark" : "light");

    const observer = new MutationObserver(() => {
      setTheme(target.getAttribute("data-theme") === "dark" ? "dark" : "light");
    });
    observer.observe(target, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);


  return (
    <div className="ms-nav-row" ref={rowRef}>
      <nav className={`ms-nav ${scrolled ? "ms-nav-scrolled" : ""}`}>
        {/* Back to Home */}
        <button onClick={goHome} className="ns-back-home" aria-label="Back to home">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path d="M19 12H5M5 12l7-7M5 12l7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Back to Home</span>
        </button>

        {/* Logo */}
        <img
          src={theme === "dark" ? LogoDark : LogoLight}
          alt="Ellevation Logo"
          onClick={() => goPage("home")}
          className="ns-logo"
        />

        {/* Desktop nav links */}
        <div className="ns-links-desktop">
          {NAV_LINKS.map(({ label, page }) => (
            <button
              key={page}
              onClick={() => goPage(page)}
              className={`ns-link ${current === page ? "active" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Mobile hamburger toggle */}
        <button
          className={`ns-menu-toggle ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span /><span /><span />
        </button>
      </nav>

      {/* Mobile dropdown menu */}
      <div className={`ns-mobile-menu ${menuOpen ? "open" : ""}`}>
        {NAV_LINKS.map(({ label, page }) => (
          <button
            key={page}
            onClick={() => goPage(page)}
            className={`ns-mobile-link ${current === page ? "active" : ""}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SHARED SECTION COMPONENTS
// Reused across About / Programs / Your Journey, which all share the same
// Story → Identity → Confidence → Leadership → Impact framework, the same
// "whole woman" focus icons, "who this is for" style lists, and the same
// closing call-to-action treatment. Centralising them keeps copy edits easy.
// ═══════════════════════════════════════════════════════════════════════════

const JOURNEY_FRAMEWORK = [
  { title: "Story",      desc: "Every woman's journey matters." },
  { title: "Identity",   desc: "Know who you are and where you are going." },
  { title: "Confidence", desc: "Believe in your strengths and potential." },
  { title: "Leadership", desc: "Lead yourself and inspire others." },
  { title: "Impact",     desc: "Create positive change in your life and community." },
];
const ABOUT_FRAMEWORK = [
  { title: "Identity",   desc: "Identity helps women understand who they are." },
  { title: "Voice",      desc: "Voice helps women share their story and lived experience." },
  { title: "Confidence", desc: "Confidence helps women believe in their strengths and potential." },
  { title: "Leadership", desc: "Leadership empowers women to influence, contribute, and create change." },
  { title: "Impact",     desc: "Impact is the positive difference women make in their lives, families, workplaces, and communities." },
];
function JourneyFrameworkStrip({ steps = JOURNEY_FRAMEWORK, note }: { steps?: { title: string; desc: string }[]; note?: string }) {
  return (
    <section className="jf-strip">
      <div className="jf-inner">
        <p className="jf-path">{steps.map(s => s.title).join(" → ")}</p>
        {note && <p className="focus-note" style={{ textAlign: "center", marginBottom: 28 }}>{note}</p>}
        <div className="jf-grid">
          {steps.map(s => (
            <div key={s.title} className="jf-card">
              <h4 className="jf-card-title">{s.title}</h4>
              <p className="jf-card-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function IconTagsRow({ items }: { items: { icon: string; label: string }[] }) {
  return (
    <div className="icon-tags-row">
      {items.map(t => (
        <div key={t.label} className="icon-tag">
          <span className="icon-tag-icon">{t.icon}</span>
          <span className="icon-tag-label">{t.label}</span>
        </div>
      ))}
    </div>
  );
}

function BulletListSection({
  eyebrow, title, items, note,
}: { eyebrow?: string; title: string; items: string[]; note?: string }) {
  return (
    <section className="bullet-section">
      <div className="bullet-inner">
        {eyebrow && <p className="bullet-eyebrow">{eyebrow}</p>}
        <h2 className="bullet-title">{title}</h2>
        <ul className="bullet-list">
          {items.map(i => <li key={i}>{i}</li>)}
        </ul>
        {note && <p className="bullet-note">{note}</p>}
      </div>
    </section>
  );
}

interface CtaButton { label: string; page: Page; variant?: "solid" | "outline"; tier?: string; }
function ClosingCtaSection({
  eyebrow, title, body, buttons, nav,
}: { eyebrow?: string; title: string; body?: string; buttons: CtaButton[]; nav: NavFn }) {
  return (
    <section className="closing-cta">
      <div className="closing-cta-bg" />
      <div className="closing-cta-inner">
        {eyebrow && <p className="closing-cta-eyebrow">{eyebrow}</p>}
        <h2 className="closing-cta-title">{title}</h2>
        {body && <p className="closing-cta-body">{body}</p>}
        <div className="closing-cta-btns">
          {buttons.map(b => (
            <button
              key={b.label}
              className={b.variant === "outline" ? "closing-btn-outline" : "closing-btn-solid"}
              onClick={() => nav(b.page, b.tier)}
            >{b.label}</button>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({ nav }: { nav: NavFn }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setSlide(s => (s + 1) % HOME_SLIDES.length);
    }, 2000);
    return () => clearInterval(id);
  }, [paused]);

  return (
    <div
      className="hp-page"
      style={hp.page}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slider backgrounds (crossfade) */}
      {HOME_SLIDES.map((src, i) => (
        <div
          key={i}
          style={{
            ...hp.bgGrad,
            background: `linear-gradient(135deg, rgba(75,30,86,0.82) 0%, rgba(122,40,120,0.72) 55%, rgba(200,70,140,0.60) 100%), url('${src}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: i === slide ? 1 : 0,
            transition: "opacity 1.2s ease-in-out",
             position: "absolute", inset: 0,
  zIndex: 0,
          }}
        />
      ))}

      <div style={hp.blobTL} />
      <div style={hp.blobBR} />

      <div className="hp-grid" style={hp.grid}>
        <div style={hp.left}>
          <p className="hp-eyebrow" style={hp.eyebrow}>A Space for Women, By Women</p>
          <h1 className="hp-headline" style={hp.headline}>
            When Women Rise, Communities Rise.
          </h1>
          <p className="hp-sub" style={hp.sub}>
            Supporting women and young women to discover their voice, strengthen their identity, build confidence, and lead with purpose and impact.
          </p>
          <p className="hp-sub" style={hp.sub}>
            We are especially passionate about supporting culturally and linguistically diverse (CALD) women and young women while welcoming all women who desire growth, connection, leadership, and meaningful community.
          </p>
          <div className="hp-btn-row" style={hp.btnRow}>
            <button style={hp.btnPrimary} onClick={() => nav("join")}>START YOUR JOURNEY</button>
            <button style={hp.btnSecondary} onClick={() => nav("membership")}>JOIN OUR COMMUNITY</button>
          </div>

          {/* Dots */}
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            {HOME_SLIDES.map((_, i) => (
              <button
                key={i}
                className="hp-carousel-dot"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setSlide(i)}
                style={{
                  width: i === slide ? 28 : 10,
                  height: 10,
                  borderRadius: 100,
                  border: "none",
                  padding: 0,
                  background: i === slide ? "#D7B264" : "rgba(255,255,255,0.4)",
                  transition: "all 0.3s ease",
                }}
              />
            ))}
          </div>
        </div>

        <div className="hp-card" style={hp.card}>
          <p className="hp-card-desc" style={hp.cardDesc}>Find Your Place. Find Your Voice. Lead With Purpose.</p>
          <div style={hp.cardFeatures}>
            {HOME_CARD_FEATURES.map(label => (
              <div key={label} className="hub-feat" style={hp.feat}><span style={hp.check}>✓</span>{label}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const HOME_CARD_FEATURES = [
  "Find your voice",
  "Strengthen your identity",
  "Build your confidence",
  "Lead with purpose",
  "Prioritise your wellbeing",
  "Connect with community",
];
const hp: Record<string, React.CSSProperties> = {
  page: { position: "relative", overflow: "hidden", minHeight: "85vh", display: "flex", alignItems: "center", padding: "60px 48px" },
  bgGrad: {
    position: "absolute", inset: 0,
    background: `linear-gradient(135deg, rgba(75,30,86,0.82) 0%, rgba(122,40,120,0.72) 55%, rgba(200,70,140,0.60) 100%), url('${BANNER_IMAGES.home}')`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    zIndex: 0,
  },
  blobTL: { position: "absolute", top: -120, left: -100, width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle,rgba(102,35,105,0.18) 0%,transparent 70%)", animation: "floatBlob 10s ease-in-out infinite", zIndex: 1 },
  blobBR: { position: "absolute", bottom: -100, right: -80, width: 420, height: 420, borderRadius: "50%", background: "radial-gradient(circle,rgba(26,10,46,0.1) 0%,transparent 70%)", animation: "floatBlob 13s ease-in-out infinite reverse", zIndex: 1 },
  grid: { position: "relative", zIndex: 2, display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 48, alignItems: "center", maxWidth: 1200, margin: "0 auto", width: "100%", animation: "fadeSlideUp 0.9s ease both" },
  left: { display: "flex", flexDirection: "column", gap: 24 },
  eyebrow: { fontFamily: "'Montserrat',sans-serif", fontSize: "14px", fontWeight: 700, letterSpacing: "0.22em", color: "#ffffff" },
  headline: { fontFamily: "'Astrid Regular', serif", fontSize: "clamp(36px,5vw,56px)", fontWeight: 700, color: "#ffffff", lineHeight: 1.1, margin: 0, letterSpacing: "-0.01em" },
  sub: { fontFamily: "'Montserrat',sans-serif", fontSize: "18px", fontWeight: 400, color: "#ffffff", lineHeight: 1.7, maxWidth: 480 },
  btnRow: { display: "flex", gap: 14, flexWrap: "wrap" as const },
  btnPrimary: { fontFamily: "'Montserrat',sans-serif", fontSize: "14px", fontWeight: 700, letterSpacing: "0.1em", padding: "14px 28px", borderRadius: 100, border: "none", background: "#D7B264", color: "#fff", cursor: "pointer", transition: "all 0.2s ease", boxShadow: "0 4px 20px rgba(215,35,143,0.35)" },
  btnSecondary: { fontFamily: "'Montserrat',sans-serif", fontSize: "14px", fontWeight: 700, letterSpacing: "0.1em", padding: "14px 28px", borderRadius: 100, border: "none", background: "#D7B264", color: "#ffffff", cursor: "pointer", transition: "all 0.2s ease" },
  card: { background: "rgba(255,255,255,0.85)", backdropFilter: "blur(20px)", borderRadius: 24, padding: "32px", boxShadow: "0 8px 48px rgba(26,10,46,0.08)", border: "1px solid rgba(255,255,255,0.7)" },
  cardDesc: { fontFamily: "'Astrid Regular',serif", fontSize: "18px", fontWeight: 500, color: "#1a0a2e", lineHeight: 1.4, marginBottom: 20 },
  cardFeatures: { display: "flex", flexDirection: "column", gap: 10 },
  feat: { fontFamily: "'Montserrat',sans-serif", fontSize: "18px", color: "#554866", display: "flex", alignItems: "center", gap: 10 },
  check: { color: "#4B1E56", fontWeight: 700 },
  cardNote: { fontFamily: "'Montserrat',sans-serif", fontSize: "18px", fontStyle: "italic", color: "#4B1E56", marginTop: 16, lineHeight: 1.6 },
};

/* ══════════════════════════════════════════════
   HOME — SECTION 2 — "Why We Exist"
   ══════════════════════════════════════════════ */
function ImpactStatementSection() {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref} className="impact-section">
      <div className="impact-blob impact-blob-1" />
      <div className="impact-blob impact-blob-2" />

      <div className="impact-inner">
        <p
          className="impact-eyebrow"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(16px)",
            transition: "opacity 0.6s ease, transform 0.6s ease",
          }}
        >
          Why We Exist
        </p>

        <h2 className="impact-title">
          Her Potential. Her Impact.
        </h2>

        <div
          className="impact-glass-card"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(30px)",
            transition: "opacity 0.7s ease 0.25s, transform 0.7s ease 0.25s",
          }}
        >
        <h3 className="impact-card-title">
  Every woman carries a story, a voice, and untapped potential.
</h3>
<p className="impact-card-desc">
  Ms. Ellevation exists to create spaces where women and young women strengthen their identity, discover their voice, build confidence, and step into leadership with purpose.
</p>

<div className="impact-tags">
  {[
    { n: "Identity: ",   d: "Know who you are.",         i: "✦" },
    { n: "Voice: ",      d: "Own your story.",           i: "◈" },
    { n: "Confidence: ", d: "Believe in your potential.", i: "❀" },
    { n: "Leadership: ", d: "Create positive impact.",   i: "✧" },
  ].map((tag) => (
    <div key={tag.n} className="impact-tag">
      <span className="impact-tag-icon">{tag.i}</span>
      <span>
        <span className="impact-tag-name">{tag.n}</span>
        <span className="impact-tag-desc">{tag.d}</span>
      </span>
    </div>
  ))}
</div>
<p className="impact-path">Identity • Voice • Confidence • Leadership</p>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   HOME — SECTION 3 — "You Don't Have to Walk the
   Journey Alone" (community section, anchored so
   the hero's "Join Our Community" button can jump
   straight to it)
   ══════════════════════════════════════════════ */
function CommunitySection({ nav }: { nav: NavFn }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="community-section" ref={ref} className="welcome-section">
      <div className="welcome-grid">
        {/* LEFT — text */}
        <div
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.7s ease, transform 0.7s ease",
          }}
        >
          <p className="welcome-eyebrow">Community</p>
          <h2 className="welcome-title">
            You Don't Have to Walk the Journey Alone
          </h2>
        <p className="welcome-desc" style={{ marginBottom: 16 }}>
  Become part of a supportive community of women committed to growth, leadership, wellbeing, and meaningful connection.
</p>
<p className="welcome-desc">
  Whether you are finding your voice, rebuilding confidence, navigating change, or pursuing new opportunities, there is a place for you here.
</p>

          <button onClick={() => nav("programs")} className="welcome-cta">
            Explore Our Programs
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* RIGHT — image with floating brand badge */}
        <div
          className="welcome-image-wrap"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.7s ease 0.15s, transform 0.7s ease 0.15s",
          }}
        >
          <div className="welcome-image-frame">
            <img
              src={banner2}
              alt="Ms. Ellevation community"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = "none";
                const parent = target.parentElement;
                if (parent && !parent.querySelector(".welcome-fallback")) {
                  const fb = document.createElement("div");
                  fb.className = "welcome-fallback";
                  fb.style.cssText =
                    "width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#ede7f5 0%,#f6f3fa 100%);font-family:'Astrid Regular',serif;font-size:26px;font-weight:600;color:#662369;text-align:center;padding:24px;";
                  fb.textContent = "Ms. Ellevation";
                  parent.appendChild(fb);
                }
              }}
            />
          </div>

          <div className="welcome-badge">
            <div className="welcome-badge-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 2l1.8 5.6H20l-4.6 3.4 1.8 5.6L12 13.2 6.8 16.6l1.8-5.6L4 8h6.2z" fill="#4B1E56" />
              </svg>
            </div>
            <div>
              <p className="welcome-badge-title">Ms. Ellevation</p>
              <p className="welcome-badge-sub">A space for women, by women</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   HOME — SECTION 4 — "Supporting Every Step of
   the Journey" (pathways)
   ══════════════════════════════════════════════ */
const PATHWAYS = [
  { title: "Leadership Development", desc: "Building confidence, leadership capability, influence, and personal growth." },
  { title: "Community & Connection", desc: "Creating meaningful relationships, belonging, encouragement, and support." },
  { title: "Personal Growth",        desc: "Strengthening identity, wellbeing, self-belief, and resilience." },
  { title: "Events & Experiences",   desc: "Learn, connect, grow, and be inspired alongside a community of women." },
];

function PathwaysSection() {
  return (
    <section className="pathways-section">
      <div className="pathways-inner">
        <p className="pathways-eyebrow">Pathways</p>
        <h2 className="pathways-title">Supporting Every Step of the Journey</h2>
        <div className="pathways-grid">
          {PATHWAYS.map(p => (
            <div key={p.title} className="pathways-card">
              <h3 className="pathways-card-title">{p.title}</h3>
              <p className="pathways-card-desc">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── ABOUT PAGE ───────────────────────────────────────────────────────────────
const OUR_VALUES = [
  { title: "Empowerment", desc: "We equip women with the tools, knowledge, and confidence to achieve their potential." },
  { title: "Inclusivity", desc: "We celebrate diverse backgrounds, experiences, and voices while creating spaces of belonging." },
  { title: "Resilience",  desc: "We foster the courage and strength to navigate challenges and continue moving forward." },
  { title: "Integrity",   desc: "We lead with honesty, transparency, and authenticity." },
  { title: "Growth",      desc: "We champion lifelong personal and professional development." },
  { title: "Community",   desc: "We cultivate meaningful connection, support, and collective encouragement." },
];

const FOCUS_ITEMS = [
  { icon: "◈", label: "Find your voice" },
  { icon: "✦", label: "Own your identity" },
  { icon: "❀", label: "Build your confidence" },
  { icon: "✧", label: "Lead with purpose" },
  { icon: "♥", label: "Prioritise your wellbeing" },
{ icon: "✧", label: "Connect with community" },];

const WHO_WE_SUPPORT = [
  "Young Women (17–25)",
  "CALD Women",
  "Migrant & Refugee Women",
  "Emerging Leaders",
  "Women Navigating Life Transitions",
  "Women Seeking Confidence, Connection & Growth",
  "Women Looking for Community and Purpose",
];

function AboutPage({ nav }: { nav: NavFn }) {
  return (
    <div className="ab-page-root">
      <section className="ab-banner" style={ab.banner}>
        <div className="ab-banner-bg" style={ab.bannerBg} />
        <div style={{ position:"relative", zIndex:2, textAlign:"center", animation:"fadeSlideUp 0.8s cubic-bezier(.22,1,.36,1) both" }}>
          <p className="ab-eye" style={ab.bannerEye}>ABOUT MS. ELLEVATION</p>
          <h1 className="ab-banner-title" style={ab.bannerTitle}>More Than a Program.<br />A Community.</h1>
         <p className="ab-banner-sub" style={ab.bannerSub}>
  Ms. Ellevation is the women's pathway within the Ellevation ecosystem — a space for women, by women.
</p>
<p className="ab-banner-sub" style={{ ...ab.bannerSub, marginTop: 12 }}>
  We exist to help women and young women strengthen their identity, discover their voice,
  build confidence, and lead with purpose and impact.
</p>
<p className="ab-banner-sub" style={{ ...ab.bannerSub, marginTop: 12 }}>
  Because when women rise, communities rise.
</p>
          <div style={{ display:"flex", gap:14, justifyContent:"center", marginTop:32, flexWrap:"wrap" as const }}>
            <button style={ab.btnD} onClick={() => nav("join")}>START YOUR JOURNEY</button>
            <button className="ab-btn-outline" style={ab.btnL} onClick={() => nav("membership")}>JOIN OUR COMMUNITY</button>
          </div>
        </div>
      </section>

      {/* ── Our Story & Heart ── */}
      <section className="story-section">
        <div className="story-inner">
          <p className="story-eyebrow">Our Story &amp; Heart</p>
          <h2 className="story-title">Igniting Her Journey.</h2>
        <p className="story-subtitle">The Ms. Ellevation Difference</p>

<p className="story-p">
  Ms. Ellevation was born from lived experience and a deep understanding of the journeys many women navigate.
</p>
<p className="story-p">
  Our story is shaped by migration, overcoming adversity, rebuilding confidence, navigating life
  transitions, and creating opportunities where none previously existed.
</p>
<p className="story-p">
  These experiences continue to shape the heart of Ms. Ellevation and fuel our passion for creating
  spaces where women feel seen, supported, and empowered.
</p>
<p className="story-p">
  We understand that many women carry invisible challenges while building careers, raising families,
  starting businesses, navigating new cultures, pursuing education, and creating opportunities for
  future generations.
</p>
<p className="story-p story-p-strong">This is why Ms. Ellevation exists.</p>
<p className="story-p">
  We are especially passionate about supporting culturally and linguistically diverse (CALD) women and
  young women while welcoming all women who align with our values and desire growth, connection,
  leadership, and meaningful community.
</p>
        </div>
      </section>

      {/* ── The Ms. Ellevation Journey ── */}

{/* ── Built Around Four Foundations ── */}
<BulletListSection
  eyebrow="Ms. Ellevation"
  title="Built Around Four Foundations"
  items={[
    "Identity: Know who you are.",
    "Voice: Own your story.",
    "Confidence: Believe in your potential.",
    "Leadership: Create positive impact.",
  ]}
/>

{/* ── Framework strip ── */}
<JourneyFrameworkStrip steps={ABOUT_FRAMEWORK} note="Every woman's journey matters." />
      {/* ── Vision & Mission ── */}
      <section className="vm-section">
        <div className="vm-grid">
          <div className="vm-card">
            <p className="vm-eyebrow">Our Vision</p>
           <p className="vm-text">
  An Australia where women from all backgrounds and stages of life flourish with confidence,
  lead boldly, and create lasting impact in their families, workplaces, businesses, and communities.
</p>
          </div>
          <div className="vm-card">
            <p className="vm-eyebrow">Our Mission</p>
           <p className="vm-text" style={{ marginBottom: 14 }}>
  We empower women and young women to grow in confidence, identity, leadership, and influence,
  equipping them to flourish in their careers, businesses, communities, and lives.
</p>
<p className="vm-text">
  We are especially passionate about creating opportunities that support culturally and
  linguistically diverse (CALD) women and young women while welcoming all women who align with
  our values and desire meaningful growth, connection, and impact.
</p>
          </div>
        </div>
      </section>

      {/* ── Our Values ── */}
      <section className="values-section">
        <div className="values-inner">
          <p className="values-eyebrow">Our Values</p>
          <div className="values-grid">
            {OUR_VALUES.map(v => (
              <div key={v.title} className="values-card">
                <h3 className="values-card-title">{v.title}</h3>
                <p className="values-card-desc">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Our Focus ── */}
      <section className="focus-section">
        <div className="focus-inner">
          <p className="focus-eyebrow">Our Focus</p>
          <h2 className="focus-title">Supporting the Whole Woman</h2>
          <IconTagsRow items={FOCUS_ITEMS} />
          <p className="focus-note">
            Because lasting transformation happens when women are supported as whole individuals.
          </p>
        </div>
      </section>

      {/* ── One Mission. Two Pathways. ── */}
      <section className="pathway2-section">
        <div className="pathway2-inner">
          <p className="pathway2-eyebrow">One Mission. Two Pathways.</p>
          <div className="pathway2-grid">
            <div className="pathway2-card">
<h3 className="pathway2-card-title">Building the Woman</h3>
<p className="pathway2-card-desc" style={{ marginBottom: 14 }}>
  Ms. Ellevation supports women and young women to discover their voice, strengthen identity,
  build confidence, and lead with purpose and impact.
</p>
<p className="pathway2-card-desc" style={{ fontWeight: 600 }}>
  Identity • Voice • Confidence • Leadership • Wellbeing • Community
</p>
</div>
<div className="pathway2-card pathway2-card-dark">
  <h3 className="pathway2-card-title">Building the Ecosystem</h3>
  <p className="pathway2-card-desc" style={{ marginBottom: 14 }}>
    Through Ellevation Hub, women are connected to opportunities, partnerships, networks,
    visibility, and pathways for growth.
  </p>
  <p className="pathway2-card-desc" style={{ fontWeight: 600 }}>
    Confidence • Connection • Leadership • Visibility • Opportunity • Community Impact
  </p>
</div>
</div>
<p className="pathway2-note">
  Together they form one connected ecosystem where personal growth meets opportunity and impact.
</p>
        </div>
      </section>

      {/* ── Who We Support ── */}
      <BulletListSection title="Who We Support" items={WHO_WE_SUPPORT} />

      {/* ── (hidden for now) Transformational Stories teaser ──
           Left in place exactly as built — just not rendered until we
           decide together where it belongs on the page. */}
      {SHOW_STORIES_TEASER && (
        <section className="ab-stories-teaser" style={ab.storiesTeaser}>
          <div className="ab-stories-teaser-bg" style={ab.storiesTeaserBg} />
          <div style={{ position:"relative", zIndex:2, textAlign:"center" }}>
            <p style={ab.tEye}>— TRANSFORMATIONAL STORIES —</p>
            <h2 className="ab-t-title" style={ab.tTitle}>She Did It. So Can You.</h2>
            <p className="ab-t-sub" style={ab.tSub}>Real women, real transformations. Discover how Ms. Ellevation has changed lives.</p>
            <button style={ab.tBtn} onClick={() => nav("stories")}>READ THEIR STORIES</button>
          </div>
        </section>
      )}

      {/* ── Closing ── */}
      <ClosingCtaSection
        nav={nav}
        title="When Women Rise, Communities Rise."
body="Whether you are strengthening your confidence, discovering your voice, stepping into leadership, or looking for a community that understands your journey, there is a place for you here. Find Your Place. Find Your Voice. Lead With Purpose."        buttons={[
          { label: "START YOUR JOURNEY", page: "join" },
          { label: "JOIN OUR COMMUNITY", page: "membership", variant: "outline" },
        ]}
      />
    </div>
  );
}

const ab: Record<string, React.CSSProperties> = {
  banner: { position:"relative", overflow:"hidden", minHeight:420, display:"flex", alignItems:"center", justifyContent:"center", padding:"80px 48px" },
  bannerBg: {
    position:"absolute", inset:0,
    background:`linear-gradient(180deg, rgba(26,10,46,0.68) 0%, rgba(75,30,86,0.75) 100%), url('${BANNER_IMAGES.about}') center/cover no-repeat`,
    zIndex:0
  },
  bannerEye: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.25em", color:"#EFBF68", marginBottom:16 },
  bannerTitle: { fontFamily:"'Astrid Regular', serif", fontSize:"clamp(36px,5vw,56px)", fontWeight:700, color:"#ffffff", lineHeight:1.15, marginBottom:20, textShadow:"0 2px 24px rgba(0,0,0,0.35)" },
  bannerSub: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:300, color:"rgba(255,255,255,0.9)", lineHeight:1.7, maxWidth:640, margin:"0 auto" },
  btnD: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.1em", padding:"13px 28px", borderRadius:100, border:"none", background:"#D7B264", color:"#fff", cursor:"pointer", transition:"all 0.2s", boxShadow:"0 4px 20px rgba(0,0,0,0.35)" },
  btnL: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.1em", padding:"13px 28px", borderRadius:100, border:"1.5px solid rgba(255,255,255,0.6)", background:"transparent", color:"#ffffff", cursor:"pointer" },
  storiesTeaser: { position:"relative", overflow:"hidden", padding:"80px 48px", textAlign:"center" },
  storiesTeaserBg: { position:"absolute", inset:0, background:"linear-gradient(180deg, #f6f3fa 0%, #ede7f5 100%)", zIndex:0 },
  tEye: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.2em", color:"#662369", marginBottom:16, position:"relative", zIndex:1 },
  tTitle: { fontFamily:"'Astrid Regular', serif", fontSize:"clamp(36px,5vw,52px)", fontWeight:700, color:"#1a0a2e", marginBottom:16, position:"relative", zIndex:1 },
  tSub: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:300, color:"#443355", lineHeight:1.7, maxWidth:520, margin:"0 auto 32px", position:"relative", zIndex:1 },
  tBtn: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.1em", padding:"13px 32px", borderRadius:100, border:"2px solid #D7B264", background:"#D7B264", color:"#ffffff", cursor:"pointer", position:"relative", zIndex:1 },
};

// ─── YOUR JOURNEY PAGE ──────────────────────────────────────────────────────
const STAGES = [
  {
    num: "01", title: "Identity", heading: "Discover Who You Are",
    desc: "Before confidence can grow, women need space to reconnect with who they are, what they value, and what they want for their future.",
    outcomes: ["Clarity", "Self-Awareness", "Purpose"],
  },
  {
    num: "02", title: "Voice", heading: "Own Your Story",
    desc: "When women find their voice, they begin expressing themselves with confidence, communicating their needs, sharing their experiences, and stepping into opportunities with greater conviction.",
    outcomes: ["Expression", "Authenticity", "Courage"],
  },
  {
    num: "03", title: "Confidence", heading: "Believe In Your Potential",
    desc: "Confidence is not about being fearless. It is about trusting yourself enough to take the next step. As confidence grows, women begin embracing opportunities, recognising their strengths, and believing in what is possible.",
    outcomes: ["Self-Belief", "Resilience", "Growth"],
  },
  {
    num: "04", title: "Leadership", heading: "Create Impact",
    desc: "Leadership begins with leading yourself. From there, women influence positive change within their families, workplaces, businesses, and communities.",
    outcomes: ["Contribution", "Influence", "Impact"],
  },
];

const JOURNEY_FOCUS_ITEMS = [
  { icon: "◈", label: "Personal Growth" },
  { icon: "♥", label: "Wellbeing" },
  { icon: "✧", label: "Leadership" },
  { icon: "❀", label: "Community" },
  { icon: "✦", label: "Connection" },
  { icon: "◈", label: "Opportunity" },
];

const JOURNEY_WHO_FOR = [
  "Young Women (17–25)",
  "CALD Women",
  "Migrant & Refugee Women",
  "Emerging Leaders",
  "Women Navigating Life Transitions",
  "Women Seeking Confidence, Connection & Growth",
  "Women Looking for Community and Purpose",
];

function JourneyPage({ nav }: { nav: NavFn }) {
  return (
    <div className="jn-page-root">
      <section className="jn-banner" style={jn.banner}>
        <div className="jn-banner-bg" style={jn.bannerBg} />
        <div style={{ position:"relative", zIndex:2, textAlign:"center", animation:"fadeSlideUp 0.8s cubic-bezier(.22,1,.36,1) both" }}>
          <p className="jn-eye" style={jn.eye}>— YOUR JOURNEY —</p>
          <h1 className="jn-banner-title" style={jn.bannerTitle}>Every Rise Has a Path.</h1>
        <p className="jn-banner-sub" style={jn.bannerSub}>
  Every woman carries a story, a voice, and the potential for growth.
</p>
<p className="jn-banner-sub" style={jn.bannerSub}>
  Some women are discovering who they are. Some are rebuilding confidence. Some are stepping
  into leadership. Wherever you are in your journey, you do not have to walk it alone.
</p>
<p className="jn-banner-sub" style={jn.bannerSub}>
  At Ms. Ellevation, we create pathways that help women grow in identity, voice, confidence,
  and leadership while remaining connected to their values, culture, and lived experiences.
</p>
          <button style={jn.heroBtn} onClick={() => nav("join")}>START YOUR JOURNEY</button>
        </div>
      </section>

     <section className="story-section" style={{ paddingBottom: 24 }}>
  <div className="story-inner story-inner-narrow">
    <p className="story-eyebrow">The Journey</p>
    <h2 className="story-title" style={{ fontSize: "clamp(28px,4vw,40px)" }}>
      Identity → Voice → Confidence → Leadership → Impact
    </h2>
    <p className="story-p story-p-strong">Every journey begins with identity.</p>
    <p className="story-p">
      As women discover who they are, they find their voice, build confidence, step into
      leadership, and create lasting impact in their lives and communities.
    </p>
  </div>
</section>

      <section className="jn-stages" style={jn.stagesSection}>
        <div className="jn-stages-grid" style={jn.stagesGrid}>
          {STAGES.map((s) => (
            <div key={s.title} className="jn-stage-card" style={jn.stageCard}>
              <span className="jn-stage-num" style={jn.stageNum}>{s.num}</span>
              <h3 className="jn-stage-title" style={jn.stageTitle}>{s.title}</h3>
              <p className="jn-stage-heading">{s.heading}</p>
              <p className="jn-stage-desc" style={jn.stageDesc}>{s.desc}</p>
              <div className="jn-stage-outcomes">
                <span className="jn-stage-outcomes-label">Outcomes</span>
                <ul>
                  {s.outcomes.map(o => <li key={o}>{o}</li>)}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="focus-section">
        <div className="focus-inner">
          <p className="focus-eyebrow">What Makes This Journey Different?</p>
         <h2 className="focus-title">We Focus on the Whole Woman</h2>
<p className="focus-note" style={{ marginBottom: 20 }}>
  Because lasting transformation happens when women feel supported, connected, and empowered.
</p>
<p className="focus-note" style={{ marginBottom: 20 }}>
  At Ms. Ellevation, growth is not viewed as a single moment, achievement, or milestone. We
  recognise that confidence, leadership, and success are strengthened when women are supported
  in every area of life.
</p>
<p className="focus-note" style={{ marginBottom: 36 }}>
  That's why our approach goes beyond personal development to include wellbeing, connection,
  community, and meaningful opportunities for growth.
</p>
<h3 className="focus-title" style={{ fontSize: "clamp(22px,3vw,30px)", marginBottom: 24 }}>
  Supporting the Whole Woman
</h3>
<IconTagsRow items={JOURNEY_FOCUS_ITEMS} />
        </div>
      </section>

      <BulletListSection
        title="Who Is This For?"
        items={JOURNEY_WHO_FOR}
        note="No matter where you begin, there is a place for you here."
      />

      <ProgramCards nav={nav} />


      <ClosingCtaSection
        nav={nav}
      title="When Women Rise, Communities Rise."
body="Whether you are strengthening your confidence, discovering your voice, stepping into leadership, or looking for a community that understands your journey, there is a place for you here. Find Your Place. Find Your Voice. Lead With Purpose."  buttons={[
          { label: "START YOUR JOURNEY", page: "join" },
          { label: "JOIN OUR COMMUNITY", page: "membership", variant: "outline" },
        ]}
      />
    </div>
  );
}

const jn: Record<string, React.CSSProperties> = {
  banner: { position:"relative", overflow:"hidden", padding:"80px 48px 72px", textAlign:"center", minHeight:340, display:"flex", alignItems:"center", justifyContent:"center" },
  bannerBg: { position:"absolute", inset:0, background:`linear-gradient(180deg, rgba(26,10,46,0.68) 0%, rgba(75,30,86,0.75) 100%), url('${BANNER_IMAGES.journey}') center/cover no-repeat`, zIndex:0 },
  eye: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.25em", color:"#EFBF68", marginBottom:16, position:"relative", zIndex:1 },
  bannerTitle: { fontFamily:"'Astrid Regular', serif", fontSize:"clamp(36px,5vw,56px)", fontWeight:700, color:"#ffffff", marginBottom:16, position:"relative", zIndex:1, textShadow:"0 2px 24px rgba(0,0,0,0.35)" },
  bannerSub: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:300, color:"rgba(255,255,255,0.9)", lineHeight:1.75, maxWidth:620, margin:"0 auto 12px", position:"relative", zIndex:1 },
  heroBtn: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.1em", padding:"13px 28px", borderRadius:100, border:"none", background:"#D7B264", color:"#fff", cursor:"pointer", marginTop:24, position:"relative", zIndex:1, boxShadow:"0 4px 20px rgba(0,0,0,0.3)" },
  stagesSection: { padding:"32px 48px 80px", background:"#ffffff" },
stagesGrid: { display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:28, maxWidth:1080, margin:"0 auto" },  stageCard: { position:"relative", background:"rgba(255, 255, 255, 0.8)", backdropFilter:"blur(10px)", borderRadius:20, padding:"36px 28px", boxShadow:"0 4px 32px rgba(75,30,86,0.08)", border:"1px solid rgba(124, 92, 191, 0.15)" },
  stageNum: { fontFamily:"'Astrid Regular', serif", fontSize:"2.4rem", fontWeight:600, color:"#8a5a97", display:"block", marginBottom:12 },
  stageTitle: { fontFamily:"'Astrid Regular', serif", fontSize:"22px", fontWeight:600, color:"#1a0a2e", marginBottom:6 },
  stageDesc: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:300, color:"#554866", lineHeight:1.7 },
};

// ─── PROGRAMS PAGE ───────────────────────────────────────────────────────────
const PROGRAM_DIFFERENCE_POINTS = [
  "Strengthen their identity",
  "Discover their voice",
  "Build confidence",
  "Develop leadership",
  "Create lasting impact",
];

const PROGRAMS = [
  {
    tag: "Our Signature Program",
    title: "My Journey, My Future",
    desc: "A guided pathway helping women strengthen identity, build confidence, and create a vision for their future.",
    desc2: "Designed for women navigating change, new opportunities, personal growth, or life transitions, this program provides support, encouragement, and practical tools for moving forward with purpose.",
    label: "Focus Areas",
    items: ["Identity & Belonging","Confidence Building","Personal Growth","Goal Setting","Community Connection","Future Pathways"],
    icon: "path",
  },
  {
    tag: "Community Learning Series",
    title: "Empower Growth Workshops",
    desc: "A practical workshop series designed to support women at different stages of their personal and leadership journey.",
    desc2: "",
    label: "Topics May Include",
    items: ["Confident Communication","Building Confidence","Leadership Foundations","Financial Confidence","Career Confidence","Navigating Life in Australia","Wellbeing & Personal Growth"],
    icon: "spark",
  },
  {
    tag: "",
    title: "Community & Connection",
    desc: "A welcoming community where women connect, share experiences, build meaningful relationships, and grow together.",
    desc2: "Because transformation is strengthened through encouragement, connection, and belonging.",
    label: "Includes",
    items: ["Community Events","Sisterhood Circles","Guest Speakers","Networking Opportunities","Peer Support"],
    icon: "circle",
  },
];
const ECOSYSTEM_WOMAN = [
  "Discovering your voice",
  "Strengthening identity",
  "Building confidence",
  "Developing leadership",
  "Prioritising wellbeing",
  "Growing through community",
];
const ECOSYSTEM_OPPORTUNITY = [
  "Confidence",
  "Connection",
  "Leadership",
  "Visibility",
  "Opportunity",
  "Community Impact",
];
function ProgramIcon({ type }: { type: string }) {
  if (type === "path") {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M4 19c3-1 3-4 6-4s3 3 6 3 3-4 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="4" cy="19" r="1.6" fill="currentColor" />
        <circle cx="21" cy="13" r="1.6" fill="currentColor" />
      </svg>
    );
  }
  if (type === "spark") {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M12 3l1.8 5.6L19 10l-5.2 1.7L12 17l-1.8-5.3L5 10l5.2-1.4L12 3z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <circle cx="8.5" cy="9" r="2.6" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="8" r="2.1" stroke="currentColor" strokeWidth="2" />
      <path d="M3.5 19c.6-3 2.4-4.6 5-4.6s4.4 1.6 5 4.6M13.6 14.7c2.2.1 3.7 1.6 4.2 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function ProgramCards({ nav }: { nav: NavFn }) {
  return (
    <section className="pr-section" style={pr.section}>
      <div className="pr-grid" style={pr.grid}>
        {PROGRAMS.map((p, idx) => (
          <div key={p.title} className={`pr-card pr-card-${idx}`}>
            <div className="pr-card-glow" />
            <div className="pr-card-icon"><ProgramIcon type={p.icon} /></div>
        {p.tag && <span className="pr-card-tag">{p.tag}</span>}
<h3 className="pr-card-title">{p.title}</h3>
<p className="pr-card-body" style={p.desc2 ? { marginBottom: 12 } : undefined}>{p.desc}</p>
{p.desc2 && <p className="pr-card-body">{p.desc2}</p>}
            <p className="pr-card-label">{p.label}</p>
            <ul className="pr-list">
              {p.items.map(f => (
                <li key={f} className="pr-list-item">
                  <svg className="pr-list-check" width="13" height="13" viewBox="0 0 24 24" fill="none">
                    <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
            <button className="pr-book-btn" onClick={() => nav("register", p.title)}>
              REGISTER NOW
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
function ProgramsPage({ nav }: { nav: NavFn }) {
  return (
    <div className="pr-page-root">
      <section className="pr-banner" style={pr.banner}>
        <div className="pr-banner-bg" style={pr.bannerBg} />
        <div style={{ position:"relative", zIndex:2, textAlign:"center", animation:"fadeSlideUp 0.8s cubic-bezier(.22,1,.36,1) both" }}>
          <p className="pr-eye" style={pr.eye}>— OUR PROGRAMS —</p>
         <h1 className="pr-title" style={pr.title}>Programs Designed for Growth, Connection and Impact</h1>
<p className="pr-sub" style={pr.sub}>
  At Ms. Ellevation, we believe every woman has a story worth honouring.
</p>
<p className="pr-sub" style={pr.sub}>
  Our programs create safe and empowering spaces where women can strengthen their identity,
  discover their voice, build confidence, and step into leadership with purpose and impact.
</p>
<p className="pr-sub" style={pr.sub}>
  Through community, learning, and meaningful connections, we support women to grow
  personally, professionally, and within their communities.
</p>
          <button style={pr.heroBtn} onClick={() => nav("join")}>START YOUR JOURNEY</button>
        </div>
      </section>

      {/* The Ms. Ellevation Difference */}
      <section className="story-section" style={{ paddingBottom: 24 }}>
        <div className="story-inner">
          <p className="story-eyebrow">The Ms. Ellevation Difference</p>
          <h2 className="story-title" style={{ fontSize: "clamp(36px,5vw,52px)" }}>We Don't Believe Women Need Fixing.</h2>
        <p className="story-p">
  We believe women already carry strength, resilience, and potential within them.
</p>
<p className="story-p">
  Our role is to create the environment, community, and opportunities that help women
  recognise that strength, discover their voice, and create meaningful impact.
</p>
<p className="story-p story-p-strong">Every program, workshop, and experience is designed to help women:</p>
<ul className="story-inline-list">
            {PROGRAM_DIFFERENCE_POINTS.map(p => <li key={p}>{p}</li>)}
          </ul>
        </div>
      </section>

      {/* Our Framework */}
     {/* Our Framework */}
<div className="story-inner story-inner-narrow">
  <p className="story-framework-lead">Identity → Voice → Confidence → Leadership → Impact</p>
</div>
      {/* Programs */}
      <ProgramCards nav={nav} />

      {/* Ecosystem */}
      <section className="pathway2-section">
        <div className="pathway2-inner">
          <p className="pathway2-eyebrow">Programs Within the Ellevation Ecosystem</p>
          <div className="pathway2-grid">
            <div className="pathway2-card">
              <h3 className="pathway2-card-title">Building the Woman</h3>
              <p className="pathway2-card-desc" style={{ marginBottom: 14 }}>Ms. Ellevation focuses on:</p>
             <ul className="pathway2-list">
  {ECOSYSTEM_WOMAN.map(i => <li key={i}>{i}</li>)}
</ul>
<p className="pathway2-card-desc" style={{ fontWeight: 600, marginTop: 18 }}>
  Identity • Voice • Confidence • Leadership • Wellbeing • Community
</p>
</div>
<div className="pathway2-card pathway2-card-dark">
  <h3 className="pathway2-card-title">Building Opportunity</h3>
  <p className="pathway2-card-desc" style={{ marginBottom: 14 }}>Ellevation Hub focuses on:</p>
  <ul className="pathway2-list">
    {ECOSYSTEM_OPPORTUNITY.map(i => <li key={i}>{i}</li>)}
  </ul>
  <p className="pathway2-card-desc" style={{ fontWeight: 600, marginTop: 18 }}>
    Confidence • Connection • Leadership • Visibility • Opportunity • Community Impact
  </p>
</div>
</div>
<p className="pathway2-note">
  Together: one connected ecosystem where personal growth meets opportunity and impact.
</p>
</div>
</section>

      <ClosingCtaSection
        nav={nav}
        title="When Women Rise, Communities Rise."
body="Every program, workshop, and community experience is designed to help women discover their voice, strengthen their identity, build confidence, and step into leadership with purpose. Find Your Place. Find Your Voice. Lead With Purpose."        buttons={[
          { label: "START YOUR JOURNEY", page: "join" },
          { label: "JOIN OUR COMMUNITY", page: "membership", variant: "outline" },
        ]}
      />
    </div>
  );
}

const pr: Record<string, React.CSSProperties> = {
  banner: { position:"relative", overflow:"hidden", padding:"95px 85px 85px", textAlign:"center" },
  bannerBg: { position:"absolute", inset:0, background:`linear-gradient(180deg, rgba(26,10,46,0.68) 0%, rgba(75,30,86,0.75) 100%), url('${BANNER_IMAGES.programs}') center/cover no-repeat`, zIndex:0 },
  eye: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.2em", color:"#EFBF68", marginBottom:16, position:"relative", zIndex:1 },
  title: { fontFamily:"'Astrid Regular', serif", fontSize:"clamp(36px,5vw,56px)", fontWeight:700, color:"#ffffff", marginBottom:16, position:"relative", zIndex:1, textShadow:"0 2px 24px rgba(0,0,0,0.35)" },
  sub: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:300, color:"rgba(255,255,255,0.9)", lineHeight:1.7, position:"relative", zIndex:1, maxWidth:640, margin:"0 auto 10px" },
  heroBtn: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.1em", padding:"13px 28px", borderRadius:100, border:"none", background:"#D7B264", color:"#fff", cursor:"pointer", marginTop:20, position:"relative", zIndex:1, boxShadow:"0 4px 20px rgba(0,0,0,0.3)" },
  section: { padding:"32px 48px 96px", background:"#ffffff" },
  grid: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:28, maxWidth:1160, margin:"0 auto" },
};

// ─── MEMBERSHIP PAGE ─────────────────────────────────────────────────────────
interface MembershipPlan {
  key: MembershipTier;
  name: string;
  focus: string;
  annual: string;
  monthly: string;
  quote: string;
  popularWith: string[];
  included: string[];
  outcome: string;
}

const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    key: "DISCOVER",
    name: "Discover Membership",
    focus: "Confidence & Connection",
    annual: "$350",
    monthly: "$35",
    quote: "I want to invest in myself.",
popularWith: ["Young women (17-25)", "CALD women", "Women entrepreneurs", "Women rebuilding confidence", "Women navigating life transitions"],    included: [
      "Ms Ellevation community access",
      "Quarterly connection sessions",
      "Member newsletter",
      "Priority event registration",
      "Member event discounts",
      "Selected workshops and masterclasses",
      "Personal development resources",
      "Connection with like-minded women",
    ],
    outcome: "Build confidence, connection and clarity.",
  },
  {
    key: "RISE",
    name: "Rise Membership",
    focus: "Leadership & Growth",
    annual: "$650",
    monthly: "$60",
    quote: "I want to grow, contribute and create impact.",
    popularWith: ["Community-minded women", "Emerging leaders", "Professionals", "Women in business", "Women seeking leadership opportunities"],
    included: [
      "Everything in Discover",
      "Leadership development sessions",
      "Member spotlight opportunities",
      "Women's leadership networking events",
      "Volunteer opportunities",
      "Collaboration opportunities",
      "One complimentary event ticket annually",
      "Quarterly members-only networking sessions",
    ],
    outcome: "Develop leadership, visibility and influence.",
  },
  {
    key: "ELEVATE",
    name: "Elevate Membership",
    focus: "Influence & Legacy",
    annual: "$1,000",
    monthly: "$89",
    quote: "I want to lead, influence and create lasting impact.",
    popularWith: ["Established business owners", "Coaches and consultants", "Community leaders", "Industry professionals", "Women creating social impact", "Women seeking greater visibility and influence"],
    included: [
      "Everything in Rise",
      "Referral opportunities through Ellevation Hub",
      "Business listing opportunities on Ellevation Hub, up to 3 annually",
      "Speaker opportunities",
      "Business and community spotlight opportunities",
      "Access to experienced mentors and trainers",
      "Opportunity to become a mentor or facilitator",
      "VIP access to selected Ms Ellevation events",
      "20% discount on selected Ellevation Hub VIP events",
      "Quarterly Impact Networking Sessions",
      "Annual Ms Ellevation member gift",
      "Collaboration and sponsorship opportunities",
      "Selected Ellevation Hub Influence Member benefits",
    ],
    outcome: "Increase visibility, strengthen leadership and create meaningful impact across the wider Ellevation ecosystem.",
  },
  {
    key: "LEGACY",
    name: "Legacy Membership",
    focus: "Leadership • Influence • Legacy",
    annual: "$2,000",
    monthly: "$185",
    quote: "I want to create opportunities, influence change and leave a lasting legacy.",
    popularWith: [
      "Established business owners",
      "Senior professionals",
      "Industry and community leaders",
      "Experienced mentors and trainers",
      "Women leading organisations or initiatives",
      "Women seeking premium visibility and referral opportunities",
      "Women wanting to create opportunities for others",
    ],
    included: [
      "Everything in Elevate",
      "Priority Business Service List",
      "Priority referral consideration",
      "Premium business and member visibility",
      "Featured recognition opportunities",
      "Priority strategic introductions where relevant",
      "Strategic collaboration opportunities",
      "Exclusive leadership and legacy conversations",
      "Leadership roundtable invitations",
      "Legacy Member recognition",
      "Priority consideration for suitable speaking, mentoring and partnership opportunities",
    ],
    outcome: "Use experience, influence and leadership to create opportunities, support others and build lasting community impact.",
  },
];

// "—" means not included. Anything else is shown as-is (✓ renders as a check icon).
const MEMBERSHIP_COMPARISON: { feature: string; discover: string; rise: string; elevate: string; legacy: string; emphasis?: boolean }[] = [
  { feature: "Annual Fee",                         discover: "$350", rise: "$650", elevate: "$1,000", legacy: "$2,000", emphasis: true },
  { feature: "Monthly Option",                     discover: "$35",  rise: "$60",  elevate: "$89",    legacy: "$185",   emphasis: true },
  { feature: "Focus",                              discover: "Confidence & Connection", rise: "Leadership & Growth", elevate: "Influence & Legacy", legacy: "Leadership, Influence & Legacy", emphasis: true },
  { feature: "Community Access",                   discover: "✓", rise: "✓", elevate: "✓", legacy: "✓" },
  { feature: "Quarterly Connection Sessions",      discover: "✓", rise: "✓", elevate: "✓", legacy: "✓" },
  { feature: "Workshop Access",                    discover: "✓", rise: "✓", elevate: "✓", legacy: "✓" },
  { feature: "Leadership Development",             discover: "—", rise: "✓", elevate: "✓", legacy: "Priority" },
  { feature: "Member Spotlight",                   discover: "—", rise: "✓", elevate: "✓", legacy: "Premium" },
  { feature: "Networking Sessions",                discover: "—", rise: "Quarterly", elevate: "Quarterly Premium", legacy: "Leadership Roundtables" },
  { feature: "Complimentary Event Ticket",         discover: "—", rise: "1 per year", elevate: "VIP Opportunities", legacy: "Priority / VIP Opportunities" },
  { feature: "Mentor Access",                      discover: "—", rise: "—", elevate: "✓", legacy: "✓" },
  { feature: "Become Mentor / Trainer",            discover: "—", rise: "—", elevate: "✓", legacy: "Priority Consideration" },
  { feature: "Speaker Opportunities",              discover: "—", rise: "—", elevate: "✓", legacy: "Priority Consideration" },
  { feature: "Business Listing on Ellevation Hub", discover: "—", rise: "—", elevate: "Up to 3 annually", legacy: "Premium Visibility" },
  { feature: "Referral Opportunities",             discover: "—", rise: "—", elevate: "✓", legacy: "Priority Consideration" },
  { feature: "Priority Business Service List",     discover: "—", rise: "—", elevate: "—", legacy: "✓" },
  { feature: "VIP Ms Ellevation Event Access",     discover: "—", rise: "—", elevate: "✓", legacy: "Priority" },
  { feature: "Ellevation Hub Benefits",            discover: "—", rise: "—", elevate: "Selected Growth Benefits", legacy: "Enhanced Ecosystem Access" },
  { feature: "Annual Member Gift",                 discover: "—", rise: "—", elevate: "✓", legacy: "✓" },
  { feature: "Strategic Introductions",            discover: "—", rise: "—", elevate: "Selected", legacy: "Priority" },
  { feature: "Leadership Roundtables",             discover: "—", rise: "—", elevate: "—", legacy: "✓" },
  { feature: "Community Impact Contribution",      discover: "—", rise: "—", elevate: "7% of first referral invoice only", legacy: "5% of first referral invoice only" },
  { feature: "Outcome",                            discover: "Discover", rise: "Rise", elevate: "Elevate", legacy: "Legacy", emphasis: true },
];

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ComparisonCell({ value }: { value: string }) {
  if (value === "✓") {
    return <span className="mb-yes" aria-label="Included"><CheckIcon /></span>;
  }
  if (value === "—") {
    return <span className="mb-no" aria-label="Not included">—</span>;
  }
  return <span className="mb-text">{value}</span>;
}

function PlanGlyph({ index, size = 22 }: { index: number; size?: number }) {
  // 0 = Discover (compass), 1 = Rise (arrow up), 2 = Elevate (star), 3 = Legacy (diamond)
  if (index === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
        <path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" fill="currentColor" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 20V5M5.5 11.5L12 5l6.5 6.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2.8l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.7L12 2.8z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.5l8 7.5-8 11.5L4 10l8-7.5z" fill="currentColor" />
    </svg>
  );
}

// ─── Referral & Community Impact Framework (new, Elevate + Legacy) ──────────
// ─── Referral & Community Impact Framework (new, Elevate + Legacy) ──────────
function CommunityImpactSection() {
  return (
    <section className="mb-impact">
      <div className="mb-impact-inner">
        <p className="bullet-eyebrow">Referral &amp; Community Impact</p>
        <h2 className="bullet-title">Referral &amp; Community Impact Framework</h2>
        <p className="mb-impact-text">
          Elevate and Legacy members can access relevant opportunities linked to the Ellevation Hub referral pathway.
          A Community Impact Contribution applies only when an ecosystem-generated referral results in paid business,
          and is calculated on the first referral-generated invoice only. It does not apply to membership fees, future
          invoices or unrelated business revenue.
        </p>

        <div className="mb-table-wrap">
          <table className="mb-table mb-table-sm">
            <thead>
              <tr>
                <th scope="col" className="mb-th-feature">Tier</th>
                <th scope="col">Referral Pathway</th>
                <th scope="col">Community Impact Contribution</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Elevate</th>
                <td>Linked to relevant Ellevation Hub referral opportunities</td>
                <td>7% of first referral-generated invoice only</td>
              </tr>
              <tr>
                <th scope="row">Legacy</th>
                <td>Priority consideration for relevant referral opportunities</td>
                <td>5% of first referral-generated invoice only</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mb-impact-text" style={{ marginTop: 28 }}>
          <strong>Priority Business Service List:</strong> Legacy members receive priority visibility and referral
          consideration when community members seek trusted services, based on relevance, availability and community
          needs. Being listed does not guarantee referrals or paid work.
        </p>

        <div style={{ marginTop: 56 }}>
          <Accordion title="Why the Community Impact Contribution Matters">
            <p className="mb-impact-lead">A referral that creates opportunity can also create opportunity for someone else.</p>
            <p className="mb-impact-text">
              The Community Impact Contribution is designed to turn successful ecosystem referrals into shared community
              impact. When Ms Ellevation or Ellevation Hub connects a member to a new client and that referral becomes paid
              business, a small percentage of the first referral-generated invoice is reinvested into initiatives that help
              other women, emerging businesses and community ideas move forward.
            </p>

          <div className="mb-table-wrap">
  <table className="mb-table mb-table-sm">
    <thead>
      <tr>
        <th scope="col">What it means for the member</th>
        <th scope="col">Why it matters to the community</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>You only contribute when an ecosystem referral becomes paid business.</td>
        <td>A successful referral helps create a funding pool for future community opportunities.</td>
      </tr>
      <tr>
        <td>The percentage applies to the first referral-generated invoice only.</td>
        <td>Contributions can support emerging businesses, women-led ventures and community initiatives.</td>
      </tr>
      <tr>
        <td>It is not deducted from your membership fee or unrelated business income.</td>
        <td>The model allows members to grow while also helping others access opportunities.</td>
      </tr>
      <tr>
        <td>Future invoices from that referred client are not subject to the contribution.</td>
        <td>The contribution reinforces Ms Ellevation’s purpose of leadership, impact and creating pathways for others.</td>
      </tr>
    </tbody>
  </table>
</div>
            <div className="mb-outcome" style={{ marginTop: 28, textAlign: "left" }}>
              <span className="mb-outcome-label">The principle</span>
              <p className="mb-outcome-text">
                When the ecosystem helps create new business, part of that first successful transaction helps open a door for someone else.
              </p>
            </div>
          </Accordion>
        </div>

        <h3 className="mb-impact-sub">Community Impact Contribution Rates</h3>
        <div className="mb-table-wrap">
          <table className="mb-table mb-table-sm">
            <thead>
              <tr>
                <th scope="col" className="mb-th-feature">Tier</th>
                <th scope="col">Contribution</th>
                <th scope="col">Applies To</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Elevate</th>
                <td>7%</td>
                <td>First paid invoice arising from the successful ecosystem referral only</td>
              </tr>
              <tr>
                <th scope="row">Legacy</th>
                <td>5%</td>
                <td>First paid invoice arising from the successful ecosystem referral only</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mb-impact-text" style={{ marginTop: 28 }}>
          <strong>Where the contribution can help:</strong> future small-business support or grants, emerging
          entrepreneurs, women-led ventures, community initiatives, and opportunity programs for people with strong
          ideas who may need support, connections or investment pathways.
        </p>
        <p className="mb-impact-text">
          <strong>Important:</strong> Membership does not guarantee referrals. Referrals and Priority Business Service
          List consideration remain subject to relevance, availability and community needs.
        </p>
      </div>
    </section>
  );
}

function Accordion({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className={`acc-item ${open ? "open" : ""}`}>
      <button
        type="button"
        className="acc-head"
        id={`acc-btn-${slug}`}
        aria-expanded={open}
        aria-controls={`acc-panel-${slug}`}
        onClick={() => setOpen(o => !o)}
      >
        <span>{title}</span>
        <span className="acc-icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </span>
      </button>
      <div className="acc-panel" id={`acc-panel-${slug}`} role="region" aria-labelledby={`acc-btn-${slug}`}>
        <div className="acc-panel-inner">
          <div className="acc-body">{children}</div>
        </div>
      </div>
    </div>
  );
}

function MembershipPage({ nav }: { nav: NavFn }) {
  const [active, setActive] = useState(0);
  const plan = MEMBERSHIP_PLANS[active];
  const planName = (p: MembershipPlan) => p.name.replace(" Membership", "");

  return (
    <div className="mb-page-root">
      {/* ── Banner ── */}
      <section className="mb-banner" style={mb.banner}>
        <div className="mb-banner-bg" style={mb.bannerBg} />
        <div style={{ position:"relative", zIndex:2, textAlign:"center", animation:"fadeSlideUp 0.8s cubic-bezier(.22,1,.36,1) both" }}>
          <p className="mb-eye" style={mb.eye}>— MS ELLEVATION MEMBERSHIP PROGRAM —</p>
          <h1 className="mb-banner-title" style={mb.title}>Discover → Rise → Elevate → Legacy</h1>
          <p className="mb-pillars" style={mb.pillars}>Identity • Confidence • Leadership • Impact</p>
          <p className="mb-question" style={mb.question}>The question is: "Who am I becoming?"</p>
          <button style={mb.heroBtn} onClick={() => nav("join")}>START YOUR JOURNEY</button>
        </div>
      </section>

      {/* ── Philosophy ── */}
      <section className="story-section" style={{ paddingBottom: 56 }}>
        <div className="story-inner">
          <p className="story-eyebrow">Membership Philosophy</p>
          <h2 className="story-title" style={{ fontSize: "clamp(36px,5vw,52px)" }}>From Self-Discovery to Lasting Impact</h2>
          <p className="story-p">
            Ms Ellevation is a women-focused empowerment and leadership pathway supporting women and young women
            to grow in identity, confidence, wellbeing and leadership.
          </p>
          <p className="story-p">
            Through Discover → Rise → Elevate → Legacy, members progress from connection and personal growth to
            visibility, influence and lasting impact, with upper tiers connecting to wider opportunities across
            the Ellevation ecosystem.
          </p>
        </div>
      </section>

      {/* ── Plans (list on the left, details on the right) ── */}
      <section className="mb-plans" aria-label="Membership plans">
        <div className="mb-plans-head">
          <p className="bullet-eyebrow">Choose Your Path</p>
          <h2 className="bullet-title">Find the Membership That Fits Where You Are</h2>
        </div>

        <div className="mb-split">
          {/* LEFT — plan selector */}
          <div className="mb-list-col" role="tablist" aria-label="Membership plans" aria-orientation="vertical">
            {MEMBERSHIP_PLANS.map((p, idx) => (
              <button
                key={p.key}
                role="tab"
                id={`mb-tab-${p.key}`}
                aria-selected={idx === active}
                aria-controls="mb-panel"
                className={`mb-tab mb-tab-${idx} ${idx === active ? "active" : ""}`}
                onClick={() => setActive(idx)}
              >
                <span className="mb-tab-avatar"><PlanGlyph index={idx} /></span>
                <span className="mb-tab-text">
                  <span className="mb-tab-name">{planName(p)}</span>
                  <span className="mb-tab-sub">{p.focus}</span>
                </span>
                <span className="mb-tab-price">
                  <strong>{p.annual}</strong>
                  <small>per year</small>
                </span>
              </button>
            ))}
            <p className="mb-list-note">Prefer to pay monthly? Every plan has a monthly option.</p>
          </div>

          {/* RIGHT — selected plan details */}
          <article
            key={plan.key}
            id="mb-panel"
            role="tabpanel"
            aria-labelledby={`mb-tab-${plan.key}`}
            className={`mb-panel mb-panel-${active}`}
          >
            <div className="mb-panel-glow" />

            <div className="mb-panel-top">
              <div className="mb-arch">
                <div className="mb-arch-inner">
                  <span className="mb-arch-icon"><PlanGlyph index={active} size={26} /></span>
                  <span className="mb-arch-name">{planName(plan)}</span>
                  <span className="mb-arch-price">{plan.annual}</span>
                  <span className="mb-arch-unit">per year</span>
                  <span className="mb-arch-alt">or {plan.monthly} per month</span>
                </div>
              </div>

              <div className="mb-panel-body">
                <span className="mb-pill">{plan.focus}</span>
                <span className="mb-rule" />
                <h3 className="mb-panel-title">{plan.name}</h3>
                <p className="mb-panel-quote">"{plan.quote}"</p>

                <p className="mb-card-label">Popular With</p>
                <ul className="mb-chips">
                  {plan.popularWith.map(i => <li key={i}>{i}</li>)}
                </ul>

                <button className="mb-btn" onClick={() => nav("join", plan.key.toLowerCase())}>
                  JOIN {plan.key}
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="mb-panel-bottom">
              <p className="mb-card-label">What's Included</p>
              <ul className="mb-list">
                {plan.included.map((f, i) => (
                  <li key={f} className={`mb-list-item ${i === 0 && f.startsWith("Everything") ? "mb-list-item-lead" : ""}`}>
                    <span className="mb-list-check"><CheckIcon /></span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mb-outcome">
                <span className="mb-outcome-label">Outcome</span>
                <p className="mb-outcome-text">{plan.outcome}</p>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* ── How Hub + Ms Ellevation work together ── */}
     <section className="pathway2-section">
  <div className="pathway2-inner">
    <Accordion title="How Ellevation Hub and Ms Ellevation Work Together">
     <div className="pathway2-grid">
  <div className="pathway2-card">
    <h3 className="pathway2-card-title">Ms Ellevation</h3>
    <p className="pathway2-card-desc">
      Focuses on identity, confidence, wellbeing and leadership.
    </p>
  </div>
  <div className="pathway2-card pathway2-card-dark">
    <h3 className="pathway2-card-title">Ellevation Hub</h3>
    <p className="pathway2-card-desc">
      Focuses on opportunities, business visibility, employment, partnerships and community impact.
    </p>
  </div>
</div>
      <p className="pathway2-note">
        The Ellevation Membership creates a bridge between both ecosystems, allowing women to grow
        personally and then access wider opportunities through Ellevation Hub.
      </p>
    </Accordion>
  </div>
</section>

      {/* ── Comparison table ── */}
      <section className="mb-compare">
        <div className="mb-compare-inner">
          <p className="bullet-eyebrow">Discover • Rise • Elevate • Legacy</p>
          <h2 className="bullet-title">Ms Ellevation Membership Comparison</h2>
          <p className="story-framework-lead" style={{ marginBottom: 28 }}>Annual &amp; Monthly Membership Comparison</p>

          <div className="mb-table-wrap" role="region" aria-label="Membership comparison table" tabIndex={0}>
            <table className="mb-table">
              <thead>
                <tr>
                  <th scope="col" className="mb-th-feature">Feature</th>
                  <th scope="col">Discover</th>
                  <th scope="col">Rise</th>
                  <th scope="col">Elevate</th>
                  <th scope="col">Legacy</th>
                </tr>
              </thead>
              <tbody>
                {MEMBERSHIP_COMPARISON.map(r => (
                  <tr key={r.feature} className={r.emphasis ? "mb-row-strong" : ""}>
                    <th scope="row">{r.feature}</th>
                    <td><ComparisonCell value={r.discover} /></td>
                    <td><ComparisonCell value={r.rise} /></td>
                    <td><ComparisonCell value={r.elevate} /></td>
                    <td><ComparisonCell value={r.legacy} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mb-table-hint">Swipe sideways to see every plan on smaller screens.</p>
        </div>
      </section>

      {/* ── Referral & Community Impact Framework ── */}
      <CommunityImpactSection />

      <ClosingCtaSection
        nav={nav}
        eyebrow="Who am I becoming?"
        title="Your Membership Starts Here."
        body="Discover your confidence. Rise into leadership. Elevate your influence. Leave a lasting Legacy. Choose the membership that fits where you are today."
        buttons={[
          { label: "JOIN DISCOVER", page: "join", tier: "discover" },
          { label: "JOIN RISE", page: "join", tier: "rise", variant: "outline" },
          { label: "JOIN ELEVATE", page: "join", tier: "elevate", variant: "outline" },
          { label: "JOIN LEGACY", page: "join", tier: "legacy", variant: "outline" },
        ]}
      />
    </div>
  );
}

const mb: Record<string, React.CSSProperties> = {
  banner: { position:"relative", overflow:"hidden", padding:"90px 48px 80px", textAlign:"center", minHeight:"clamp(380px, 42vw, 520px)", display:"flex", alignItems:"center", justifyContent:"center" },
  bannerBg: { position:"absolute", inset:0, background:`linear-gradient(180deg, rgba(26,10,46,0.68) 0%, rgba(75,30,86,0.75) 100%), url('${BANNER_IMAGES.membership}') center/cover no-repeat #2d1740`, zIndex:0 },
  eye: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.2em", color:"#EFBF68", marginBottom:16, position:"relative", zIndex:1 },
  title: { fontFamily:"'Astrid Regular', serif", fontSize:"clamp(36px,5vw,56px)", fontWeight:700, color:"#ffffff", marginBottom:14, position:"relative", zIndex:1, textShadow:"0 2px 24px rgba(0,0,0,0.35)" },
  pillars: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:400, letterSpacing:"0.06em", color:"rgba(255,255,255,0.92)", marginBottom:10, position:"relative", zIndex:1 },
  question: { fontFamily:"'Astrid Regular', serif", fontSize:"1.2rem", fontStyle:"italic", color:"#EFBF68", maxWidth:620, margin:"0 auto", position:"relative", zIndex:1 },
  heroBtn: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.1em", padding:"13px 28px", borderRadius:100, border:"none", background:"#D7B264", color:"#fff", cursor:"pointer", marginTop:28, position:"relative", zIndex:1, boxShadow:"0 4px 20px rgba(0,0,0,0.3)" },
};

// ─── EVENTS PAGE ────────────────────────────────────────────────────────────
// ─── EVENTS PAGE ────────────────────────────────────────────────────────────

type EventsView = "grid" | "list";

/* Individual event page link (page to be built). Change here in one place. */
const eventHref = (e: EventItem) => `/events/${e.id}`;

const EvGridIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="7.5" height="7.5" rx="1.8" stroke="currentColor" strokeWidth="2" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8" stroke="currentColor" strokeWidth="2" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8" stroke="currentColor" strokeWidth="2" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8" stroke="currentColor" strokeWidth="2" />
  </svg>
);
const EvListIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M8 6h13M8 12h13M8 18h13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="3.8" cy="6" r="1.3" fill="currentColor" />
    <circle cx="3.8" cy="12" r="1.3" fill="currentColor" />
    <circle cx="3.8" cy="18" r="1.3" fill="currentColor" />
  </svg>
);

/* Event card: image → date → category → host → title → description → button → Explore Event */
function MsEventCard({ e, onRegister }: { e: EventItem; onRegister: (e: EventItem) => void }) {
  const [imgFailed, setImgFailed] = useState(false);
  return (
    <article className="msev-card">
      <a href={eventHref(e)} className="msev-img-wrap" tabIndex={-1} aria-hidden="true">
        {imgFailed ? (
          <span className="msev-img-fallback" />
        ) : (
      <img
  src={CARD_IMAGES[e.id] ?? e.image ?? EVENT_IMAGE_1}
  alt={e.imageAlt ?? `${e.title} — Ms. Ellevation event`}
  loading="lazy"
  className="msev-img"
  onError={() => setImgFailed(true)}
/>
        )}
      </a>
      <div className="msev-body">
        <span className="msev-date">{e.date}</span>
        <span className="msev-cat">{e.category}</span>
        <span className="msev-brand">{e.brand}</span>
        <h3 className="msev-title"><a href={eventHref(e)}>{e.title}</a></h3>
        <p className="msev-desc">{e.desc}</p>
      <div className="msev-actions">
  {e.ticketUrl ? (
    <a
      href={e.ticketUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="msev-btn"
    >
      BOOK NOW
    </a>
  ) : (
    <button type="button" className="msev-btn" onClick={() => onRegister(e)}>
      {EVENT_CTA.toUpperCase()}
    </button>
  )}
  <a href={eventHref(e)} className="msev-explore">Explore Event &gt;</a>
</div>
      </div>
    </article>
  );
}

function EventsPage() {
  const [activeCategory, setActiveCategory] = useState<EventCategory>("All Events");
  const [registering, setRegistering] = useState<EventItem | null>(null);
  const [view, setView] = useState<EventsView>("grid");

  const visibleFilters = EVENT_CATEGORIES.filter(
    c => c === "All Events" || MS_EVENTS.some(e => e.category === c)
  );
  const filtered = activeCategory === "All Events"
    ? MS_EVENTS
    : MS_EVENTS.filter(e => e.category === activeCategory);
  return (
    <div className="ev-page-root">
      <section className="ev-banner" style={ev.banner}>
        <div className="ev-banner-bg" style={ev.bannerBg} />
        <div style={{ position:"relative", zIndex:2, textAlign:"center", animation:"fadeSlideUp 0.8s cubic-bezier(.22,1,.36,1) both" }}>
          <p className="ev-eye" style={ev.eye}>— EVENTS 2027 —</p>
          <h1 className="ev-title" style={ev.title}>Gather. Grow. Rise Together.</h1>
          <p className="ev-sub" style={ev.sub}>Join us at upcoming events and sessions designed for connection and growth. Dates shown are proposed and subject to confirmation.</p>
        </div>
      </section>

      <section className="ev-section" style={ev.section}>
        <div className="ev-filter-row" style={ev.filterRow}>
          {visibleFilters.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`ev-filter${activeCategory === cat ? " active" : ""}`}
              style={{ ...ev.filterBtn, ...(activeCategory === cat ? ev.filterBtnActive : {}) }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="msev-wrap">
          {/* Count + Grid/List toggle */}
          <div className="msev-toolbar">
            <p className="msev-count" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? "event" : "events"}
            </p>
            <div className="msev-toggle" role="group" aria-label="Change layout">
              <button type="button" className={`msev-toggle-btn${view === "grid" ? " active" : ""}`}
                aria-pressed={view === "grid"} onClick={() => setView("grid")}>
                <EvGridIcon /><span>Grid</span>
              </button>
              <button type="button" className={`msev-toggle-btn${view === "list" ? " active" : ""}`}
                aria-pressed={view === "list"} onClick={() => setView("list")}>
                <EvListIcon /><span>List</span>
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="ev-card-desc" style={{ ...ev.cardDesc, textAlign:"center" }}>
              No events in this category yet — check back soon.
            </p>
          ) : (
            <div className={`msev-grid${view === "list" ? " is-list" : ""}`}>
              {filtered.map(e => (
                <MsEventCard key={e.id} e={e} onRegister={setRegistering} />
              ))}
            </div>
          )}
        </div>
      </section>
 <UpcomingEventsCarousel
  context="msEvents"
  viewAllHref="/ellevation-hub?page=events"
  heading="Other Upcoming Events Across Our Ecosystem"
  subtext="Discover more opportunities to connect, learn and celebrate across Ellevation Hub and Ms Ellevation."
/>
      {registering && (
        <EventInterestModal
          event={registering}
          events={MS_EVENTS}
          onClose={() => setRegistering(null)}
        />
      )}
    </div>
  );
}

const ev: Record<string, React.CSSProperties> = {
  banner: { position:"relative", overflow:"hidden", padding:"80px 48px 72px", textAlign:"center", minHeight:"clamp(380px, 42vw, 560px)", display:"flex", alignItems:"center", justifyContent:"center" },
  bannerBg: { position:"absolute", inset:0, background:`linear-gradient(180deg, rgba(26,10,46,0.68) 0%, rgba(75,30,86,0.75) 100%), url('${BANNER_IMAGES.events}') center/cover no-repeat`, zIndex:0 },
  eye: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.2em", color:"#EFBF68", marginBottom:16, position:"relative", zIndex:1 },
  title: { fontFamily:"'Astrid Regular', serif", fontSize:"clamp(36px,5vw,56px)", fontWeight:700, color:"#ffffff", marginBottom:16, position:"relative", zIndex:1, textShadow:"0 2px 24px rgba(0,0,0,0.35)" },
  sub: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:300, color:"rgba(255,255,255,0.9)", lineHeight:1.7, position:"relative", zIndex:1, maxWidth:560, margin:"0 auto" }, 
  section: { padding:"60px 48px 96px", background:"#F7F4FA" },
      filterRow: { display:"flex", justifyContent:"center", gap:10, flexWrap:"wrap" as const, maxWidth:1100, margin:"0 auto 40px" },
  filterBtn: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:600, letterSpacing:"0.04em", padding:"10px 18px", borderRadius:100, border:"1.5px solid rgba(124, 92, 191, 0.2)", background:"#fff", color:"#554866", cursor:"pointer", transition:"all 0.2s ease" },
  filterBtnActive: { background:"#D7B264", borderColor:"#4B1E56", color:"#fff", boxShadow:"0 4px 16px rgba(75,30,86,0.3)" },
  grid: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:24, maxWidth:1100, margin:"0 auto" },
  card: { background:"rgba(255, 255, 255, 0.85)", backdropFilter:"blur(10px)", borderRadius:20, padding:"32px 28px 28px", boxShadow:"0 4px 32px rgba(75,30,86,0.08)", border:"1px solid rgba(124, 92, 191, 0.15)", display:"flex", flexDirection:"column", gap:0 },
  dateBadge: { display:"inline-block", fontFamily:"'Montserrat', sans-serif", fontSize:"0.7rem", fontWeight:700, letterSpacing:"0.14em", color:"#fff", background:"linear-gradient(135deg, #6b2f7a 0%, #4B1E56 100%)", padding:"6px 14px", borderRadius:100, marginBottom:14, width:"fit-content" },
    categoryPill: { display:"inline-block", fontFamily:"'Montserrat', sans-serif", fontSize:"0.66rem", fontWeight:700, letterSpacing:"0.06em", color:"#662369", background:"rgba(75,30,86,0.08)", border:"1px solid rgba(75,30,86,0.18)", padding:"4px 11px", borderRadius:100, marginBottom:12, width:"fit-content" },
  brand: { fontFamily:"'Montserrat', sans-serif", fontSize:"0.78rem", fontWeight:500, letterSpacing:"0.08em", color:"#8a5a97", marginBottom:10 },
  cardTitle: { fontFamily:"'Astrid Regular',serif", fontSize:"22px", fontWeight:600, color:"#1a0a2e", marginBottom:12 },   // 6 → 12
    cardDesc: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:300, color:"#554866", lineHeight:1.65, marginBottom:22, flexGrow:1 },
  rsvpBtn: {
    fontFamily: "'Montserrat',sans-serif",
    fontSize: "14px",
    fontWeight: 700,
    letterSpacing: "0.1em",
    padding: "12px",
    borderRadius: 100,
    border: "2px solid #D7B264",
    background: "#D7B264",
    color: "#ffff",
    cursor: "pointer",
    marginTop: "auto",
    transition: "all 0.2s ease",
  },
};

// ─── STORIES PAGE ─────────────────────────────────────────────────────────────
const STORIES = [
  { quote:"Ms Elevation was nothing short of AMAZING! I had the opportunity to connect with phenomenal women from diverse backgrounds and across different sectors. I walked away feeling empowered, more confident, and reminded of the importance of stepping into opportunities that stretch you, challenge you, and allow you to grow. Sometimes, all it takes is saying YES to something that scares you a little to discover a whole new level of yourself!", name:"Youngor Kpatar", role:"" },
  { quote:"An incredibly rewarding and empowering experience, built on genuine collaboration, shared values, and a passion for uplifting women and making a meaningful impact in our community. Working with MS Elevation has been incredibly rewarding, both personally and professionally. It has reinforced my belief that when women support one another, we can create real and lasting change.", name:"Lola Lumi", role:"" },
  { quote:"Sensational. It was liberating, dynamic, powerful and surrounded by amazing women. A sense of belonging. New friends and partners were established. Invigorating on the soul. A feel-good feeling.", name:"Louise Cully", role:"" },
  { quote:"It was such an inspirational event bringing women together, not only to celebrate each other’s successes, but also help each other grow as a community. I’ve had some really great connections to learn from and support me in my business journey.", name:"Loveness", role:"" },
  { quote:"It was really lovely to know that there are people out there who genuinely want to mentor and support others in growing their businesses and achieving success. Through Ms Ellevation, I feel motivated to work harder and grow my business. I want more for myself, to keep learning, gain more knowledge and push myself beyond my comfort zone. I want to grow, succeed and reach places I once thought were impossible.", name:"Omodele", role:"" },
  { quote:"I was so impressed with the calibre of guests and the warm welcome I felt in the room. Women in business, politics and education shared their stories of challenges and how they have risen above and flourished. Ms Ellevation and Ellevation Hub are a place of potential, purpose and support for a better and positive future. I'm inspired by how Ms Ellevation is not just talking, but actually activating growth, education and support with shared skills and knowledge, passing on experience and wisdom to others so they can navigate challenges and flourish beyond.", name:"Vonda", role:"" },
  // Kept from the existing set
  { quote:"I came in broken and overwhelmed. I left whole. Ms. Ellevation gave me tools, community, and the belief that I was worth investing in.", name:"Kezia O.", role:"Mother & Entrepreneur" },
  { quote:"The coaching was extraordinary. But more than that, it was finding my tribe — women who hold each other to a higher standard with so much love.", name:"Sasha R.", role:"Nonprofit Director" },
  { quote:"After 18 years in a career that no longer lit me up, Ms. Ellevation gave me the courage to walk away and build something of my own. I've never looked back.", name:"Michelle T.", role:"Former Corporate Executive" },
  { quote:"I had everything the world said I should want and still felt empty. This journey reconnected me to what truly matters and who I truly am.", name:"Yemi A.", role:"Healthcare Professional" },
];

function StoriesPage() {
  return (
    <div className="st-page-root">
      <section className="st-banner" style={st.banner}>
        <div className="st-banner-bg" style={st.bannerBg} />
        <div style={{ position:"relative", zIndex:2, textAlign:"center", animation:"fadeSlideUp 0.8s cubic-bezier(.22,1,.36,1) both" }}>
          <h1 className="st-banner-title" style={st.bannerTitle}>Transformational Stories</h1>
          <p className="st-banner-sub" style={st.bannerSub}>Real women. Real journeys. Real transformation.</p>
        </div>
      </section>

      <section className="st-section" style={st.section}>
        <div className="st-grid" style={st.grid}>
          {STORIES.map((s) => (
            <div key={s.name} className="st-card" style={st.card}>
              <div style={st.quoteIcon}>"</div>
              <p className="st-quote" style={st.quote}>{s.quote}</p>
              <div style={st.author}>
                <p className="st-name" style={st.name}>{s.name}</p>
{s.role && <p className="st-role" style={st.role}>{s.role}</p>}

              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const st: Record<string, React.CSSProperties> = {
  banner: { position:"relative", overflow:"hidden", padding:"80px 48px 72px", textAlign:"center", minHeight:"clamp(380px, 42vw, 560px)", display:"flex", alignItems:"center", justifyContent:"center" },
  bannerBg: { position:"absolute", inset:0, background:`linear-gradient(180deg, rgba(26,10,46,0.68) 0%, rgba(75,30,86,0.75) 100%), url('${BANNER_IMAGES.stories}') center/cover no-repeat`, zIndex:0 },
  bannerTitle: { fontFamily:"'Astrid Regular', serif", fontSize:"clamp(36px,5vw,56px)", fontWeight:700, color:"#ffffff", marginBottom:16, position:"relative", zIndex:1, textShadow:"0 2px 24px rgba(0,0,0,0.35)" },
  bannerSub: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:300, color:"rgba(255,255,255,0.9)", position:"relative", zIndex:1 },
  section: { background:"linear-gradient(180deg, #f6f3fa 0%, #ede7f5 100%)", padding:"72px 48px 96px" },
  grid: { display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:24, maxWidth:1000, margin:"0 auto" },
  card: { background:"rgba(255, 255, 255, 0.85)", backdropFilter:"blur(10px)", borderRadius:20, padding:"40px 36px 36px", boxShadow:"0 4px 32px rgba(75,30,86,0.07)", border:"1px solid rgba(124, 92, 191, 0.15)", display:"flex", flexDirection:"column", gap:20 },
  quoteIcon: { fontFamily:"'Astrid Regular',serif", fontSize:"3rem", color:"#8a5a97", lineHeight:1, height:32, display:"block" },
  quote: { fontFamily:"'Astrid Regular',serif", fontSize:"1.3rem", fontStyle:"italic", color:"#1a0a2e", lineHeight:1.75, flexGrow:1 },
  author: { borderTop:"1px solid #ede7f5", paddingTop:20 },
  name: { fontFamily:"'Montserrat', sans-serif", fontSize:"0.88rem", fontWeight:600, color:"#1a0a2e", marginBottom:4 },
  role: { fontFamily:"'Montserrat', sans-serif", fontSize:"0.75rem", fontWeight:500, letterSpacing:"0.14em", color:"#8a5a97" },
};

// ─── JOIN PAGE (Membership Form) ──────────────────────────────────────────────
// ─── JOIN PAGE (site-wide Join the Community form) ────────────────────────────
function JoinPage({ nav }: { nav: NavFn }) {
  const [searchParams] = useSearchParams();
  const tierParam = (searchParams.get("tier") || "").toUpperCase();
  const tier: MembershipTier | null = (TIERS as string[]).includes(tierParam) ? (tierParam as MembershipTier) : null;

  // Coming from a membership plan pre-selects "Join Ms Ellevation"; otherwise the visitor chooses.
  const defaultInterest = tier ? "Join Ms Ellevation" : "";

  const [form, setForm] = useState<FormData>(emptyForm(defaultInterest));
  const [errs, setErrs] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  // reset when the visitor arrives from a different membership tier link
  useEffect(() => {
    setSubmitted(false);
    setForm(prev => ({ ...prev, interest: tier ? "Join Ms Ellevation" : prev.interest }));
  }, [tier]);

  const handleChange = (field: keyof FormData, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errs[field as keyof FormErrors]) setErrs(prev => ({ ...prev, [field]: undefined }));
  };

const handleSubmit = async () => {
  const e = validateForm(form);
  if (Object.keys(e).length > 0) {
    setErrs(e);
    formRef.current?.querySelector("[data-error]")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  setSending(true);
  try {
   await submitEnquiry({          // ← was submitRegistration
  brand: "ms",
  formTitle: "Start Your Journey - Join the Community",
  itemLabel: "Interest",
  itemName: form.interest,
  formSource: "Ms. Ellevation — Start Your Journey",
  fields: {
    "First Name": form.firstName,
    "Last Name": form.lastName,
    "Email": form.email,
    "Phone": form.phone,
    "Membership Tier": tier ? `${TIER_META[tier].label} Membership` : "",
    "Location": form.location,
    "Profession / Organisation": form.profession,
    "How They Heard About Us": form.referral,
    "Message": form.goals,
  },
});
    setSubmitted(true);
    setForm(emptyForm(defaultInterest));
  } catch (error: any) {
    console.error("Join form error:", error);
    alert(`Your submission could not be sent. Please try again.\n\nError: ${error?.text || error?.message || "Unknown error"}`);
  } finally {
    setSending(false);
  }
};

  const accent = tier ? TIER_META[tier].color : "#4B1E56";

  return (
    <div className="jp-page-root">
      <section className="jp-banner" style={jp.banner}>
        <div style={{ position:"relative", zIndex:2, textAlign:"center", animation:"fadeSlideUp 0.8s cubic-bezier(.22,1,.36,1) both" }}>
          <div style={jp.eyebrowRow}><span className="jp-line" style={jp.line}/><span className="jp-eyebrow-txt" style={jp.eyebrowTxt}>START YOUR JOURNEY</span><span className="jp-line" style={jp.line}/></div>
          <h1 className="jp-banner-title" style={jp.bannerTitle}>Join Our Community</h1>
          <p className="jp-banner-sub" style={jp.bannerSub}>
            Whether you're discovering Ellevation for the first time or ready to take the next step,
            we're here to support your journey.
          </p>
        </div>
      </section>

      <section className="jp-form-section" style={jp.formSection}>
        {/* New to the Ellevation family? */}
        <div style={jp.introBox}>
          <h2 className="jp-intro-title" style={jp.introTitle}>New to the Ellevation family?</h2>
          <p className="jp-intro-text" style={jp.introText}>
            Discover how we bring together individuals, families, communities, businesses,
            organisations, and partners to create opportunities for connection, collaboration,
            growth, and positive change.
          </p>
        </div>

        {/* Form */}
        <div ref={formRef} className="jp-card" style={{ ...jp.card, borderTop: `3px solid ${accent}` }}>
          {submitted ? (
            <div style={jp.successBox}>
              <h2 className="jp-success-title" style={{ ...jp.successTitle, color: accent }}>
                Thank You!
              </h2>
              <p className="jp-success-text" style={jp.successText}>
                We've received your message. Our team will be in touch within 48 hours.
              </p>
              <button style={{ ...jp.submitBtn }} onClick={() => setSubmitted(false)}>SUBMIT ANOTHER</button>
            </div>
          ) : (
            <>
              <div style={jp.formHeader}>
                <h2 className="jp-form-title" style={jp.formTitle}>
                  {tier ? `Apply for ${TIER_META[tier].label} Membership` : "Tell us how we can help"}
                </h2>
                <p className="jp-form-sub" style={jp.formSub}>Complete this form and our team will be in touch within 48 hours.</p>
                {tier && <p className="jp-tagline" style={{ ...jp.tagline, color: accent }}>{TIER_META[tier].tagline}</p>}
              </div>

              {/* What brings you to Ellevation today? */}
              <div className="jp-field-wrap" style={jp.fieldWrap} data-error={errs.interest ? "true" : undefined}>
                <select
                  className="jp-select"
                  style={{ ...jp.input, ...jp.select, ...(errs.interest ? jp.inputErr : {}), color: form.interest ? "#1a0a2e" : "#b09fc0" }}
                  value={form.interest}
                  onChange={e => handleChange("interest", e.target.value)}
                  aria-label="What brings you to Ellevation today?"
                >
                  <option value="" disabled>What brings you to Ellevation today? *</option>
                  {INTEREST_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
                {errs.interest && <span style={jp.errMsg}>{errs.interest}</span>}
              </div>

              <div className="jp-row" style={jp.row}>
                <Field label="First Name *" value={form.firstName} error={errs.firstName} onChange={v => handleChange("firstName", v)} />
                <Field label="Last Name *"  value={form.lastName}  error={errs.lastName}  onChange={v => handleChange("lastName", v)} />
              </div>
              <Field label="Email Address *" type="email" value={form.email} error={errs.email} onChange={v => handleChange("email", v)} />
              <Field label="Phone Number" type="tel" value={form.phone} error={errs.phone} onChange={v => handleChange("phone", v)} />
              <Field label="City, State, Country *" value={form.location} error={errs.location} onChange={v => handleChange("location", v)} />
              <Field label="Profession / Industry / Organisation *" value={form.profession} error={errs.profession} onChange={v => handleChange("profession", v)} />
              <div className="jp-field-wrap" style={jp.fieldWrap} data-error={errs.referral ? "true" : undefined}>
                <select className="jp-select" style={{ ...jp.input, ...jp.select, color: form.referral ? "#1a0a2e" : "#b09fc0" }} value={form.referral} onChange={e => handleChange("referral", e.target.value)}>
                  <option value="" disabled>How did you hear about us? *</option>
                  {REFERRAL_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
                {errs.referral && <span style={jp.errMsg}>{errs.referral}</span>}
              </div>
              <div className="jp-field-wrap" style={jp.fieldWrap} data-error={errs.goals ? "true" : undefined}>
                <textarea
                  className="jp-textarea"
                  style={{ ...jp.input, ...jp.textarea, ...(errs.goals ? jp.inputErr : {}) }}
                  placeholder="How can we help? Tell us a little about what you're looking for. *"
                  value={form.goals}
                  onChange={e => handleChange("goals", e.target.value)}
                />
                {errs.goals && <span style={jp.errMsg}>{errs.goals}</span>}
              </div>
              <div style={jp.agreeRow} data-error={errs.agree ? "true" : undefined}>
                <label style={jp.agreeLabel}>
                  <input type="checkbox" checked={form.agree} onChange={e => handleChange("agree", e.target.checked)} style={jp.checkbox} />
                  <span>
                    I agree to the{" "}
                    <a href="/privacy-policy" target="_blank" rel="noreferrer" style={{ color: "#4B1E56", fontWeight: 600 }}>Privacy Policy</a>
                    {" "}and{" "}
                    <a href="/terms" target="_blank" rel="noreferrer" style={{ color: "#4B1E56", fontWeight: 600 }}>Terms &amp; Conditions</a>
                  </span>
                </label>
                {errs.agree && <span style={jp.errMsg}>{errs.agree}</span>}
              </div>
              <button
                disabled={sending}
                style={{ ...jp.submitBtn, opacity: sending ? 0.7 : 1, cursor: sending ? "not-allowed" : "pointer" }}
                onClick={handleSubmit}
              >
                {sending ? "SENDING..." : tier ? "SUBMIT APPLICATION" : "SUBMIT"}
              </button>
            </>
          )}
        </div>

        {/* Ready to Join? */}
        <div style={jp.readyBox}>
          <h2 className="jp-intro-title" style={jp.introTitle}>Ready to Join?</h2>
          <p className="jp-intro-text" style={jp.introText}>
            Explore our membership options and become part of a community that inspires growth,
            confidence, leadership, and impact.
          </p>
          <button style={{ ...jp.submitBtn, width: "auto", padding: "15px 36px", margin: "20px auto" }} onClick={() => nav("membership")}>
            VIEW MEMBERSHIP PLANS
          </button>
        </div>
      </section>
    </div>
  );
}

// ─── PROGRAM REGISTRATION PAGE ───────────────────────────────────────────────
interface RegisterData {
  firstName: string; lastName: string; email: string; phone: string;
  location: string; program: string; notes: string; agree: boolean;
}
type RegisterErrors = Partial<Record<keyof RegisterData, string>>;
const emptyRegister = (program = ""): RegisterData => ({ firstName:"", lastName:"", email:"", phone:"", location:"", program, notes:"", agree:true });

function RegisterPage() {
  const [searchParams] = useSearchParams();
  const programParam = searchParams.get("program") || "";
  const programTitles = PROGRAMS.map(p => p.title);
  const initialProgram = programTitles.includes(programParam) ? programParam : "";

  const [form, setForm] = useState<RegisterData>(emptyRegister(initialProgram));
  const [errs, setErrs] = useState<RegisterErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setForm(prev => ({ ...prev, program: initialProgram }));
    setSubmitted(false);
  }, [initialProgram]);

  const handleChange = (field: keyof RegisterData, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errs[field]) setErrs(prev => ({ ...prev, [field]: undefined }));
  };

  const validate = (d: RegisterData): RegisterErrors => {
    const e: RegisterErrors = {};
    if (!d.firstName.trim()) e.firstName = "First name is required.";
    if (!d.lastName.trim())  e.lastName  = "Last name is required.";
    if (!d.email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) e.email = "Enter a valid email address.";
    if (d.phone && !/^\+?[\d\s\-().]{7,}$/.test(d.phone)) e.phone = "Enter a valid phone number.";
    if (!d.location.trim()) e.location = "City, State, Country is required.";
    if (!d.program) e.program = "Please select a program.";
    if (!d.agree) e.agree = "You must agree to the Privacy Policy and Terms.";
    return e;
  };

    const handleSubmit = async () => {
    const e = validate(form);
    if (Object.keys(e).length > 0) {
      setErrs(e);
      formRef.current?.querySelector("[data-error]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSending(true);
    try {
      await submitRegistration({
        brand: "ms",
        formTitle: "Program Registration",
        itemLabel: "Program",
        itemName: form.program,
        formSource: "Ms. Ellevation — Program Registration",
        fields: {
          "First Name": form.firstName,
          "Last Name": form.lastName,
          "Email": form.email,
          "Phone": form.phone,
          "Location": form.location,
          "Program": form.program,
          "Notes": form.notes,
        },
      });
      setSubmitted(true);
    } catch (error: any) {
      console.error("Ms Ellevation registration error:", error);
      alert(`Your registration could not be sent. Please try again.\n\nError: ${error?.text || error?.message || "Unknown error"}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="jp-page-root">
      <section className="jp-banner" style={jp.banner}>
        <div style={{ position:"relative", zIndex:2, textAlign:"center", animation:"fadeSlideUp 0.8s cubic-bezier(.22,1,.36,1) both" }}>
          <div style={jp.eyebrowRow}><span className="jp-line" style={jp.line}/><span className="jp-eyebrow-txt" style={jp.eyebrowTxt}>PROGRAM REGISTRATION</span><span className="jp-line" style={jp.line}/></div>
          <h1 className="jp-banner-title" style={jp.bannerTitle}>Register Now</h1>
          <p className="jp-banner-sub" style={jp.bannerSub}>
            Tell us which program you're interested in. Your registration helps us run more sessions based on popular demand.
          </p>
        </div>
      </section>

      <section className="jp-form-section" style={jp.formSection}>
        <div ref={formRef} className="jp-card" style={{ ...jp.card, borderTop: "3px solid #4B1E56" }}>
          {submitted ? (
            <div style={jp.successBox}>
              <h2 className="jp-success-title" style={{ ...jp.successTitle, color: "#4B1E56" }}>Registration Received!</h2>
              <p className="jp-success-text" style={jp.successText}>
                Thank you for registering for <strong>{form.program}</strong>. Our team will be in touch within 48 hours with the next steps.
              </p>
              <button style={{ ...jp.submitBtn }} onClick={() => { setForm(emptyRegister(initialProgram)); setSubmitted(false); }}>REGISTER FOR ANOTHER</button>
            </div>
          ) : (
            <>
              <div style={jp.formHeader}>
                <h2 className="jp-form-title" style={jp.formTitle}>Program Registration</h2>
                <p className="jp-form-sub" style={jp.formSub}>Complete this form and our team will be in touch within 48 hours.</p>
              </div>
              <div className="jp-field-wrap" style={jp.fieldWrap} data-error={errs.program ? "true" : undefined}>
                <select className="jp-select" style={{ ...jp.input, ...jp.select, color: form.program ? "#1a0a2e" : "#b09fc0" }} value={form.program} onChange={e => handleChange("program", e.target.value)}>
                  <option value="" disabled>Select a program *</option>
                  {programTitles.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                {errs.program && <span style={jp.errMsg}>{errs.program}</span>}
              </div>
              <div className="jp-row" style={jp.row}>
                <Field label="First Name *" value={form.firstName} error={errs.firstName} onChange={v => handleChange("firstName", v)} />
                <Field label="Last Name *"  value={form.lastName}  error={errs.lastName}  onChange={v => handleChange("lastName", v)} />
              </div>
              <Field label="Email Address *" type="email" value={form.email} error={errs.email} onChange={v => handleChange("email", v)} />
              <Field label="Phone Number" type="tel" value={form.phone} error={errs.phone} onChange={v => handleChange("phone", v)} />
              <Field label="City, State, Country *" value={form.location} error={errs.location} onChange={v => handleChange("location", v)} />
              <div className="jp-field-wrap" style={jp.fieldWrap}>
                <textarea className="jp-textarea" style={{ ...jp.input, ...jp.textarea }} placeholder="Anything you'd like us to know? (e.g. preferred days/times, questions) — optional" value={form.notes} onChange={e => handleChange("notes", e.target.value)} />
              </div>
              <div style={jp.agreeRow} data-error={errs.agree ? "true" : undefined}>
                <label style={jp.agreeLabel}>
                  <input type="checkbox" checked={form.agree} onChange={e => handleChange("agree", e.target.checked)} style={jp.checkbox} />
                  <span>
                    I agree to the{" "}
                    <a href="/privacy-policy" target="_blank" rel="noreferrer" style={{ color: "#4B1E56", fontWeight: 600 }}>Privacy Policy</a>
                    {" "}and{" "}
                    <a href="/terms" target="_blank" rel="noreferrer" style={{ color: "#4B1E56", fontWeight: 600 }}>Terms &amp; Conditions</a>
                  </span>
                </label>
                {errs.agree && <span style={jp.errMsg}>{errs.agree}</span>}
              </div>
              <button
                disabled={sending}
                style={{ ...jp.submitBtn, opacity: sending ? 0.7 : 1, cursor: sending ? "not-allowed" : "pointer" }}
                onClick={handleSubmit}
              >
                {sending ? "SENDING..." : "REGISTER NOW"}
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}


function Field({ label, value, error, onChange, type="text" }: { label:string; value:string; error?:string; onChange:(v:string)=>void; type?:string }) {
  return (
    <div className="jp-field-wrap" style={jp.fieldWrap} data-error={error?"true":undefined}>
      <input className="jp-input" style={{ ...jp.input, ...(error?jp.inputErr:{}) }} placeholder={label} type={type} value={value} onChange={e => onChange(e.target.value)} />
      {error && <span style={jp.errMsg}>{error}</span>}
    </div>
  );
}

const jp: Record<string, React.CSSProperties> = {
  banner: { position:"relative", overflow:"hidden", padding:"56px 24px 48px", textAlign:"center", minHeight:"clamp(240px, 26vw, 340px)", display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg, #4B1E56 0%, #1a0a2e 100%)" },
  eyebrowRow: { display:"flex", alignItems:"center", gap:12, justifyContent:"center", marginBottom:16, position:"relative", zIndex:1 },
  line: { display:"inline-block", width:40, height:1, background:"rgba(255,255,255,0.6)" },
  eyebrowTxt: { fontFamily:"'Montserrat', sans-serif", fontSize:14, fontWeight:700, letterSpacing:"0.25em", color:"#EFBF68" },
  bannerTitle: { fontFamily:"'Astrid Regular', serif", fontSize:"clamp(36px,5vw,56px)", fontWeight:700, color:"#ffffff", position:"relative", zIndex:1, textShadow:"0 2px 24px rgba(0,0,0,0.35)" },
  formSection: { maxWidth:780, margin:"0 auto", padding:"64px 24px 96px", animation:"fadeSlideUp 0.9s cubic-bezier(.22,1,.36,1) 0.1s both" },
  tabsRow: { display:"flex", justifyContent:"center", gap:12, marginBottom:36, flexWrap:"wrap" as const },
  tabBtn: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", fontWeight:700, letterSpacing:"0.1em", padding:"10px 28px", borderRadius:100, border:"1.5px solid #ded4ee", background:"transparent", color:"#1a0a2e", cursor:"pointer", transition:"all 0.25s ease" },
  tabActive: { color:"#fff", border:"1.5px solid transparent", boxShadow:"0 4px 20px rgba(75,30,86,0.28)", transform:"translateY(-1px)" },
  card: { background:"#fff", borderRadius:20, padding:"48px 52px 52px", boxShadow:"0 8px 60px rgba(75,30,86,0.10),0 2px 16px rgba(75,30,86,0.06)" },
  formHeader: { textAlign:"center", marginBottom:40 },
  formTitle: { fontFamily:"'Astrid Regular',serif", fontSize:"2rem", fontWeight:600, color:"#1a0a2e", marginBottom:8 },
  formSub: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", color:"#8a5a97", fontWeight:300, marginBottom:8 },
  tagline: { fontFamily:"'Montserrat', sans-serif", fontSize:"0.82rem", fontWeight:500, letterSpacing:"0.05em", marginTop:6 },
  row: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 },
  fieldWrap: { display:"flex", flexDirection:"column", marginBottom:16 },
  input: { fontFamily:"'Montserrat', sans-serif", fontSize:"0.9rem", fontWeight:400, padding:"13px 16px", borderRadius:10, border:"1.5px solid #ede7f5", background:"#fdf9fc", color:"#1a0a2e", transition:"border-color 0.2s,box-shadow 0.2s", width:"100%" },
  inputErr: { borderColor:"#a04a70", background:"#fff8f9" },
  select: { appearance:"none", WebkitAppearance:"none", cursor:"pointer", backgroundImage:"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12  8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%234B1E56' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")", backgroundRepeat:"no-repeat", backgroundPosition:"right 16px center", paddingRight:40 },
  textarea: { resize:"vertical", minHeight:110, lineHeight:1.6 },
  errMsg: { fontFamily:"'Montserrat', sans-serif", fontSize:"0.75rem", color:"#a04a70", marginTop:5, paddingLeft:4 },
  agreeRow: { marginBottom:28, marginTop:4 },
  agreeLabel: { display:"flex", alignItems:"flex-start", gap:10, cursor:"pointer", fontFamily:"'Montserrat', sans-serif", fontSize:"14px" },
  checkbox: { marginTop:3, accentColor:"#4B1E56", width:15, height:15, flexShrink:0 },
  agreeText: { fontFamily:"'Montserrat', sans-serif", fontSize:"14px", color:"#554866", lineHeight:1.5 },
  agreeLink: { textDecoration:"underline", textUnderlineOffset:"2px" },
  submitBtn: { width:"100%", fontFamily:"'Montserrat', sans-serif", fontSize:"14px",background: "#D7B264" ,fontWeight:700, letterSpacing:"0.1em", color:"#fff", border:"none", borderRadius:10, padding:"15px 24px", cursor:"pointer", transition:"opacity 0.2s,transform 0.2s,box-shadow 0.2s", boxShadow:"0 6px 24px rgba(75,30,86,0.30)" },
  successBox: { textAlign:"center", padding:"40px 24px" },
  successTitle: { fontFamily:"'Astrid Regular',serif", fontSize:"2rem", fontWeight:600, marginBottom:12 },
  successText: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", color:"#554866", lineHeight:1.7, marginBottom:32 },
  bannerSub: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:300, color:"rgba(255,255,255,0.9)", lineHeight:1.7, maxWidth:620, margin:"14px auto 0", position:"relative", zIndex:1 },
  introBox: { textAlign:"center", marginBottom:40 },
  introTitle: { fontFamily:"'Astrid Regular',serif", fontSize:"clamp(36px,5vw,52px)", fontWeight:700, color:"#1a0a2e", marginBottom:12 },
  introText: { fontFamily:"'Montserrat', sans-serif", fontSize:"18px", fontWeight:300, color:"#554866", lineHeight:1.8, maxWidth:620, margin:"0 auto" },
  readyBox: { textAlign:"center", marginTop:64 },

};

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function EllevationPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = (searchParams.get("page") as Page) || "home";

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved) {
      document.documentElement.setAttribute("data-theme", saved);
    } else {
      document.documentElement.setAttribute("data-theme", "light");
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  // ── SEO: set document title + meta description per page ──
  useEffect(() => {
    const meta = PAGE_META[page] || PAGE_META.home;

    document.title = meta.title;

    let metaDescTag = document.querySelector('meta[name="description"]');
    if (!metaDescTag) {
      metaDescTag = document.createElement("meta");
      metaDescTag.setAttribute("name", "description");
      document.head.appendChild(metaDescTag);
    }
    metaDescTag.setAttribute("content", meta.description);
  }, [page]);

  const nav: NavFn = (p, param) => {
    if (p === "home") {
      setSearchParams({});
    } else if (p === "register" && param) {
      setSearchParams({ page: p, program: param });
    } else if (param) {
      setSearchParams({ page: p, tier: param });
    } else {
      setSearchParams({ page: p });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="ms-ellevation-root" style={{ fontFamily:"'Montserrat', sans-serif", background:"#ffffff", minHeight:"100vh", color:"#1a0a2e" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Montserrat:wght@300;400;500;600;700&display=swap');

        @font-face {
          font-family: 'Astrid Regular';
          src: url('/fonts/AstridRegular.woff2') format('woff2'),
               url('/fonts/AstridRegular.otf') format('opentype');
          font-weight: 400;
          font-style: normal;
          font-display: swap;
        }

        html{-webkit-text-size-adjust:100%;}
        *{box-sizing:border-box;margin:0;padding:0;}
        img{max-width:100%;}
input::placeholder,textarea::placeholder{color:#7a6a8c;}        select option{color:#1a0a2e;}
        input:focus,textarea:focus,select:focus{outline:none;border-color:#4B1E56!important;box-shadow:0 0 0 3px rgba(75,30,86,0.12);}
        @keyframes fadeSlideUp{from{opacity:0;transform:translateY(32px);}to{opacity:1;transform:translateY(0);}}
        @keyframes floatBlob{0%,100%{transform:translate(0,0) scale(1);}33%{transform:translate(20px,-15px) scale(1.04);}66%{transform:translate(-10px,10px) scale(0.97);}}

        /* ═══════════════════════════════════════
           Global light hover effect for ALL buttons
           ═══════════════════════════════════════ */
        button{cursor:pointer;transition:opacity 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;}
        button:hover{opacity:0.88;transform:translateY(-2px);filter:brightness(1.04);}
        button:active{transform:translateY(0);}
        button:disabled:hover{opacity:0.7;transform:none;filter:none;}

        /* ═══════════════ NAVBAR — same as Ellevation Hub ═══════════════
           Every rule is scoped under .ms-ellevation-root so it always wins.
           The navbar is position:fixed, so the page content is pushed down by
           --nav-height (measured in <Navbar>). 146px = 22px padding + 124px pill
           is the first-paint fallback. */
        .ms-ellevation-root{ padding-top: var(--nav-height, 146px); }

        .ms-ellevation-root .ms-nav-row{
          position:fixed; top:0; left:0; right:0; z-index:100;
          display:flex; flex-direction:column; align-items:center;
          padding:22px 24px 0;
        }
        .ms-ellevation-root .ms-nav{
          width:100%;
          max-width:1620px !important;      /* centred, same side space as Ellevation Hub */
          margin:0 auto !important;
          display:flex; align-items:center;
          gap:28px;
          min-height:124px;
          background:rgba(255,255,255,0.92);
          backdrop-filter:blur(16px);
          -webkit-backdrop-filter:blur(16px);
          border:1px solid rgba(102,35,105,0.08);
          border-radius:100px;
          padding:0 20px 0 12px;
          box-shadow:0 2px 16px rgba(102,35,105,0.08);
          transition:box-shadow 0.3s ease;
        }
        .ms-ellevation-root .ms-nav.ms-nav-scrolled{ box-shadow:0 4px 32px rgba(102,35,105,0.18); }

        .ms-ellevation-root .ns-back-home{
          display:flex; align-items:center; gap:8px;
          font-family:'Montserrat',sans-serif;
          font-size:0.95rem; font-weight:600;
          color:#662369;
          background:rgba(102,35,105,0.06);
          border:1px solid rgba(102,35,105,0.12);
          border-radius:100px;
          padding:11px 22px;
          cursor:pointer; white-space:nowrap; flex-shrink:0;
          transition:all 0.2s ease;
        }
        .ms-ellevation-root .ns-back-home:hover{ background:rgba(102,35,105,0.12); opacity:1; }

        /* Big logo that overflows the pill. Net height stays 124px thanks to the negative margins. */
        .ms-ellevation-root .ns-logo{
          height:150px !important;
          width:auto !important;
          max-width:none !important;
          margin:-13px 0 !important;
          object-fit:contain;
          cursor:pointer; flex-shrink:0;
          position:relative; z-index:5;
        }

        .ms-ellevation-root .ns-links-desktop{
          display:flex; align-items:center; justify-content:center;
          gap:8px; flex:1; flex-wrap:nowrap;
        }
        .ms-ellevation-root .ns-link{
          font-family:'Montserrat',sans-serif;
          font-size:0.95rem; font-weight:500;
          color:#662369; background:transparent;
          border:none; cursor:pointer;
          padding:11px 16px; border-radius:100px;
          transition:all 0.2s ease; white-space:nowrap;
        }
        .ms-ellevation-root .ns-link:hover{ background:rgba(102,35,105,0.06); opacity:1; transform:none; }
        .ms-ellevation-root .ns-link.active{
          background:linear-gradient(135deg,#6b2f7a 0%,#4B1E56 100%);
          color:#fff; font-weight:600;
          box-shadow:0 2px 12px rgba(26,10,46,0.25);
        }
        .ms-ellevation-root .ns-link.active:hover{ opacity:1; }

        .ms-ellevation-root .ns-menu-toggle{
          display:none; flex-direction:column; justify-content:center; align-items:center;
          gap:5px; width:42px; height:42px; border-radius:50%; border:none;
          background:rgba(102,35,105,0.06); cursor:pointer; flex-shrink:0;
          margin-left:auto;
        }
        .ms-ellevation-root .ns-menu-toggle:hover{ background:rgba(102,35,105,0.12); }
        .ms-ellevation-root .ns-menu-toggle span{ display:block; width:18px; height:2px; background:#662369; border-radius:2px; transition:all 0.25s ease; }
        .ms-ellevation-root .ns-menu-toggle.open span:nth-child(1){ transform:translateY(7px) rotate(45deg); }
        .ms-ellevation-root .ns-menu-toggle.open span:nth-child(2){ opacity:0; }
        .ms-ellevation-root .ns-menu-toggle.open span:nth-child(3){ transform:translateY(-7px) rotate(-45deg); }

        .ms-ellevation-root .ns-mobile-menu{
          max-height:0; overflow:hidden; width:100%; max-width:1620px; opacity:0;
          transition:max-height 0.3s ease, opacity 0.25s ease, margin 0.3s ease;
        }
        .ms-ellevation-root .ns-mobile-menu.open{
          opacity:1; margin-top:10px;
          display:flex; flex-direction:column; gap:4px;
          background:rgba(255,255,255,0.97);
          backdrop-filter:blur(16px);
          border-radius:22px; padding:10px;
          box-shadow:0 12px 40px rgba(102,35,105,0.16);
          border:1px solid rgba(102,35,105,0.08);
          overflow-y:auto; max-height:calc(100vh - 100px);
        }
        .ms-ellevation-root .ns-mobile-link{
          display:block; width:100%; text-align:left;
          font-family:'Montserrat',sans-serif; font-size:1.05rem; font-weight:500;
          color:#662369; background:transparent; border:none; cursor:pointer;
          padding:13px 18px; border-radius:14px; transition:all 0.2s ease;
        }
        .ms-ellevation-root .ns-mobile-link:hover{ background:rgba(102,35,105,0.06); opacity:1; transform:none; }
        .ms-ellevation-root .ns-mobile-link.active{
          background:linear-gradient(135deg,#6b2f7a 0%,#4B1E56 100%) !important; color:#fff !important;
        }

        /* Smaller laptops: tighten so all 8 links still fit on one row */
        @media (min-width:1241px) and (max-width:1560px){
          .ms-ellevation-root .ms-nav{ gap:14px; min-height:112px; }
          .ms-ellevation-root .ns-logo{ height:110px !important; margin:-10px 0 !important; }
          .ms-ellevation-root .ns-link{ padding:10px 9px; font-size:0.95rem; }
          .ms-ellevation-root .ns-links-desktop{ gap:2px; }
          .ms-ellevation-root .ns-back-home{ padding:10px 16px; font-size:0.88rem; }
        }

        /* Tablet + mobile: hamburger */
        @media (max-width:1240px){
          .ms-ellevation-root .ms-nav-row{ padding:16px 16px 0; }
          .ms-ellevation-root .ms-nav{ min-height:76px; gap:12px; padding:0 12px 0 10px; }
          .ms-ellevation-root .ns-links-desktop{ display:none; }
          .ms-ellevation-root .ns-menu-toggle{ display:flex; }
          .ms-ellevation-root .ns-logo{ height:110px !important; margin:-17px 0 !important; }
        }
        @media (max-width:560px){
          .ms-ellevation-root .ms-nav{ min-height:60px; }
          .ms-ellevation-root .ns-back-home span{ display:none; }
          .ms-ellevation-root .ns-back-home{ padding:9px 12px; }
          .ms-ellevation-root .ns-logo{ height:88px !important; margin:-14px 0 !important; }
        }

        @media (max-width: 900px){
          .hp-grid{ grid-template-columns:1fr !important; text-align:center; }
          .hp-grid .hp-btn-row{ justify-content:center !important; }
          .ab-feat-section{ grid-template-columns:1fr !important; }
          .jn-stages-grid{ grid-template-columns:1fr !important; }
          .pr-grid{ grid-template-columns:1fr !important; }
          .ev-grid{ grid-template-columns:1fr !important; }
          .st-grid{ grid-template-columns:1fr !important; }
          .jp-row{ grid-template-columns:1fr !important; }
          .vm-grid{ grid-template-columns:1fr !important; }
          .values-grid{ grid-template-columns:repeat(2,1fr) !important; }
          .pathway2-grid{ grid-template-columns:1fr !important; }
          .pathways-grid{ grid-template-columns:repeat(2,1fr) !important; }
          .jf-grid{ grid-template-columns:repeat(3,1fr) !important; }
        }
        @media (max-width: 768px){
          .hp-page{ padding:100px 24px 60px !important; min-height:auto !important; }
          .ab-banner{ padding:60px 24px !important; min-height:auto !important; }
          .ab-feat-section{ padding:56px 24px !important; }
          .ab-stories-teaser{ padding:56px 24px !important; }
          .jn-banner{ padding:56px 24px 48px !important; }
          .jn-stages{ padding:48px 24px 56px !important; }
          .pr-banner{ padding:56px 24px 48px !important; }
          .pr-section{ padding:40px 24px 64px !important; }
          .mb-banner{ padding:56px 24px 48px !important; min-height:clamp(320px, 60vw, 420px) !important; }
          .ev-banner{ padding:56px 24px 48px !important; min-height:clamp(320px, 60vw, 420px) !important; }
          .ev-section{ padding:40px 24px 64px !important; }
          .st-banner{ padding:56px 24px 48px !important; min-height:clamp(320px, 60vw, 420px) !important; }
          .st-section{ padding:48px 24px 64px !important; }
          .jp-banner{ padding:40px 24px 36px !important; min-height:auto !important; }
          .jp-card{ padding:36px 24px 40px !important; }
          .story-section, .story-inner{ padding-left:24px !important; padding-right:24px !important; }
          .values-grid{ grid-template-columns:1fr !important; }
          .pathways-grid{ grid-template-columns:1fr !important; }
          .jf-grid{ grid-template-columns:1fr !important; }
        }
        @media (max-width: 560px){
          .hp-headline{ font-size:2rem !important; }
          .jp-form-title{ font-size:1.5rem !important; }
          .ev-banner{ min-height:300px !important; }
          .mb-banner{ min-height:300px !important; }
          .st-banner{ min-height:300px !important; }
          .jp-banner{ min-height:150px !important; }
        }

        /* ═══════════════════════════════════════
           Home page: Impact / Why We Exist
           ═══════════════════════════════════════ */
        .impact-section { position: relative; overflow: hidden; background: #ffffff; padding: 110px 24px 130px; }
        .impact-inner { position: relative; z-index: 1; max-width: 900px; margin: 0 auto; text-align: center; }
        .impact-blob { position: absolute; border-radius: 50%; pointer-events: none; }
        .impact-blob-1 { top: -100px; right: -80px; width: 380px; height: 380px; background: radial-gradient(circle, rgba(75,30,86,0.08) 0%, transparent 70%); }
        .impact-blob-2 { bottom: -60px; left: -100px; width: 340px; height: 340px; background: radial-gradient(circle, rgba(124,92,191,0.1) 0%, transparent 70%); }
        .impact-eyebrow { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin-bottom: 18px; }
        .impact-title { font-family: 'Astrid Regular', serif; font-size: clamp(36px,5vw,52px); font-weight: 700; line-height: 1.1; color: #4B1E56; margin: 0 0 40px; }
        .impact-glass-card {
  display: inline-block; max-width: 760px; margin: 0 auto;
            background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(124, 92, 191, 0.15); border-radius: 28px; padding: 40px 44px;
          box-shadow: 0 20px 50px rgba(124, 92, 191, 0.1);
          transition: transform 0.4s ease, box-shadow 0.4s ease, background-color 0.3s ease, border-color 0.3s ease;
        }
        .impact-glass-card:hover { transform: translateY(-4px); box-shadow: 0 28px 60px rgba(124, 92, 191, 0.16); }
        .impact-card-title { font-family: 'Montserrat', sans-serif; color: #662369; font-size: 22px; font-weight: 700; margin: 0 0 16px; line-height: 1.3; }
        .impact-card-desc { font-family: 'Montserrat', sans-serif; font-size: 18px; line-height: 1.7; color: #554866; margin: 0; }
       .impact-tags { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px 32px; margin-top: 28px; text-align: left; }
.impact-tag { display: flex; align-items: flex-start; gap: 10px; }
.impact-tag-name { display: block; }
.impact-tag-desc { display: block; font-family: 'Montserrat', sans-serif; font-size: 18px; color: #554866; line-height: 1.5; margin-top: 2px; }
.impact-path { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin-top: 28px; }
@media (max-width: 640px) { .impact-tags { grid-template-columns: 1fr !important; } }
        .impact-tag-icon { color: #662369; font-size: 18px; }
        .impact-tag-name { font-family: 'Astrid Regular', serif; font-size: 18px; font-weight: 700; color: #1a0a2e; }

        /* ═══════════════════════════════════════
           Home page: Community section
           ═══════════════════════════════════════ */
        .welcome-section { background: linear-gradient(180deg, #f6f3fa 0%, #ede7f5 100%); padding: 50px 24px; scroll-margin-top: calc(var(--nav-height, 146px) + 16px); }
        .welcome-grid { max-width: 1140px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 56px; align-items: center; }
        .welcome-eyebrow { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin: 0 0 14px; }
        .welcome-title { font-family: 'Astrid Regular', serif; font-size: clamp(36px,5vw,52px); font-weight: 700; line-height: 1.18; color: #1a0a2e; margin: 0 0 22px; }
        .welcome-desc { font-family: 'Montserrat', sans-serif; font-size: 18px; line-height: 1.75; color: #554866; margin: 0 0 32px; max-width: 460px; }
        .welcome-cta {
          display: inline-flex; align-items: center; gap: 8px; padding: 14px 28px; border-radius: 14px; border: none;
          background: #D7B264; color: #fff; font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: 14px;
          letter-spacing: 0.03em; text-decoration: none; cursor: pointer; box-shadow: 0 4px 14px rgba(75, 30, 86, 0.25);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .welcome-cta:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(75, 30, 86, 0.35); }
        .welcome-image-wrap { position: relative; }
        .welcome-image-frame { border-radius: 28px; overflow: hidden; aspect-ratio: 4 / 3.4; box-shadow: 0 24px 60px rgba(75, 30, 86, 0.18); border: 1px solid rgba(124, 92, 191, 0.2); }
        .welcome-badge {
          position: absolute; bottom: -22px; left: -22px; background: #1a0a2e; border-radius: 18px; padding: 16px 22px;
          box-shadow: 0 14px 34px rgba(0,0,0,0.22); border: 1px solid rgba(255,255,255,0.06); display: flex; align-items: center; gap: 12px;
        }
        .welcome-badge-icon { width: 38px; height: 38px; border-radius: 50%; background: rgba(75, 30, 86, 0.15); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .welcome-badge-title { font-family: 'Astrid Regular', serif; font-size: 18px; font-weight: 700; color: #fff; margin: 0; line-height: 1.2; }
        .welcome-badge-sub { font-family: 'Montserrat', sans-serif; font-size: 14px; color: rgba(255,255,255,0.65); margin: 0; }

        @media (max-width: 868px) {
          .welcome-grid { grid-template-columns: 1fr !important; gap: 60px !important; }
          .welcome-badge { left: 12px !important; bottom: -18px !important; }
        }
        @media (max-width: 640px) {
          .impact-section { padding: 80px 20px 100px !important; }
          .welcome-section { padding: 70px 20px !important; }
          .impact-glass-card { padding: 28px 24px !important; }
        }

        /* ═══════════════════════════════════════
           Home page: Pathways section
           ═══════════════════════════════════════ */
        .pathways-section { background: #ffffff; padding: 100px 24px 110px; }
        .pathways-inner { max-width: 1080px; margin: 0 auto; text-align: center; }
        .pathways-eyebrow { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin-bottom: 16px; }
        .pathways-title { font-family: 'Astrid Regular', serif; font-size: clamp(36px,5vw,52px); font-weight: 700; color: #1a0a2e; margin-bottom: 48px; }
        .pathways-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 22px; }
        .pathways-card { background: rgba(255,255,255,0.85); border: 1px solid rgba(124,92,191,0.15); border-radius: 20px; padding: 30px 24px; box-shadow: 0 4px 32px rgba(75,30,86,0.07); text-align: left; transition: transform 0.25s ease, box-shadow 0.25s ease; }
        .pathways-card:hover { transform: translateY(-4px); box-shadow: 0 10px 40px rgba(75,30,86,0.14); }
        .pathways-card-title { font-family: 'Astrid Regular', serif; font-size: 22px; font-weight: 600; color: #4B1E56; margin-bottom: 10px; }
        .pathways-card-desc { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #554866; line-height: 1.65; }

        /* ═══════════════════════════════════════
           Home page: Hero carousel controls
           ═══════════════════════════════════════ */
        .hp-carousel-toggle:hover{ background:rgba(255,255,255,0.2); border-color:rgba(255,255,255,0.8); transform:translateY(-1px); }
        .hp-carousel-dot:hover{ background:rgba(255,255,255,0.55); transform:translateY(-1px); }

        /* ═══════════════════════════════════════
           Shared: Journey Framework strip
           (Story → Identity → Confidence → Leadership → Impact)
           ═══════════════════════════════════════ */
        .jf-strip { background: linear-gradient(180deg, #f6f3fa 0%, #ede7f5 100%); padding: 56px 24px 72px; }
        .jf-inner { max-width: 1120px; margin: 0 auto; }
        .jf-path { text-align: center; font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin-bottom: 32px; }
        .jf-grid { display: grid; grid-template-columns: repeat(5,1fr); gap: 16px; }
        .jf-card { background: rgba(255,255,255,0.85); border: 1px solid rgba(124,92,191,0.15); border-radius: 16px; padding: 22px 18px; text-align: center; transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease; }
        .jf-card:hover { transform: translateY(-4px); box-shadow: 0 10px 32px rgba(75,30,86,0.14); border-color: rgba(124, 92, 191, 0.3); }
        .jf-card-title { font-family: 'Astrid Regular', serif; font-size: 22px; font-weight: 600; color: #4B1E56; margin-bottom: 8px; }
        .jf-card-desc { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #554866; line-height: 1.5; }

        /* ═══════════════════════════════════════
           Shared: narrative / story-style text blocks
           ═══════════════════════════════════════ */
        .story-section { background: #ffffff; padding: 96px 24px 80px; }
        .story-inner { max-width: 760px; margin: 0 auto; }
        .story-inner-narrow { max-width: 820px; text-align: center; padding: 0 24px; }
        .story-framework-lead { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #554866; line-height: 1.8; }
        .story-eyebrow { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin-bottom: 14px; }
        .story-title { font-family: 'Astrid Regular', serif; font-size: clamp(36px,5vw,52px); font-weight: 700; color: #1a0a2e; margin-bottom: 10px; }
        .story-subtitle { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 500; color: #8a5a97; margin-bottom: 28px; }
        .story-p { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #554866; line-height: 1.85; margin-bottom: 18px; }
        .story-p-strong { font-weight: 600; color: #4B1E56; }
        .story-inline-list { list-style: none; display: flex; flex-wrap: wrap; gap: 12px 22px; margin-top: 8px; }
        .story-inline-list li { font-family: 'Montserrat', sans-serif; font-size: 18px; color: #554866; display: flex; align-items: center; gap: 8px; }
        .story-inline-list li::before { content: "✓"; color: #4B1E56; font-weight: 700; }

        /* ═══════════════════════════════════════
           Shared: Vision & Mission
           ═══════════════════════════════════════ */
        .vm-section { background: #ffffff; padding: 88px 24px; }
        .vm-grid { max-width: 1080px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
        .vm-card { background: linear-gradient(180deg, #f6f3fa 0%, #ede7f5 100%); border: 1px solid rgba(124, 92, 191, 0.15); border-top: 3px solid #4B1E56; border-radius: 22px; padding: 40px 36px; box-shadow: 0 4px 32px rgba(75,30,86,0.07); transition: transform 0.3s ease, box-shadow 0.3s ease; }
        .vm-card:hover { transform: translateY(-5px); box-shadow: 0 14px 44px rgba(75,30,86,0.14); }
        .vm-card:nth-child(2) { border-top-color: #D7B264; }
        .vm-eyebrow { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin-bottom: 16px; }
        .vm-text { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #554866; line-height: 1.85; }

        /* ═══════════════════════════════════════
           Shared: Values grid
           ═══════════════════════════════════════ */
        .values-section { background: #ffffff; padding: 96px 24px; }
        .values-inner { max-width: 1120px; margin: 0 auto; text-align: center; }
        .values-eyebrow { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin-bottom: 40px; }
        .values-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 24px; }
        .values-card { background: rgba(255,255,255,0.85); border: 1px solid rgba(124,92,191,0.15); border-radius: 20px; padding: 30px 26px; text-align: left; box-shadow: 0 4px 32px rgba(75,30,86,0.07); }
        .values-card-title { font-family: 'Astrid Regular', serif; font-size: 22px; font-weight: 600; color: #4B1E56; margin-bottom: 10px; }
        .values-card-desc { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #554866; line-height: 1.7; }

        /* ═══════════════════════════════════════
           Shared: Focus icon row (used in About + Journey)
           ═══════════════════════════════════════ */
        .focus-section { background: linear-gradient(180deg, #f6f3fa 0%, #ede7f5 100%); padding: 96px 24px; }
        .focus-inner { max-width: 800px; margin: 0 auto; text-align: center; }
        .focus-eyebrow { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin-bottom: 16px; }
        .focus-title { font-family: 'Astrid Regular', serif; font-size: clamp(36px,5vw,52px); font-weight: 700; color: #1a0a2e; margin-bottom: 36px; }
        .icon-tags-row { display: flex; justify-content: center; gap: 30px; flex-wrap: wrap; margin-bottom: 28px; }
        .icon-tag { display: flex; align-items: center; gap: 8px; }
        .icon-tag-icon { color: #662369; font-size: 18px; }
        .icon-tag-label { font-family: 'Astrid Regular', serif; font-size: 18px; font-weight: 700; color: #1a0a2e; }
        .focus-note { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #554866; }

        /* ═══════════════════════════════════════
           Shared: Two Pathways / Ecosystem cards
           ═══════════════════════════════════════ */
        .pathway2-section { background: #ffffff; padding: 96px 24px; }
        .pathway2-inner { max-width: 1000px; margin: 0 auto; text-align: center; }
        .pathway2-eyebrow { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin-bottom: 36px; }
        .pathway2-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; text-align: left; }
        .pathway2-card { background: rgba(255,255,255,0.85); border: 1px solid rgba(124,92,191,0.15); border-radius: 22px; padding: 34px 30px; box-shadow: 0 4px 32px rgba(75,30,86,0.07); }
        .pathway2-card-dark { background: #1a0a2e; border: none; color: #fff; box-shadow: 0 8px 48px rgba(26,10,46,0.3); }
        .pathway2-card-title { font-family: 'Astrid Regular', serif; font-size: 22px; font-weight: 600; margin-bottom: 12px; color: #1a0a2e; }
        .pathway2-card-dark .pathway2-card-title { color: #fff; }
        .pathway2-card-desc { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #554866; line-height: 1.7; }
        .pathway2-card-dark .pathway2-card-desc { color: rgba(255,255,255,0.8); }
        .pathway2-list { list-style: none; display: flex; flex-direction: column; gap: 8px; }
        .pathway2-list li { font-family: 'Montserrat', sans-serif; font-size: 18px; color: #554866; }
        .pathway2-card-dark .pathway2-list li { color: rgba(255,255,255,0.82); }
        .pathway2-list li::before { content: "• "; color: #4B1E56; font-weight: 700; }
        .pathway2-card-dark .pathway2-list li::before { color: #EFBF68; }
        .pathway2-note { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #554866; margin-top: 32px; }

        /* ═══════════════════════════════════════
           Shared: Bullet list section (Who We Support / Who Is This For)
           ═══════════════════════════════════════ */
        .bullet-section { background: linear-gradient(180deg, #f6f3fa 0%, #ede7f5 100%); padding: 90px 24px; }
        .bullet-inner { max-width: 760px; margin: 0 auto; text-align: center; }
        .bullet-eyebrow { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #662369; margin-bottom: 14px; }
        .bullet-title { font-family: 'Astrid Regular', serif; font-size: clamp(36px,5vw,52px); font-weight: 700; color: #1a0a2e; margin-bottom: 32px; }
        .bullet-list { list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 14px 32px; text-align: left; margin-bottom: 20px; }
        .bullet-list li { font-family: 'Montserrat', sans-serif; font-size: 18px; color: #554866; display: flex; align-items: center; gap: 10px; }
        .bullet-list li::before { content: "◈"; color: #4B1E56; font-size: 0.8rem; }
        .bullet-note { font-family: 'Montserrat', sans-serif; font-size: 18px; font-style: italic; color: #662369; margin-top: 12px; }
        @media (max-width: 640px) { .bullet-list { grid-template-columns: 1fr !important; } }

        /* ═══════════════════════════════════════
           Shared: Closing CTA
           ═══════════════════════════════════════ */
        .closing-cta { position: relative; overflow: hidden; padding: 96px 24px; text-align: center; }
        .closing-cta-bg { position: absolute; inset: 0; background: linear-gradient(135deg, #1a0a2e 0%, #4B1E56 100%); z-index: 0; }
        .closing-cta-inner { position: relative; z-index: 1; max-width: 700px; margin: 0 auto; }
        .closing-cta-eyebrow { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #EFBF68; margin-bottom: 16px; }
        .closing-cta-title { font-family: 'Astrid Regular', serif; font-size: clamp(36px,5vw,52px); font-weight: 700; color: #fff; margin-bottom: 18px; }
        .closing-cta-body { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: rgba(255,255,255,0.85); line-height: 1.8; margin-bottom: 32px; }
        .closing-cta-btns { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
        .closing-btn-solid, .closing-btn-outline {
          font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.1em;
          padding: 13px 30px; border-radius: 100px; cursor: pointer; transition: all 0.2s ease;
        }
        .closing-btn-solid { border: none; background: #D7B264; color: #fff; box-shadow: 0 4px 20px rgba(0,0,0,0.3); }
        .closing-btn-outline { border: 1.5px solid rgba(255,255,255,0.5); background: transparent; color: #fff; }

        /* ═══════════════════════════════════════
           Journey Stages — redesigned cards
           ═══════════════════════════════════════ */
        .jn-stage-card {
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
          display: flex;
          flex-direction: column;
        }
        .jn-stage-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 16px 48px rgba(75,30,86,0.16);
          border-color: rgba(124, 92, 191, 0.3);
        }
        .jn-stage-num {
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 52px;
          border-radius: 14px;
          background: linear-gradient(135deg, rgba(75,30,86,0.10) 0%, rgba(215,178,100,0.14) 100%);
          font-size: 1.3rem !important;
          margin-bottom: 18px !important;
        }
        .jn-stage-heading {
          font-family: 'Montserrat', sans-serif;
          font-size: 18px;
          font-weight: 600;
          letter-spacing: 0.03em;
          color: #8a5a97;
          margin-bottom: 14px;
        }
        .jn-stage-outcomes {
          margin-top: 22px;
          padding-top: 20px;
          border-top: 1px solid rgba(124, 92, 191, 0.14);
        }
        .jn-stage-outcomes-label {
          display: block;
          font-family: 'Montserrat', sans-serif;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #662369;
          margin-bottom: 12px;
        }
        .jn-stage-outcomes ul {
          list-style: none;
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding: 0;
          margin: 0;
        }
        .jn-stage-outcomes li {
          font-family: 'Montserrat', sans-serif;
          font-size: 0.78rem;
          font-weight: 500;
          color: #4B1E56;
          background: rgba(75, 30, 86, 0.07);
          border: 1px solid rgba(75, 30, 86, 0.12);
          padding: 6px 14px;
          border-radius: 100px;
        }

        /* ═══════════════════════════════════════
           Programs Page — redesigned cards
           Distinct accent colour per card, icon badge,
           floating glow, pill-style feature chips and a
           full-width CTA button.
           ═══════════════════════════════════════ */
        .pr-card {
          position: relative;
          overflow: hidden;
          background: #ffffff;
          border: 1px solid rgba(124, 92, 191, 0.14);
          border-radius: 24px;
          padding: 40px 32px 32px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 6px 28px rgba(75,30,86,0.07);
          transition: transform 0.35s cubic-bezier(.22,1,.36,1), box-shadow 0.35s ease, border-color 0.35s ease;
        }
        .pr-card::before {
          content: "";
          position: absolute; top: 0; left: 0; right: 0; height: 5px;
          background: linear-gradient(90deg, var(--pr-accent-1, #4B1E56), var(--pr-accent-2, #D7B264));
        }
        .pr-card-0 { --pr-accent-1: #4B1E56; --pr-accent-2: #8a5a97; }
        .pr-card-1 { --pr-accent-1: #662369; --pr-accent-2: #D7B264; }
        .pr-card-2 { --pr-accent-1: #6b2f7a; --pr-accent-2: #b98fd1; }
        .pr-card:hover {
          transform: translateY(-10px);
          box-shadow: 0 26px 60px rgba(75,30,86,0.18);
          border-color: rgba(124, 92, 191, 0.32);
        }
        .pr-card-glow {
          position: absolute;
          top: -60px; right: -60px;
          width: 180px; height: 180px;
          border-radius: 50%;
          background: radial-gradient(circle, var(--pr-accent-1, #4B1E56) 0%, transparent 70%);
          opacity: 0.10;
          pointer-events: none;
          transition: opacity 0.35s ease, transform 0.35s ease;
        }
        .pr-card:hover .pr-card-glow { opacity: 0.18; transform: scale(1.15); }
        .pr-card-icon {
          width: 56px; height: 56px;
          border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, var(--pr-accent-1, #4B1E56) 0%, var(--pr-accent-2, #8a5a97) 100%);
          color: #fff;
          margin-bottom: 20px;
          box-shadow: 0 8px 20px rgba(75,30,86,0.28);
          position: relative; z-index: 1;
        }
        .pr-card-tag {
          display: inline-block;
          font-family: 'Montserrat', sans-serif;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--pr-accent-1, #4B1E56);
          margin-bottom: 10px;
          position: relative; z-index: 1;
        }
        .pr-card-title {
          font-family: 'Astrid Regular', serif;
          font-size: 22px;
          font-weight: 600;
          color: #1a0a2e;
          margin-bottom: 12px;
          line-height: 1.25;
          position: relative; z-index: 1;
        }
        .pr-card-body {
          font-family: 'Montserrat', sans-serif;
          font-size: 18px;
          font-weight: 300;
          color: #554866;
          line-height: 1.7;
          margin-bottom: 22px;
          position: relative; z-index: 1;
        }
        .pr-card-label {
          font-family: 'Montserrat', sans-serif;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #8a5a97;
          margin-bottom: 12px;
          position: relative; z-index: 1;
        }
        .pr-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-bottom: 28px;
          position: relative; z-index: 1;
        }
        .pr-list-item {
          display: flex;
          align-items: center;
          gap: 9px;
          font-family: 'Montserrat', sans-serif;
          font-size: 18px;
          color: #3d2e47;
          font-weight: 400;
        }
        .pr-list-check {
          flex-shrink: 0;
          color: #fff;
          background: var(--pr-accent-1, #4B1E56);
          border-radius: 50%;
          padding: 3px;
          box-sizing: content-box;
        }
        .pr-book-btn {
          margin-top: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-family: 'Montserrat', sans-serif;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.12em;
          padding: 15px;
          border-radius: 100px;
          border: none;
          background: #d7b264;
          color: #fff;
          cursor: pointer;
          transition: transform 0.25s ease, box-shadow 0.25s ease, opacity 0.2s ease;
          box-shadow: 0 8px 22px rgba(75,30,86,0.28);
          position: relative; z-index: 1;
        }
        .pr-book-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(75,30,86,0.36); opacity: 1; }
        .pr-book-btn svg { transition: transform 0.25s ease; }
        .pr-book-btn:hover svg { transform: translateX(3px); }

        [data-theme="dark"] .pr-card { background: #1f1330 !important; border-color: rgba(155,109,190,0.16) !important; box-shadow: 0 6px 28px rgba(0,0,0,0.35) !important; }
        [data-theme="dark"] .pr-card:hover { box-shadow: 0 26px 60px rgba(0,0,0,0.55) !important; border-color: rgba(155, 109, 190, 0.4) !important; }
        [data-theme="dark"] .pr-card-title { color: #f3ecff !important; }
        [data-theme="dark"] .pr-card-body { color: #d9a8cd !important; }
        [data-theme="dark"] .pr-card-label { color: #c9a3d9 !important; }
        [data-theme="dark"] .pr-list-item { color: #e8ddf5 !important; }
        [data-theme="dark"] .pr-card-tag { filter: brightness(1.4); }

        @media (max-width: 900px) {
          .pr-grid { grid-template-columns: 1fr !important; }
        }

        /* ═══════════════════════════════════════
           Membership Page
           Four plan cards (Discover / Rise / Elevate / Legacy) with an accent
           colour each, then a comparison table that scrolls sideways on
           small screens with a sticky "Feature" column.
           ═══════════════════════════════════════ */
        .mb-plans { background: linear-gradient(180deg, #ffffff 0%, #f6f3fa 100%); padding: 24px 24px 104px; }
        .mb-plans-head { max-width: 900px; margin: 0 auto 44px; text-align: center; }
        .mb-plans-head .bullet-title { margin-bottom: 0; }
        .mb-split { max-width: 1180px; margin: 0 auto; display: grid; grid-template-columns: minmax(300px, 390px) minmax(0, 1fr); gap: 32px; align-items: start; }

        /* LEFT — selector */
        .mb-list-col { display: flex; flex-direction: column; gap: 14px; }
        .mb-tab-0 { --mb-a1: #4B1E56; --mb-a2: #8a5a97; }
        .mb-tab-1 { --mb-a1: #662369; --mb-a2: #D7B264; }
        .mb-tab-2 { --mb-a1: #6b2f7a; --mb-a2: #b98fd1; }
        .mb-tab-3 { --mb-a1: #3a1a48; --mb-a2: #D7B264; }
        .mb-tab {
          display: flex; align-items: center; gap: 14px; width: 100%; text-align: left;
          padding: 16px 18px; border-radius: 18px; cursor: pointer;
          background: rgba(255,255,255,0.75); border: 1px solid rgba(124, 92, 191, 0.14);
          color: #1a0a2e; font-family: 'Montserrat', sans-serif;
          transition: background 0.25s ease, box-shadow 0.25s ease, color 0.25s ease, border-color 0.25s ease;
        }
        .mb-tab:hover { opacity: 1; transform: none; filter: none; background: #ffffff; border-color: rgba(124, 92, 191, 0.35); box-shadow: 0 8px 24px rgba(75,30,86,0.10); }
        .mb-tab:focus-visible { outline: 3px solid rgba(215,178,100,0.7); outline-offset: 2px; }
        .mb-tab.active {
          background: linear-gradient(135deg, #6b2f7a 0%, #4B1E56 100%);
          border-color: transparent; color: #ffffff; box-shadow: 0 16px 34px rgba(75,30,86,0.30);
        }
        .mb-tab-avatar {
          flex-shrink: 0; width: 48px; height: 48px; border-radius: 50%;
          display: inline-flex; align-items: center; justify-content: center;
          background: rgba(75,30,86,0.08); color: var(--mb-a1, #4B1E56);
          transition: background 0.25s ease, color 0.25s ease;
        }
        .mb-tab.active .mb-tab-avatar { background: rgba(255,255,255,0.18); color: #ffffff; }
        .mb-tab-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
        .mb-tab-name { font-size: 1rem; font-weight: 700; letter-spacing: 0.01em; }
        .mb-tab-sub { font-size: 0.74rem; font-weight: 400; color: #8a5a97; line-height: 1.35; }
        .mb-tab.active .mb-tab-sub { color: rgba(255,255,255,0.82); }
        .mb-tab-price { flex-shrink: 0; display: flex; flex-direction: column; align-items: flex-end; line-height: 1.15; }
        .mb-tab-price strong { font-size: 1.12rem; font-weight: 700; color: #4B1E56; }
        .mb-tab-price small { font-size: 0.66rem; font-weight: 500; color: #8a5a97; }
        .mb-tab.active .mb-tab-price strong { color: #ffffff; }
        .mb-tab.active .mb-tab-price small { color: rgba(255,255,255,0.8); }
        .mb-list-note { font-family: 'Montserrat', sans-serif; font-size: 0.78rem; font-style: italic; color: #8a5a97; padding: 4px 6px 0; }

        /* RIGHT — details panel */
        .mb-panel-0 { --mb-a1: #4B1E56; --mb-a2: #8a5a97; --mb-a3: #2d1740; }
        .mb-panel-1 { --mb-a1: #662369; --mb-a2: #D7B264; --mb-a3: #3a1a48; }
        .mb-panel-2 { --mb-a1: #6b2f7a; --mb-a2: #b98fd1; --mb-a3: #2d1740; }
        .mb-panel-3 { --mb-a1: #3a1a48; --mb-a2: #D7B264; --mb-a3: #1a0a2e; }
        .mb-panel {
          position: relative; overflow: hidden; background: #ffffff;
          border: 1px solid rgba(124, 92, 191, 0.16); border-radius: 28px;
          padding: 40px 40px 36px; box-shadow: 0 20px 60px rgba(75,30,86,0.12);
          animation: mbPanelIn 0.45s cubic-bezier(.22,1,.36,1) both;
        }
        @keyframes mbPanelIn { from { opacity: 0; transform: translateX(18px); } to { opacity: 1; transform: translateX(0); } }
        .mb-panel-glow { position: absolute; top: -80px; right: -80px; width: 260px; height: 260px; border-radius: 50%; background: radial-gradient(circle, var(--mb-a1, #4B1E56) 0%, transparent 70%); opacity: 0.12; pointer-events: none; }
        .mb-panel-top { position: relative; z-index: 1; display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 36px; align-items: center; }

        .mb-arch {
          width: 220px; height: 290px; padding: 6px; box-sizing: border-box;
          border-radius: 110px 110px 26px 26px; background: var(--mb-a2, #8a5a97);
          box-shadow: 0 16px 36px rgba(75,30,86,0.22);
        }
        .mb-arch-inner {
          width: 100%; height: 100%; border-radius: 104px 104px 20px 20px;
          background: linear-gradient(165deg, var(--mb-a1, #4B1E56) 0%, var(--mb-a3, #2d1740) 100%);
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 24px 12px 20px; text-align: center; color: #ffffff;
        }
        .mb-arch-icon { width: 52px; height: 52px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.14); color: #EFBF68; margin-bottom: 8px; }
        .mb-arch-name { font-family: 'Astrid Regular', serif; font-size: 1.2rem; font-weight: 600; letter-spacing: 0.02em; }
        .mb-arch-price { font-family: 'Astrid Regular', serif; font-size: 2.7rem; font-weight: 700; line-height: 1.05; margin-top: 6px; }
        .mb-arch-unit { font-family: 'Montserrat', sans-serif; font-size: 0.76rem; font-weight: 500; color: rgba(255,255,255,0.8); }
        .mb-arch-alt { font-family: 'Montserrat', sans-serif; font-size: 0.78rem; font-weight: 600; color: #EFBF68; margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.22); width: 78%; }

        .mb-panel-body { min-width: 0; }
        .mb-pill { display: inline-block; font-family: 'Montserrat', sans-serif; font-size: 0.68rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #4B1E56; background: rgba(75,30,86,0.07); border: 1px solid rgba(75,30,86,0.14); padding: 5px 14px; border-radius: 100px; }
        .mb-rule { display: block; width: 34px; height: 2px; background: #D7B264; margin: 16px 0 12px; }
        .mb-panel-title { font-family: 'Astrid Regular', serif; font-size: clamp(1.7rem, 3vw, 2.2rem); font-weight: 700; line-height: 1.15; color: var(--mb-a1, #4B1E56); margin-bottom: 10px; }
        .mb-panel-quote { font-family: 'Astrid Regular', serif; font-size: 1.08rem; font-style: italic; color: #554866; line-height: 1.55; margin-bottom: 20px; }

        .mb-card-label { font-family: 'Montserrat', sans-serif; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #8a5a97; margin-bottom: 12px; }
        .mb-chips { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 4px; }
        .mb-chips li { font-family: 'Montserrat', sans-serif; font-size: 0.76rem; font-weight: 500; color: #4B1E56; background: rgba(75, 30, 86, 0.07); border: 1px solid rgba(75, 30, 86, 0.12); padding: 6px 13px; border-radius: 100px; }

        .mb-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 8px; margin-top: 24px;
          font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.14em;
          padding: 14px 30px; border-radius: 100px; border: none; background: #D7B264; color: #fff; cursor: pointer;
          box-shadow: 0 8px 22px rgba(75,30,86,0.28);
          transition: transform 0.25s ease, box-shadow 0.25s ease, opacity 0.2s ease;
        }
        .mb-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(75,30,86,0.36); opacity: 1; }
        .mb-btn svg { transition: transform 0.25s ease; }
        .mb-btn:hover svg { transform: translateX(3px); }

        .mb-panel-bottom { position: relative; z-index: 1; margin-top: 32px; padding-top: 28px; border-top: 1px solid rgba(124, 92, 191, 0.16); }
        .mb-list { list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 32px; margin-bottom: 26px; }
        .mb-list-item { display: flex; align-items: flex-start; gap: 10px; font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 400; line-height: 1.5; color: #3d2e47; }
        .mb-list-item-lead { grid-column: 1 / -1; font-weight: 700; color: #1a0a2e; }
        .mb-list-check { flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; margin-top: 1px; border-radius: 50%; background: var(--mb-a1, #4B1E56); color: #fff; }
        .mb-list-check svg { width: 11px; height: 11px; }

        .mb-outcome { padding: 16px 20px; border-radius: 14px; background: rgba(215, 178, 100, 0.12); border-left: 3px solid #D7B264; }
        .mb-outcome-label { display: block; font-family: 'Montserrat', sans-serif; font-size: 0.66rem; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #8a5a97; margin-bottom: 6px; }
        .mb-outcome-text { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 500; color: #1a0a2e; line-height: 1.55; }

        /* Comparison table */
        .mb-compare { background: linear-gradient(180deg, #f6f3fa 0%, #ede7f5 100%); padding: 96px 24px 104px; }
        .mb-compare-inner { max-width: 1040px; margin: 0 auto; text-align: center; }
        .mb-table-wrap {
          overflow-x: auto; -webkit-overflow-scrolling: touch; text-align: left;
          background: #ffffff; border: 1px solid rgba(124, 92, 191, 0.16); border-radius: 20px;
          box-shadow: 0 8px 40px rgba(75,30,86,0.10);
        }
        .mb-table-wrap:focus-visible { outline: 3px solid rgba(75,30,86,0.35); outline-offset: 2px; }
        .mb-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 980px; }
        .mb-table thead th {
          background: linear-gradient(135deg, #6b2f7a 0%, #4B1E56 100%); color: #ffffff;
          font-family: 'Astrid Regular', serif; font-size: 22px; font-weight: 600; letter-spacing: 0.02em;
          text-align: center; padding: 22px 18px; white-space: nowrap;
        }
        .mb-table thead th.mb-th-feature { text-align: left; font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; padding-left: 24px; }
        .mb-table tbody th, .mb-table tbody td { padding: 18px 18px; border-bottom: 1px solid rgba(124, 92, 191, 0.12); font-family: 'Montserrat', sans-serif; font-size: 18px; line-height: 1.45; color: #3d2e47; vertical-align: middle; }
        .mb-table tbody th { text-align: left; font-weight: 600; color: #1a0a2e; padding-left: 22px; background: #ffffff; position: sticky; left: 0; z-index: 1; min-width: 210px; }
        .mb-table tbody td { text-align: center; font-weight: 400; }
        .mb-table tbody tr:nth-child(even) th, .mb-table tbody tr:nth-child(even) td { background: #faf7fd; }
        .mb-table tbody tr:last-child th, .mb-table tbody tr:last-child td { border-bottom: none; }
        .mb-table thead th.mb-th-feature { position: sticky; left: 0; z-index: 2; }
        .mb-row-strong td { font-weight: 700; color: #4B1E56; }
        .mb-yes { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 50%; background: rgba(75, 30, 86, 0.10); color: #4B1E56; }
        .mb-yes svg { width: 17px; height: 17px; }
        .mb-no { color: #b09fc0; font-weight: 400; }
        .mb-text { display: inline-block; }
        .mb-table-hint { display: none; font-family: 'Montserrat', sans-serif; font-size: 14px; font-style: italic; color: #8a5a97; margin-top: 14px; }
        @media (max-width: 1000px) {
          .mb-split { grid-template-columns: 1fr !important; gap: 24px !important; }
          .mb-list-col { flex-direction: row !important; overflow-x: auto; scroll-snap-type: x mandatory; padding: 4px 2px 12px; -webkit-overflow-scrolling: touch; }
          .mb-tab { min-width: 250px; flex-shrink: 0; scroll-snap-align: start; }
          .mb-list-note { display: none; }
        }
        @media (max-width: 768px) {
          .mb-plans { padding: 16px 16px 72px !important; }
          .mb-compare { padding: 72px 16px 80px !important; }
          .mb-panel { padding: 30px 22px 28px !important; border-radius: 22px !important; }
          .mb-panel-top { grid-template-columns: 1fr !important; gap: 26px !important; }
          .mb-arch { width: 220px; margin: 0 auto; }
          .mb-panel-body { text-align: center; }
          .mb-rule { margin-left: auto !important; margin-right: auto !important; }
          .mb-chips { justify-content: center; }
          .mb-table-hint { display: block; }
        }
        @media (max-width: 560px) {
          .mb-list { grid-template-columns: 1fr !important; }
          .mb-tab { min-width: 225px; padding: 14px; }
          .mb-tab-avatar { width: 42px; height: 42px; }
          .mb-btn { width: 100%; }
          .mb-table tbody th { min-width: 190px; font-size: 16px; }
          .mb-table tbody td { font-size: 16px; }
        }

        /* ═══════════════════════════════════════
           Membership: Referral & Community Impact section (new)
           ═══════════════════════════════════════ */
        .mb-impact { background: #ffffff; padding: 96px 24px 104px; }
        .mb-impact-inner { max-width: 1040px; margin: 0 auto; text-align: center; }
        .mb-impact-text { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #554866; line-height: 1.8; max-width: 860px; margin: 0 auto 28px; text-align: left; }
        .mb-impact-lead { font-family: 'Astrid Regular', serif; font-size: 1.4rem; font-style: italic; color: #4B1E56; margin-bottom: 18px; }
        .mb-impact-sub { font-family: 'Astrid Regular', serif; font-size: clamp(26px,3.4vw,36px); font-weight: 700; color: #1a0a2e; margin: 64px 0 18px; }
        .mb-impact .mb-table.mb-table-sm { min-width: 0; }
        .mb-impact .mb-table-sm tbody td { text-align: left; }
        .mb-impact .mb-table-sm tbody th { min-width: 0; position: static; }
        .mb-impact .mb-table-sm thead th { text-align: left; font-size: 14px; letter-spacing: 0.1em; text-transform: uppercase; font-family: 'Montserrat', sans-serif; padding-left: 24px; }
        .mb-impact .mb-table-wrap { margin-bottom: 8px; }
        @media (max-width: 768px) {
          .mb-impact { padding: 72px 16px 80px !important; }
        }

        /* ── Dark Mode Overrides ── */
        .acc-item { max-width: 1000px; margin: 0 auto; border-bottom: 1px solid rgba(124,92,191,0.25); border-top: 1px solid rgba(124,92,191,0.25); text-align: left; }
.acc-head {
  width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 16px;
  padding: 26px 8px; background: transparent; border: none; cursor: pointer; text-align: left;
  font-family: 'Astrid Regular', serif; font-size: 22px; font-weight: 600; color: #1a0a2e;
}
.acc-head:hover { opacity: 1; transform: none; filter: none; color: #662369; }
.acc-head:focus-visible { outline: 3px solid rgba(215,178,100,0.7); outline-offset: 2px; }
.acc-icon {
  flex-shrink: 0; width: 38px; height: 38px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  background: rgba(75,30,86,0.08); color: #4B1E56; transition: transform 0.3s ease, background 0.3s ease;
}
.acc-item.open .acc-icon { transform: rotate(45deg); background: #D7B264; color: #fff; }
.acc-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.35s ease; }
.acc-item.open .acc-panel { grid-template-rows: 1fr; }
.acc-panel-inner { overflow: hidden; visibility: hidden; transition: visibility 0.35s; }
.acc-item.open .acc-panel-inner { visibility: visible; }
.acc-body { padding: 4px 8px 36px; }
        [data-theme="dark"] .ms-ellevation-root { background: #0d0614 !important; color: #e8e0f8 !important; }

        /* Navbar (pill background; sizes are set in the scoped block above) */
        [data-theme="dark"] .ms-ellevation-root .ms-nav { background: rgba(22, 13, 34, 0.92) !important; border-color: rgba(155, 109, 190, 0.15) !important; }
        [data-theme="dark"] .ms-ellevation-root .ms-nav.ms-nav-scrolled { box-shadow: 0 4px 32px rgba(0, 0, 0, 0.35) !important; }
        [data-theme="dark"] .ms-ellevation-root .ns-logo { filter: none; }
        [data-theme="dark"] .ns-link { color: #d9a8cd !important; }
        [data-theme="dark"] .ns-link:hover { background: rgba(217, 168, 205, 0.1) !important; }
        [data-theme="dark"] .ns-link.active { color: #ffffff !important; }
        [data-theme="dark"] .ns-back-home { color: #d9a8cd !important; background: rgba(217, 168, 205, 0.1) !important; border-color: rgba(217, 168, 205, 0.25) !important; }
        [data-theme="dark"] .ns-menu-toggle { background: rgba(217, 168, 205, 0.1) !important; }
        [data-theme="dark"] .ns-menu-toggle span { background: #d9a8cd !important; }
        [data-theme="dark"] .ns-mobile-menu.open { background: rgba(22, 13, 34, 0.97) !important; border-color: rgba(155, 109, 190, 0.15) !important; }
        [data-theme="dark"] .ns-mobile-link { color: #d9a8cd !important; }
        [data-theme="dark"] .ns-mobile-link:hover { background: rgba(217, 168, 205, 0.1) !important; }
        [data-theme="dark"] .ns-mobile-link.active { color: #ffffff !important; }
[data-theme="dark"] .acc-item { border-color: rgba(155,109,190,0.3) !important; }
[data-theme="dark"] .acc-head { color: #f3ecff !important; }
[data-theme="dark"] .acc-head:hover { color: #e8b8f0 !important; }
[data-theme="dark"] .acc-icon { background: rgba(217,168,205,0.12) !important; color: #e8b8f0 !important; }
[data-theme="dark"] .acc-item.open .acc-icon { background: #D7B264 !important; color: #fff !important; }
        [data-theme="dark"] .hp-headline, [data-theme="dark"] .ab-banner-title, [data-theme="dark"] .jn-banner-title,
        [data-theme="dark"] .pr-title, [data-theme="dark"] .ev-title, [data-theme="dark"] .st-banner-title, [data-theme="dark"] .jp-banner-title,
        [data-theme="dark"] .mb-banner-title { color: #ffffff !important; }
        [data-theme="dark"] .hp-sub, [data-theme="dark"] .ab-banner-sub, [data-theme="dark"] .jn-banner-sub,
        [data-theme="dark"] .pr-sub, [data-theme="dark"] .ev-sub, [data-theme="dark"] .st-banner-sub { color: rgba(255,255,255,0.9) !important; }
        [data-theme="dark"] .hp-eyebrow, [data-theme="dark"] .ab-eye, [data-theme="dark"] .jn-eye,
        [data-theme="dark"] .pr-eye, [data-theme="dark"] .ev-eye, [data-theme="dark"] .mb-eye, [data-theme="dark"] .vm-eyebrow { color: #EFBF68 !important; }
        [data-theme="dark"] .jn-stage-card,
        [data-theme="dark"] .ev-card, [data-theme="dark"] .st-card, [data-theme="dark"] .jp-card,
        [data-theme="dark"] .pathways-card, [data-theme="dark"] .jf-card, [data-theme="dark"] .values-card,
        [data-theme="dark"] .pathway2-card, [data-theme="dark"] .vm-card { background: #1f1330 !important; border-color: rgba(155, 109, 190, 0.15) !important; box-shadow: 0 8px 48px rgba(0, 0, 0, 0.5) !important; }
        [data-theme="dark"] .vm-card { border-top-color: rgba(155, 109, 190, 0.35) !important; }
        [data-theme="dark"] .jn-stage-desc,
        [data-theme="dark"] .ev-card-desc, [data-theme="dark"] .st-quote,
        [data-theme="dark"] .jp-form-sub, [data-theme="dark"] .jp-agree-text, [data-theme="dark"] .story-p,
        [data-theme="dark"] .story-framework-lead, [data-theme="dark"] .jf-card-desc, [data-theme="dark"] .values-card-desc,
        [data-theme="dark"] .pathways-card-desc, [data-theme="dark"] .bullet-list li, [data-theme="dark"] .welcome-desc,
        [data-theme="dark"] .focus-note, [data-theme="dark"] .pathway2-card-desc, [data-theme="dark"] .jn-stage-heading,
        [data-theme="dark"] .vm-text, [data-theme="dark"] .ev-card-loc, [data-theme="dark"] .st-role,
        [data-theme="dark"] .jp-success-text, [data-theme="dark"] .pathway2-note,
        [data-theme="dark"] .bullet-note, [data-theme="dark"] .pathway2-list li { color: #d9a8cd !important; }
        [data-theme="dark"] .jp-input, [data-theme="dark"] .jp-select, [data-theme="dark"] .jp-textarea { background: #0d0614 !important; border-color: rgba(155, 109, 190, 0.3) !important; color: #e8e0f8 !important; }
        [data-theme="dark"] .jp-input::placeholder, [data-theme="dark"] .jp-textarea::placeholder { color: rgba(232, 224, 248, 0.35) !important; }
        [data-theme="dark"] .jp-tabBtn { border-color: rgba(155, 109, 190, 0.3) !important; color: #d9a8cd !important; }
        [data-theme="dark"] .jp-tagline, [data-theme="dark"] .jp-success-title, [data-theme="dark"] .jp-agree-link { color: #e8b8f0 !important; }
        [data-theme="dark"] .jp-eyebrow-txt { color: #EFBF68 !important; }
        [data-theme="dark"] .jp-line { background: rgba(217,168,205,0.4) !important; }
        [data-theme="dark"] .ab-btn-outline { border-color: rgba(217,168,205,0.4) !important; color: #ffffff !important; }
        [data-theme="dark"] .ab-stories-teaser-bg { background: linear-gradient(135deg, #1c1130 0%, #0d0614 100%) !important; }
        [data-theme="dark"] .jn-stages { background: linear-gradient(135deg, #1c1130 0%, #0d0614 100%) !important; }
        [data-theme="dark"] .pr-section { background: linear-gradient(135deg, #1c1130 0%, #0d0614 100%) !important; }
        [data-theme="dark"] .ev-section { background: linear-gradient(135deg, #1c1130 0%, #0d0614 100%) !important; }
        [data-theme="dark"] .st-section { background: linear-gradient(135deg, #1c1130 0%, #0d0614 100%) !important; }

        [data-theme="dark"] .impact-section { background: linear-gradient(180deg, #0d0614 0%, #160d22 100%) !important; }
        [data-theme="dark"] .impact-eyebrow, [data-theme="dark"] .welcome-eyebrow, [data-theme="dark"] .pathways-eyebrow,
        [data-theme="dark"] .story-eyebrow, [data-theme="dark"] .values-eyebrow, [data-theme="dark"] .focus-eyebrow,
        [data-theme="dark"] .pathway2-eyebrow, [data-theme="dark"] .bullet-eyebrow, [data-theme="dark"] .jf-path,
        [data-theme="dark"] .icon-tag-icon { color: #c9a3d9 !important; }
        [data-theme="dark"] .icon-tag-label { color: #ffffff !important; }
        [data-theme="dark"] .impact-glass-card { background: rgba(25, 16, 38, 0.7) !important; border-color: rgba(155, 109, 190, 0.15) !important; }
        [data-theme="dark"] .impact-card-title { color: #d9b8e8 !important; }
        [data-theme="dark"] .impact-card-desc { color: #cbd5e1 !important; }
        [data-theme="dark"] .impact-tag-icon { color: #c9a3d9 !important; }
        [data-theme="dark"] .impact-tag-name { color: #ffffff !important; }
        [data-theme="dark"] .impact-tag-desc { color: #cbd5e1 !important; }
[data-theme="dark"] .impact-path { color: #c9a3d9 !important; }
        [data-theme="dark"] .jp-intro-text { color: #d9a8cd !important; }
        [data-theme="dark"] .jp-banner-sub { color: rgba(255,255,255,0.9) !important; }
        [data-theme="dark"] .welcome-section, [data-theme="dark"] .jf-strip, [data-theme="dark"] .focus-section,
        [data-theme="dark"] .bullet-section { background: linear-gradient(180deg, #160d22 0%, #0d0614 100%) !important; }
        [data-theme="dark"] .welcome-image-frame { border-color: rgba(155, 109, 190, 0.25) !important; }
        [data-theme="dark"] .story-section, [data-theme="dark"] .values-section, [data-theme="dark"] .pathway2-section,
        [data-theme="dark"] .pathways-section { background: #0d0614 !important; }
        [data-theme="dark"] .story-subtitle { color: #d9b8e8 !important; }
        [data-theme="dark"] .story-p-strong { color: #d9b8e8 !important; }
        [data-theme="dark"] .story-inline-list li { color: #d9a8cd !important; }
        [data-theme="dark"] .vm-section { background: linear-gradient(135deg, #0d0614 0%, #2d1740 100%) !important; }
        [data-theme="dark"] .pathway2-card-dark { background: #0d0614 !important; }
        [data-theme="dark"] .closing-cta-bg { background: linear-gradient(135deg, #0d0614 0%, #2d1740 100%) !important; }

        /* ── Dark mode: Membership page ── */
        [data-theme="dark"] .mb-plans { background: linear-gradient(135deg, #1c1130 0%, #0d0614 100%) !important; }
        [data-theme="dark"] .mb-tab { background: rgba(31,19,48,0.75) !important; border-color: rgba(155,109,190,0.18) !important; color: #e8ddf5 !important; }
        [data-theme="dark"] .mb-tab:hover { background: #251838 !important; border-color: rgba(155,109,190,0.4) !important; box-shadow: 0 8px 24px rgba(0,0,0,0.4) !important; }
        [data-theme="dark"] .mb-tab.active { background: linear-gradient(135deg, #7a3a8c 0%, #4B1E56 100%) !important; border-color: transparent !important; color: #ffffff !important; box-shadow: 0 16px 34px rgba(0,0,0,0.5) !important; }
        [data-theme="dark"] .mb-tab-avatar { background: rgba(217,168,205,0.12) !important; color: #e8b8f0 !important; }
        [data-theme="dark"] .mb-tab.active .mb-tab-avatar { background: rgba(255,255,255,0.18) !important; color: #ffffff !important; }
        [data-theme="dark"] .mb-tab-sub, [data-theme="dark"] .mb-tab-price small, [data-theme="dark"] .mb-list-note { color: #c9a3d9 !important; }
        [data-theme="dark"] .mb-tab-price strong { color: #f3ecff !important; }
        [data-theme="dark"] .mb-tab.active .mb-tab-sub, [data-theme="dark"] .mb-tab.active .mb-tab-price small { color: rgba(255,255,255,0.85) !important; }
        [data-theme="dark"] .mb-panel { background: #1f1330 !important; border-color: rgba(155,109,190,0.2) !important; box-shadow: 0 20px 60px rgba(0,0,0,0.55) !important; }
        [data-theme="dark"] .mb-panel-title { color: #f3ecff !important; }
        [data-theme="dark"] .mb-panel-quote { color: #e8b8f0 !important; }
        [data-theme="dark"] .mb-pill { color: #e8b8f0 !important; background: rgba(217,168,205,0.08) !important; border-color: rgba(217,168,205,0.22) !important; }
        [data-theme="dark"] .mb-card-label, [data-theme="dark"] .mb-outcome-label { color: #c9a3d9 !important; }
        [data-theme="dark"] .mb-chips li { color: #e8b8f0 !important; background: rgba(217,168,205,0.08) !important; border-color: rgba(217,168,205,0.2) !important; }
        [data-theme="dark"] .mb-panel-bottom { border-top-color: rgba(155,109,190,0.25) !important; }
        [data-theme="dark"] .mb-list-item { color: #e8ddf5 !important; }
        [data-theme="dark"] .mb-list-item-lead { color: #ffffff !important; }
        [data-theme="dark"] .mb-outcome { background: rgba(215,178,100,0.10) !important; }
        [data-theme="dark"] .mb-outcome-text { color: #f3ecff !important; }

        [data-theme="dark"] .mb-compare { background: linear-gradient(180deg, #160d22 0%, #0d0614 100%) !important; }
        [data-theme="dark"] .mb-table-wrap { background: #1f1330 !important; border-color: rgba(155,109,190,0.2) !important; box-shadow: 0 8px 48px rgba(0,0,0,0.5) !important; }
        [data-theme="dark"] .mb-table thead th { background: linear-gradient(135deg, #3a1a48 0%, #2d1740 100%) !important; color: #ffffff !important; }
        [data-theme="dark"] .mb-table tbody th { background: #1f1330 !important; color: #f3ecff !important; }
        [data-theme="dark"] .mb-table tbody td { color: #e8ddf5 !important; }
        [data-theme="dark"] .mb-table tbody tr:nth-child(even) th, [data-theme="dark"] .mb-table tbody tr:nth-child(even) td { background: #251838 !important; }
        [data-theme="dark"] .mb-table tbody th, [data-theme="dark"] .mb-table tbody td { border-bottom-color: rgba(155,109,190,0.16) !important; }
        [data-theme="dark"] .mb-row-strong td { color: #e8b8f0 !important; }
        [data-theme="dark"] .mb-yes { background: rgba(232,184,240,0.14) !important; color: #e8b8f0 !important; }
        [data-theme="dark"] .mb-no { color: rgba(217,168,205,0.45) !important; }
        [data-theme="dark"] .mb-table-hint { color: #c9a3d9 !important; }

        /* ── Dark mode: Membership Referral & Community Impact (new) ── */
        [data-theme="dark"] .mb-impact { background: #0d0614 !important; }
        [data-theme="dark"] .mb-impact-text { color: #d9a8cd !important; }
        [data-theme="dark"] .mb-impact-lead { color: #e8b8f0 !important; }

        /* ═══════════════════════════════════════
           FIX: force all headings white/light in dark mode
           ═══════════════════════════════════════ */
        [data-theme="dark"] h1,
        [data-theme="dark"] h2,
        [data-theme="dark"] h3,
        [data-theme="dark"] h4 { color: #f3ecff !important; }

        [data-theme="dark"] .story-p,
        [data-theme="dark"] .jn-stage-heading,
        [data-theme="dark"] .jp-form-sub { color: #d9a8cd !important; }
        [data-theme="dark"] .jn-stage-num { background: linear-gradient(135deg, rgba(217,168,205,0.14) 0%, rgba(239,191,104,0.16) 100%) !important; color: #f3ecff !important; }
        [data-theme="dark"] .jn-stage-outcomes { border-top-color: rgba(155, 109, 190, 0.2) !important; }
        [data-theme="dark"] .jn-stage-outcomes li { color: #e8b8f0 !important; background: rgba(217, 168, 205, 0.08) !important; border-color: rgba(217, 168, 205, 0.2) !important; }
        [data-theme="dark"] .jn-stage-outcomes-label { color: #c9a3d9 !important; }

        /* ═══════════════════════════════════════
           Ecosystem lists → pill styling
           ═══════════════════════════════════════ */
        .pathway2-list { flex-direction: row !important; flex-wrap: wrap; gap: 10px !important; }
        .pathway2-list li {
          list-style: none;
          background: rgba(75, 30, 86, 0.07);
          border: 1px solid rgba(75, 30, 86, 0.14);
          border-radius: 100px;
          padding: 7px 16px;
          font-size: 0.78rem !important;
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .pathway2-list li:hover { transform: translateY(-2px); border-color: rgba(75, 30, 86, 0.3); }
        .pathway2-list li::before { content: none !important; }
        .pathway2-card-dark .pathway2-list li {
          background: rgba(255,255,255,0.08);
          border-color: rgba(239,191,104,0.3);
        }
        .pathway2-card-dark .pathway2-list li:hover { border-color: rgba(239,191,104,0.55); }
        [data-theme="dark"] .pathway2-list li {
          background: rgba(217, 168, 205, 0.08) !important;
          border-color: rgba(217, 168, 205, 0.2) !important;
        }

        /* ═══════════════════════════════════════
           Uniform hover lift for the remaining cards
           ═══════════════════════════════════════ */
        .values-card, .pathway2-card, .ev-card, .st-card {
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
        }
        .values-card:hover, .pathway2-card:hover, .ev-card:hover, .st-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 16px 48px rgba(75,30,86,0.16);
          border-color: rgba(124, 92, 191, 0.3);
        }
        [data-theme="dark"] .values-card:hover, [data-theme="dark"] .pathway2-card:hover,
        [data-theme="dark"] .ev-card:hover, [data-theme="dark"] .st-card:hover {
          box-shadow: 0 16px 48px rgba(0,0,0,0.55) !important;
          border-color: rgba(155, 109, 190, 0.35) !important;
        }

/* ═══════════════════════════════════════
   Events page: image-led cards + Grid/List view
   (palette per brief: #F7F4FA / #FFFFFF / #451D53 / #D4AD60 / #E8DFF0 / #51465C)
   ═══════════════════════════════════════ */
.msev-wrap { max-width: 1100px; margin: 0 auto; }
a.msev-btn { text-decoration: none; }
.msev-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
.msev-count { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 600; color: #51465C; }
.msev-toggle { display: inline-flex; padding: 4px; gap: 4px; background: #fff; border: 1.5px solid #E8DFF0; border-radius: 100px; }
.msev-toggle-btn {
  display: inline-flex; align-items: center; gap: 8px;
  font-family: 'Montserrat', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 0.04em;
  padding: 8px 16px; border: none; border-radius: 100px; background: transparent; color: #51465C; cursor: pointer;
}
.msev-toggle-btn:hover { opacity: 1; transform: none; filter: none; color: #451D53; }
.msev-toggle-btn.active { background: #D4AD60; color: #451D53; box-shadow: 0 3px 10px rgba(212,173,96,0.4); }
.msev-toggle-btn:focus-visible, .msev-btn:focus-visible, .msev-explore:focus-visible, .msev-title a:focus-visible { outline: 3px solid rgba(212,173,96,0.9); outline-offset: 2px; }

/* Grid view: 2 per row on desktop, 1 on tablet/mobile. Equal heights. */
.msev-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: stretch; }

.msev-card {
  display: flex; flex-direction: column; min-width: 0; overflow: hidden;
  background: #FFFFFF; border: 1px solid #E8DFF0; border-radius: 16px;
  box-shadow: 0 4px 14px rgba(69,29,83,0.06);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.msev-card:hover { transform: translateY(-4px); box-shadow: 0 14px 32px rgba(69,29,83,0.14); }

.msev-img-wrap { position: relative; display: block; aspect-ratio: 16/9; overflow: hidden; background: #E8DFF0; }
.msev-img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 0.45s ease; }
.msev-card:hover .msev-img { transform: scale(1.05); }
.msev-img-fallback { position: absolute; inset: 0; display: block; background: linear-gradient(135deg,#6b2f7a 0%,#451D53 60%,#2d1740 100%); }

.msev-body { display: flex; flex-direction: column; flex: 1; min-width: 0; padding: 22px 24px 24px; text-align: left; }
.msev-date { font-family: 'Montserrat', sans-serif; font-size: 1.15rem; font-weight: 700; letter-spacing: 0.02em; color: #451D53; text-transform: uppercase; margin-bottom: 8px; }
.msev-cat { font-family: 'Montserrat', sans-serif; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.08em; color: #51465C; text-transform: uppercase; margin-bottom: 6px; }
.msev-brand { font-family: 'Montserrat', sans-serif; font-size: 0.8rem; font-weight: 500; color: #51465C; margin-bottom: 16px; }
.msev-title { font-family: 'Astrid Regular', serif; font-size: 22px; font-weight: 400; line-height: 1.25; margin-bottom: 10px; }
.msev-title a { color: #451D53; text-decoration: none; }
.msev-title a:hover { text-decoration: underline; text-underline-offset: 4px; text-decoration-color: #D4AD60; }
.msev-desc { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 300; color: #51465C; line-height: 1.65; margin-bottom: 20px; flex-grow: 1; }

.msev-actions { display: flex; flex-direction: column; gap: 14px; }
.msev-btn {
  display: block; width: 100%; text-align: center;
  font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.1em; line-height: 1.3;
  padding: 14px 12px; border-radius: 8px; border: 2px solid #D4AD60; background: #D4AD60; color: #451D53; cursor: pointer;
}
.msev-btn:hover { opacity: 1; filter: brightness(1.05); box-shadow: 0 8px 20px rgba(212,173,96,0.45); transform: translateY(-1px); }
.msev-explore { align-self: flex-start; font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 500; color: #51465C; text-decoration: none; }
.msev-explore:hover { color: #451D53; text-decoration: underline; text-underline-offset: 4px; text-decoration-color: #D4AD60; }

/* List view: one wide row per event (image left, details right) */
.msev-grid.is-list { grid-template-columns: 1fr; gap: 20px; }
.is-list .msev-card { flex-direction: row; }
.is-list .msev-img-wrap { flex: 0 0 36%; aspect-ratio: auto; min-height: 240px; }
.is-list .msev-body { justify-content: center; padding: 26px 30px; }
.is-list .msev-desc { flex-grow: 0; }
.is-list .msev-actions { flex-direction: row; flex-wrap: wrap; align-items: center; gap: 14px 22px; }
.is-list .msev-btn { width: auto; padding: 14px 28px; }
.is-list .msev-explore { align-self: center; }

@media (max-width: 900px) {
  .msev-grid:not(.is-list) { grid-template-columns: 1fr; max-width: 640px; margin: 0 auto; }
}
@media (max-width: 768px) {
  .is-list .msev-card { flex-direction: column; }
  .is-list .msev-img-wrap { flex: none; width: 100%; min-height: 0; aspect-ratio: 21/9; }
  .is-list .msev-body { padding: 20px 22px 22px; }
  .is-list .msev-desc { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 16px; }
}
@media (max-width: 480px) {
  .msev-grid { gap: 18px; }
  .msev-body, .is-list .msev-body { padding: 18px 18px 20px; }
  .msev-toggle-btn { padding: 8px 13px; }
  .is-list .msev-btn { width: 100%; }
  .is-list .msev-actions { flex-direction: column; align-items: stretch; gap: 14px; }
  .is-list .msev-explore { align-self: flex-start; }
}
@media (prefers-reduced-motion: reduce) {
  .msev-card, .msev-img, .msev-btn { transition: none !important; }
  .msev-card:hover, .msev-card:hover .msev-img, .msev-btn:hover { transform: none !important; }
}

/* Dark mode */
[data-theme="dark"] .msev-count, [data-theme="dark"] .msev-desc { color: #cbd5e1 !important; }
[data-theme="dark"] .msev-toggle { background: #160d22 !important; border-color: rgba(155,109,190,0.3) !important; }
[data-theme="dark"] .msev-toggle-btn { color: #d9a8cd !important; }
[data-theme="dark"] .msev-toggle-btn.active { background: #D4AD60 !important; color: #451D53 !important; }
[data-theme="dark"] .msev-card { background: rgba(22,13,34,0.92) !important; border-color: rgba(155,109,190,0.25) !important; box-shadow: 0 10px 30px rgba(0,0,0,0.35) !important; }
[data-theme="dark"] .msev-date, [data-theme="dark"] .msev-title a { color: #ffffff !important; }
[data-theme="dark"] .msev-cat, [data-theme="dark"] .msev-brand, [data-theme="dark"] .msev-explore { color: #d9a8cd !important; }

        /* Respect reduced-motion preferences */

        .ev-filter:hover { border-color: rgba(124, 92, 191, 0.45) !important; }
[data-theme="dark"] .ev-filter { background: #160d22 !important; border-color: rgba(155,109,190,0.3) !important; color: #d9a8cd !important; }
[data-theme="dark"] .ev-filter.active { background: #D7B264 !important; border-color: #D7B264 !important; color: #fff !important; }
[data-theme="dark"] .ev-pill { color: #e8d5f0 !important; background: rgba(75,30,86,0.25) !important; border-color: rgba(155,109,190,0.35) !important; }
[data-theme="dark"] .ev-brand { color: #c9a3d9 !important; }
        @media (prefers-reduced-motion: reduce){
          .mb-tab, .mb-btn{ transition:none !important; }
          .mb-panel{ animation:none !important; }
        }
      `}</style>

      <Navbar current={page} nav={nav} />

      {page === "home" && (
        <>
          <HomePage nav={nav} />
          <ImpactStatementSection />
          <CommunitySection nav={nav} />
          <PathwaysSection />

<UpcomingEventsCarousel
  context="ms"
  viewAllHref="/ms-ellevation?page=events"
  heading="Upcoming Events & Experiences"
  subtext="Come together, make meaningful connections and discover experiences that support your personal and professional journey."
/>

                <ClosingCtaSection
  nav={nav}
  title="Your Next Chapter"
  body="Join a community where women are supported to discover their voice, build confidence, strengthen leadership, and create meaningful impact."
            buttons={[
              { label: "JOIN OUR COMMUNITY", page: "membership", variant: "outline" },
              { label: "EXPLORE OUR PROGRAMS", page: "programs", variant: "outline" },
            ]}
          />
        </>
      )}
      {page === "about"      && <AboutPage      nav={nav} />}
      {page === "journey"    && <JourneyPage    nav={nav} />}
      {page === "programs"   && <ProgramsPage   nav={nav} />}
      {page === "membership" && <MembershipPage nav={nav} />}
{page === "events"     && <EventsPage />}
      {page === "stories"    && <StoriesPage />}
      {page === "join"       && <JoinPage nav={nav} />}
      {page === "register"   && <RegisterPage />}
    </div>
  );
}