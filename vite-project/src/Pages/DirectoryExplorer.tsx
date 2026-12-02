import { useState, useMemo, useRef } from "react";
import { submitRegistration } from "../Emailjs/submitRegistration";
import CategoryPromoCard from "./CategoryPromoCard";
import founderPhoto from "../assets/profileimage.jpeg";
import digibridgeLogo from "../assets/DBG-Logo.png";

/* ─────────────────────────────────────────────────────────────
   DATA
   ───────────────────────────────────────────────────────────── */
export const DIRECTORY_CATEGORY_LIST = [
  "Business & Strategy",
  "Marketing & Branding",
  "Education & Tutoring",
  "Children’s Programs & Youth Development",
  "Men’s, Family & Community Programs & Services",
  "Health & Wellbeing",
  "Events & Entertainment",
  "Leadership & Professional Development",
  "Speakers & Facilitators",
  "Creative Services",
  "Technology & Digital Services",
  "Finance & Administration",
  "Trades & Home Services",
  "Community Organisations & Non-Profits",
] as const;

type DirectoryListing = {
  id: string;
  name: string;
  owner: string;
  role: string;
  categories: string[];       // ek listing multiple categories me dikh sakti hai
  badge: string;              // card pe jo category pill dikhegi
  location: string;
  desc: string;
  tags: string[];
  availability?: string;
  photo: string;
  logo?: string;
  website?: string;
  recommended?: boolean;
};

// 👉 Nayi listing add karni ho to yaha ek aur object jod do
const DIRECTORY_LISTINGS: DirectoryListing[] = [
  {
    id: "digibridge",
    name: "DigiBridge",
    owner: "Atul Walhekar",
    role: "Founder",
    categories: ["Marketing & Branding", "Technology & Digital Services"],
    badge: "Technology & Digital Services",
    location: "Australia-Wide (Online)",
    desc: "Helping businesses grow faster with skilled virtual assistants, admin support, IT support, digital marketing and 24x7 call services on flexible contracts.",
    tags: ["Virtual Assistants", "IT Support", "Digital Marketing"],
    availability: "Available for Projects",
    photo: founderPhoto,
    logo: digibridgeLogo,
    website: "https://digibridgeglobal.com.au/",
    recommended: true,
  },
];

type NavFn = (p: any, param?: string) => void;

/* ─────────────────────────────────────────────────────────────
   LISTING CARD
   ───────────────────────────────────────────────────────────── */
function ListingCard({ l, onEnquire }: { l: DirectoryListing; onEnquire: (l: DirectoryListing) => void }) {
  const [logoFailed, setLogoFailed] = useState(false);
  return (

    <article className="dx-card">
  {l.recommended && (
        <div className="dx-reco" role="note" aria-label="Recommended by Ellevation Collective">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8L12 2z" />
          </svg>
          <span>Recommended</span>
        </div>
      )}

      <div className="dx-card-photo">
        <img src={l.photo} alt={`${l.owner}, ${l.role} at ${l.name}`} loading="lazy" />
        <span className="dx-photo-badge">✓ Ellevation Member</span>
      </div>

      <div className="dx-card-main">
        <div className="dx-card-head">
          <div className="dx-logo">
            {l.logo && !logoFailed ? (
              <img src={l.logo} alt={`${l.name} logo`} onError={() => setLogoFailed(true)} />
            ) : (
              <span>{l.name.slice(0, 2).toUpperCase()}</span>
            )}
          </div>
          <div className="dx-card-id">
            <h4 className="dx-card-name">{l.name}</h4>
            <p className="dx-card-owner"><strong>{l.owner}</strong> <span className="dx-dot">•</span> {l.role}</p>
          </div>
        </div>

        <div className="dx-meta-row">
          <span className="dx-pill">{l.badge}</span>
          <span className="dx-loc">📍 {l.location}</span>
        </div>

        <p className="dx-desc">{l.desc}</p>

        <div className="dx-tags">
          {l.tags.map(t => <span key={t} className="dx-tag">{t}</span>)}
          {l.availability && <span className="dx-tag dx-tag-avail">{l.availability}</span>}
        </div>

        <div className="dx-card-actions">
          <button type="button" className="dx-enquire" onClick={() => onEnquire(l)}>
            Send an Enquiry <span aria-hidden="true">→</span>
          </button>
          {l.website && (
            <a className="dx-visit" href={l.website} target="_blank" rel="noreferrer">Visit Website ↗</a>
          )}
        </div>
      </div>
    </article>
    
  );
}

/* ─────────────────────────────────────────────────────────────
   ENQUIRY MODAL (EmailJS via submitRegistration)
   ───────────────────────────────────────────────────────────── */
function EnquiryModal({ listing, onClose }: { listing: DirectoryListing; onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await submitRegistration({
        brand: "hub",
        formTitle: "Directory Enquiry",
        itemLabel: "Listing",
        itemName: listing.name,
        formSource: "Ellevation Hub — Directory Enquiry",
        fields: { "Full Name": name, "Email": email, "Phone": phone, "Message": message },
      });
      setDone(true);
    } catch (err) {
      console.error("Directory enquiry error:", err);
      alert("Your enquiry could not be sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="dx-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dx-modal" role="dialog" aria-modal="true" aria-label={`Enquire with ${listing.name}`}>
        <button className="dx-modal-x" aria-label="Close" onClick={onClose}>✕</button>
        {done ? (
          <div style={{ textAlign: "center", padding: "16px 4px" }}>
            <div className="dx-modal-done">✓</div>
            <h3 className="dx-modal-title">Enquiry Sent</h3>
            <p className="dx-modal-sub">Thanks! {listing.name} will get back to you shortly.</p>
          </div>
        ) : (
          <>
            <h3 className="dx-modal-title">Enquire with {listing.name}</h3>
            <p className="dx-modal-sub">Share a few details and we’ll pass your enquiry on.</p>
            <form onSubmit={submit} className="dx-form">
              <input className="dx-input" required placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} />
              <input className="dx-input" required type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} />
              <input className="dx-input" type="tel" placeholder="Phone Number (optional)" value={phone} onChange={e => setPhone(e.target.value)} />
              <textarea className="dx-input" required rows={4} placeholder="How can they help you?" value={message} onChange={e => setMessage(e.target.value)} />
              <button type="submit" disabled={sending} className="dx-enquire dx-enquire-full">
                {sending ? "SENDING..." : "SEND ENQUIRY"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN SECTION  (route: directory-all → "View All Listings")
   Har category ke niche wahi promo card dikhta hai.
   ───────────────────────────────────────────────────────────── */
export default function DirectoryExplorer({ nav }: { nav: NavFn }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [enquiring, setEnquiring] = useState<DirectoryListing | null>(null);
  const searchRef = useRef<HTMLElement>(null);

  const q = query.trim().toLowerCase();

  // Kaunsi categories dikhani hain + unme kaunse listings
  const sections = useMemo(() => {
    const cats: string[] = category === "all" ? [...DIRECTORY_CATEGORY_LIST] : [category];
    return cats
      .map(cat => {
        const inCat = DIRECTORY_LISTINGS.filter(l => l.categories.includes(cat));
        const catMatches = !q || cat.toLowerCase().includes(q);
        const items = catMatches
          ? inCat
          : inCat.filter(l =>
              [l.name, l.owner, l.desc, l.location, ...l.tags].join(" ").toLowerCase().includes(q)
            );
        const visible = category !== "all" || catMatches || items.length > 0;
        return { cat, items, visible };
      })
      .filter(s => s.visible);
  }, [category, q]);

  const clear = () => { setQuery(""); setCategory("all"); };

  return (
    <>
      <style>{DIRECTORY_CSS}</style>

      {/* ── HERO BANNER ── */}
      <section className="dx-hero" aria-labelledby="dx-hero-title">
        <div className="dx-hero-inner">
          <p className="dx-hero-eye">THE ELLEVATION COLLECTIVE</p>
          <h1 id="dx-hero-title">Discover the People Behind the Impact</h1>
          <p>Discover businesses, professionals, services and community organisations making a difference.</p>
          <p>Find the people, expertise and opportunities you’re looking for, all in one connected community.</p>
          <div className="dx-hero-actions">
            <button
              type="button"
              className="dx-hbtn dx-hbtn-gold"
              onClick={() => searchRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              Explore the Directory
            </button>
            <button type="button" className="dx-hbtn dx-hbtn-outline" onClick={() => nav("join-directory")}>
              Join the Directory
            </button>
          </div>
        </div>
      </section>

      {/* ── SEARCH + LISTINGS ── */}
      <section className="dx-section" ref={searchRef}>
        <div className="dx-wrap">
          <h2 className="dx-title">Find What You’re Looking For</h2>

          {/* Search + Category dropdown + Clear */}
          <div className="dx-controls">
            <div className="dx-search-wrap">
              <svg className="dx-search-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2" />
                <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              <input
                className="dx-search"
                type="search"
                placeholder="Search categories or services…"
                value={query}
                onChange={e => setQuery(e.target.value)}
                aria-label="Search the directory"
              />
            </div>
            <select
              className="dx-select"
              value={category}
              onChange={e => setCategory(e.target.value)}
              aria-label="Choose a category"
            >
              <option value="all">All Categories</option>
              {DIRECTORY_CATEGORY_LIST.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button type="button" className="dx-clear" onClick={clear}>Clear</button>
          </div>

          {sections.length === 0 && (
            <div className="dx-empty-cat">
              <h3 className="dx-empty-title">No matches found</h3>
              <p className="dx-empty-msg">Try a different search, or browse all categories.</p>
              <button type="button" className="dx-join" onClick={clear}>VIEW ALL CATEGORIES</button>
            </div>
          )}

          {sections.map(({ cat, items }) => (
            <div key={cat} className="dx-cat-block">
              <div className="dx-cat-head">
                <h3 className="dx-cat-title">{cat}</h3>
                <span className={`dx-cat-count${items.length === 0 ? " is-empty" : ""}`}>
                  {items.length === 0 ? "No listings yet" : `${items.length} listing${items.length > 1 ? "s" : ""}`}
                </span>
              </div>

              {/* Listings (agar hain) */}
              {items.length > 0 && (
                <div className="dx-list">
                  {items.map(l => <ListingCard key={l.id} l={l} onEnquire={setEnquiring} />)}
                </div>
              )}

              {/* Same promo card for EVERY category (listings ho ya na ho) */}
              <div style={{ marginTop: items.length > 0 ? 24 : 0 }}>
                <CategoryPromoCard
                  category={cat}
                  showCategory={false}
                  onClaim={c => nav("join-directory", c)}
                />
              </div>
            </div>
          ))}

          <div style={{ textAlign: "center", marginTop: 8 }}>
            <button type="button" className="dx-join" onClick={() => nav("directory-all")}>
              VIEW ALL LISTINGS →
            </button>
          </div>
        </div>

        {enquiring && <EnquiryModal listing={enquiring} onClose={() => setEnquiring(null)} />}          
        

        {enquiring && <EnquiryModal listing={enquiring} onClose={() => setEnquiring(null)} />}
      </section>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   STYLES
   ───────────────────────────────────────────────────────────── */
const DIRECTORY_CSS = `
/* Hero banner */
.dx-hero{ background:linear-gradient(135deg,#6b2f7a 0%,#4B1E56 55%,#35143d 100%); color:#fff; text-align:center; padding:56px 24px 48px; font-family:'Montserrat',sans-serif; }
.dx-hero-inner{ max-width:1100px; margin:0 auto; }
.dx-hero-eye{ font-size:14px; font-weight:700; letter-spacing:.2em; color:#D7B264; margin-bottom:12px; }
.dx-hero h1{ font-family:'Astrid Regular',serif; font-weight:700; color:#fff; font-size:clamp(34px,5vw,54px); line-height:1.1; margin-bottom:14px; }
.dx-hero p{ max-width:640px; margin:0 auto 10px; font-size:18px; line-height:1.7; color:rgba(255,255,255,.9); }
.dx-hero p.dx-hero-eye{ color:#D7B264; max-width:none; font-size:14px; line-height:1.4; margin:0 auto 12px; }
.dx-hero-actions{ display:flex; gap:14px; justify-content:center; flex-wrap:wrap; margin-top:24px; }
.dx-hbtn{ font-family:'Montserrat',sans-serif; font-size:15px; font-weight:700; letter-spacing:.04em; padding:14px 28px; border-radius:100px; cursor:pointer; transition:transform .2s ease, box-shadow .2s ease, background .2s ease; }
.dx-hbtn:hover{ transform:translateY(-2px); }
.dx-hbtn-gold{ background:#D7B264; color:#2a163a; border:2px solid #D7B264; }
.dx-hbtn-gold:hover{ box-shadow:0 10px 24px rgba(215,178,100,.45); }
.dx-hbtn-outline{ background:transparent; color:#fff; border:2px solid rgba(255,255,255,.7); }
.dx-hbtn-outline:hover{ background:rgba(255,255,255,.1); }

/* Section */
.dx-section{ padding:64px 24px 100px; background:linear-gradient(180deg,#f6f3fa 0%,#fdf9fc 100%); font-family:'Montserrat',sans-serif; scroll-margin-top:calc(var(--nav-height,96px) + 8px); }
.dx-wrap{ max-width:1100px; margin:0 auto; text-align:center; }
.dx-title{ font-family:'Astrid Regular',serif; font-weight:700; font-size:clamp(30px,4.2vw,44px); color:#1a0a2e; line-height:1.15; margin-bottom:28px; }

/* Controls */
.dx-controls{ display:flex; gap:12px; justify-content:center; align-items:center; flex-wrap:wrap; margin-bottom:48px; padding:14px; background:rgba(255,255,255,.75); backdrop-filter:blur(10px); border:1px solid rgba(124,92,191,.16); border-radius:24px; box-shadow:0 10px 36px rgba(75,30,86,.08); }
.dx-search-wrap{ position:relative; flex:1 1 300px; }
.dx-search-ico{ position:absolute; left:18px; top:50%; transform:translateY(-50%); color:#8a5a97; pointer-events:none; }
.dx-search, .dx-select{
  width:100%; height:52px; padding:0 20px; border-radius:14px; border:1.5px solid #ded4ee; background:#fdf9fc;
  font-family:'Montserrat',sans-serif; font-size:16px; color:#1a0a2e; outline:none; transition:border-color .2s ease, box-shadow .2s ease;
}
.dx-search{ padding-left:46px; }
.dx-select{
  flex:1 1 260px; width:auto; cursor:pointer; appearance:none; -webkit-appearance:none; padding-right:46px;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23662369' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat:no-repeat; background-position:right 18px center;
}
.dx-search:focus, .dx-select:focus{ border-color:#662369; box-shadow:0 0 0 3px rgba(75,30,86,.12); background-color:#fff; }
.dx-clear{
  height:52px; padding:0 28px; border-radius:100px; border:2px solid #8a5a97; background:transparent; color:#8a5a97;
  font-family:'Montserrat',sans-serif; font-size:15px; font-weight:700; cursor:pointer; transition:all .2s ease;
}
.dx-clear:hover{ background:#8a5a97; color:#fff; }

/* Category block */
.dx-cat-block{ margin-bottom:56px; text-align:left; }
.dx-cat-head{ display:flex; align-items:center; gap:14px; flex-wrap:wrap; padding-bottom:14px; margin-bottom:22px; border-bottom:2px solid rgba(215,178,100,.55); }
.dx-cat-title{ flex:1; min-width:200px; font-family:'Astrid Regular',serif; font-size:clamp(22px,3vw,30px); color:#4B1E56; }
.dx-cat-count{ font-size:14px; font-weight:700; color:#7a5a12; background:rgba(215,178,100,.2); border:1px solid rgba(215,178,100,.5); padding:6px 14px; border-radius:100px; }
.dx-cat-count.is-empty{ color:#8a5a97; background:rgba(138,90,151,.08); border-color:rgba(138,90,151,.25); }
.dx-list{ display:flex; flex-direction:column; gap:24px; }

/* Listing card */
.dx-card{
  position:relative; display:grid; grid-template-columns:280px minmax(0,1fr); gap:26px; padding:18px;
  background:#fff; border:1px solid rgba(124,92,191,.16); border-radius:26px;
  box-shadow:0 14px 44px rgba(75,30,86,.10); transition:transform .3s ease, box-shadow .3s ease;
}
.dx-card::before{ content:""; position:absolute; left:26px; right:26px; top:0; height:3px; border-radius:0 0 4px 4px; background:linear-gradient(90deg,#6b2f7a,#D7B264); }
.dx-card:hover{ transform:translateY(-4px); box-shadow:0 22px 56px rgba(75,30,86,.16); }
/* Recommended capsule (top-right of listing card) */
.dx-reco{
  position:absolute; top:16px; right:16px; z-index:3;
  display:inline-flex; align-items:center; gap:7px;
  padding:8px 16px 8px 12px; border-radius:100px;
  background:linear-gradient(135deg,#e6c677 0%,#D7B264 100%);
  color:#2a163a; font-family:'Montserrat',sans-serif;
  font-size:13px; font-weight:700; letter-spacing:.06em; text-transform:uppercase;
  border:1.5px solid rgba(255,255,255,.55);
  box-shadow:0 6px 18px rgba(75,30,86,.28);
}
.dx-reco svg{ flex-shrink:0; }

.dx-card-photo{ position:relative; border-radius:20px; overflow:hidden; background:#ede7f5; min-height:320px; }
.dx-card-photo img{ width:100%; height:100%; object-fit:cover; object-position:center top; display:block; transition:transform .5s ease; }
.dx-card:hover .dx-card-photo img{ transform:scale(1.04); }
.dx-photo-badge{ position:absolute; left:12px; bottom:12px; font-size:13px; font-weight:700; letter-spacing:.03em; color:#fff; background:rgba(75,30,86,.88); backdrop-filter:blur(6px); padding:7px 13px; border-radius:100px; }
.dx-card-main{ display:flex; flex-direction:column; gap:14px; min-width:0; padding:10px 8px 6px 0; text-align:left; }
.dx-card-head{ display:flex; gap:16px; align-items:center; }
.dx-logo{ flex-shrink:0; height:130px; width:auto; display:flex; align-items:center; }
.dx-logo img{ height:100%; width:auto; max-width:240px; object-fit:contain; display:block; }
.dx-logo span{ font-family:'Astrid Regular',serif; font-size:1.6rem; font-weight:700; color:#4B1E56; }
.dx-card-name{ font-family:'Astrid Regular',serif; font-size:clamp(26px,3vw,34px); color:#1a0a2e; line-height:1.1; }
.dx-card-owner{ font-size:17px; color:#662369; margin-top:6px; }
.dx-dot{ color:#D7B264; margin:0 2px; }
.dx-meta-row{ display:flex; flex-wrap:wrap; align-items:center; gap:10px 16px; }
.dx-pill{ display:inline-block; font-size:14px; font-weight:600; color:#4B1E56; background:rgba(75,30,86,.08); border:1px solid rgba(75,30,86,.12); border-radius:100px; padding:6px 14px; }
.dx-loc{ font-size:15px; font-weight:500; color:#554866; }
.dx-desc{ font-size:18px; line-height:1.65; color:#3d2e47; }
.dx-tags{ display:flex; flex-wrap:wrap; gap:8px; }
.dx-tag{ font-size:14px; font-weight:500; color:#4B1E56; background:rgba(75,30,86,.07); border:1px solid rgba(75,30,86,.12); border-radius:10px; padding:7px 13px; }
.dx-tag-avail{ background:rgba(215,178,100,.18); border-color:rgba(215,178,100,.5); color:#7a5a12; }
.dx-card-actions{ display:flex; align-items:center; flex-wrap:wrap; gap:14px 22px; margin-top:auto; padding-top:8px; }

.dx-enquire{
  display:inline-flex; align-items:center; justify-content:center; gap:10px;
  flex:1 1 240px; height:54px; padding:0 26px; border-radius:14px; border:none; cursor:pointer;
  background:linear-gradient(135deg,#6b2f7a 0%,#4B1E56 100%); color:#fff;
  font-family:'Montserrat',sans-serif; font-size:17px; font-weight:700; box-shadow:0 10px 24px rgba(75,30,86,.28);
  transition:transform .2s ease, box-shadow .2s ease, filter .2s ease;
}
.dx-enquire:hover{ filter:brightness(1.1); transform:translateY(-2px); box-shadow:0 14px 30px rgba(75,30,86,.36); }
.dx-enquire-full{ width:100%; flex:none; margin-top:4px; font-size:14px; letter-spacing:.1em; border-radius:100px; }
.dx-visit{ font-size:15px; font-weight:600; color:#662369; text-decoration:none; }
.dx-visit:hover{ text-decoration:underline; text-underline-offset:4px; text-decoration-color:#D7B264; }

/* "No matches" box (search ka koi result na ho) */
.dx-empty-cat{
  position:relative; text-align:center; padding:40px 28px 36px; border-radius:22px;
  background:linear-gradient(180deg,#ffffff 0%,#faf6fd 100%);
  border:1.5px dashed rgba(124,92,191,.38);
  box-shadow:0 8px 28px rgba(75,30,86,.06);
}
.dx-empty-cat::before{ content:""; display:block; width:44px; height:3px; margin:0 auto 20px; border-radius:3px; background:linear-gradient(90deg,#6b2f7a,#D7B264); }
.dx-empty-title{ font-family:'Astrid Regular',serif; font-size:24px; color:#1a0a2e; margin-bottom:8px; }
.dx-empty-msg{ font-size:18px; line-height:1.65; color:#554866; max-width:560px; margin:0 auto 24px; }
.dx-empty-msg strong{ color:#4B1E56; font-weight:700; }
.dx-join{
  font-family:'Montserrat',sans-serif; font-size:14px; font-weight:700; letter-spacing:.12em;
  padding:15px 32px; border-radius:100px; border:none; background:#D7B264; color:#fff; cursor:pointer;
  box-shadow:0 8px 22px rgba(215,178,100,.5); transition:transform .2s ease, box-shadow .2s ease, filter .2s ease;
}
.dx-join:hover{ filter:brightness(1.06); transform:translateY(-2px); box-shadow:0 12px 28px rgba(215,178,100,.6); }

/* Modal */
.dx-overlay{ position:fixed; inset:0; z-index:1000; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(26,10,46,.55); backdrop-filter:blur(4px); }
.dx-modal{ position:relative; width:100%; max-width:460px; max-height:90vh; overflow-y:auto; background:#fff; border-radius:22px; padding:34px 30px; text-align:left; box-shadow:0 24px 64px rgba(26,10,46,.35); border-top:4px solid #D7B264; }
.dx-modal-x{ position:absolute; top:14px; right:14px; width:32px; height:32px; border-radius:50%; border:none; background:#f6f3fa; color:#554866; cursor:pointer; }
.dx-modal-done{ width:64px; height:64px; margin:0 auto 14px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:30px; color:#fff; background:linear-gradient(135deg,#6b2f7a,#4B1E56); }
.dx-modal-title{ font-family:'Astrid Regular',serif; font-size:1.6rem; color:#1a0a2e; margin-bottom:8px; }
.dx-modal-sub{ font-size:16px; color:#554866; line-height:1.55; }
.dx-form{ display:flex; flex-direction:column; gap:14px; margin-top:20px; }
.dx-input{ width:100%; padding:14px 18px; border-radius:12px; border:1.5px solid #ded4ee; background:#fdf9fc; font-family:'Montserrat',sans-serif; font-size:16px; color:#1a0a2e; outline:none; resize:vertical; }
.dx-input:focus{ border-color:#662369; box-shadow:0 0 0 3px rgba(75,30,86,.12); }

/* Responsive */
@media (max-width:860px){
  .dx-card{ grid-template-columns:1fr; }
  .dx-card-photo{ min-height:0; aspect-ratio:4/3; }
  .dx-card-main{ padding:0 4px 4px; }
}
@media (max-width:560px){
  .dx-reco{ top:12px; right:12px; font-size:12px; padding:6px 12px 6px 10px; }
  .dx-hero{ padding:44px 18px 40px; }
  .dx-hbtn{ width:100%; }
  .dx-section{ padding:48px 18px 72px; }
  .dx-controls{ padding:12px; }
  .dx-search-wrap, .dx-select{ flex-basis:100%; }
  .dx-clear{ width:100%; }
  .dx-card-head{ flex-direction:column; align-items:flex-start; }
  .dx-enquire{ flex-basis:100%; }
}
@media (prefers-reduced-motion:reduce){
  .dx-card, .dx-card-photo img, .dx-join, .dx-enquire, .dx-hbtn{ transition:none !important; }
  .dx-card:hover, .dx-card:hover .dx-card-photo img{ transform:none !important; }
}

/* Dark mode */
[data-theme="dark"] .dx-hero{ background:linear-gradient(135deg,#2a163a 0%,#1f1330 60%,#160d22 100%); }
[data-theme="dark"] .dx-section{ background:#160d22; }
[data-theme="dark"] .dx-title, [data-theme="dark"] .dx-card-name, [data-theme="dark"] .dx-modal-title, [data-theme="dark"] .dx-empty-title{ color:#e8e0f8; }
[data-theme="dark"] .dx-cat-title{ color:#e8e0f8; }
[data-theme="dark"] .dx-controls{ background:rgba(31,19,48,.8); border-color:rgba(155,109,190,.25); box-shadow:0 10px 36px rgba(0,0,0,.4); }
[data-theme="dark"] .dx-search, [data-theme="dark"] .dx-select, [data-theme="dark"] .dx-input{ background:#0d0614; border-color:rgba(155,109,190,.3); color:#e8e0f8; }
[data-theme="dark"] .dx-search:focus, [data-theme="dark"] .dx-select:focus{ background:#0d0614; }
[data-theme="dark"] .dx-search::placeholder, [data-theme="dark"] .dx-input::placeholder{ color:#b8a3c9; }
[data-theme="dark"] .dx-search-ico{ color:#c9a3d9; }
[data-theme="dark"] .dx-clear{ color:#d9a8cd; border-color:#9b6dbe; }
[data-theme="dark"] .dx-clear:hover{ background:#9b6dbe; color:#fff; }
[data-theme="dark"] .dx-card, [data-theme="dark"] .dx-modal{ background:#1f1330; border-color:rgba(155,109,190,.25); }
[data-theme="dark"] .dx-empty-cat{ background:linear-gradient(180deg,#1f1330 0%,#190f29 100%); border-color:rgba(155,109,190,.4); }
[data-theme="dark"] .dx-empty-msg strong{ color:#e8e0f8; }
[data-theme="dark"] .dx-card-owner{ color:#e8b8f0; }
[data-theme="dark"] .dx-pill, [data-theme="dark"] .dx-tag{ color:#e8b8f0; background:rgba(217,168,205,.08); border-color:rgba(217,168,205,.2); }
[data-theme="dark"] .dx-tag-avail, [data-theme="dark"] .dx-cat-count{ color:#D7B264; background:rgba(215,178,100,.12); border-color:rgba(215,178,100,.4); }
[data-theme="dark"] .dx-cat-count.is-empty{ color:#c9a3d9; background:rgba(155,109,190,.12); border-color:rgba(155,109,190,.3); }
[data-theme="dark"] .dx-loc, [data-theme="dark"] .dx-desc, [data-theme="dark"] .dx-empty-msg, [data-theme="dark"] .dx-modal-sub{ color:#d9a8cd; }
[data-theme="dark"] .dx-visit{ color:#e8b8f0; }
[data-theme="dark"] .dx-logo{ background:#fff; }
[data-theme="dark"] .dx-modal-x{ background:#2a163a; color:#d9a8cd; }
`;