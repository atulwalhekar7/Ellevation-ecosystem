import PROMO_PHOTO from "../assets/DirectoryImg.jpeg";

/* ─────────────────────────────────────────────────────────────
   Reusable "Claim your free listing" card.
   Same design for EVERY category, on both directory pages.
   Edit the text here ONCE and it changes everywhere.
   ───────────────────────────────────────────────────────────── */
const PROMO = {
  eyebrow: "THE ELLEVATION COLLECTIVE",
  headline: ["Be Seen. Be Discovered.", "Be Connected."],
  subtitle: "FREE Premium Business Listing",
  text: "Showcase your business, reach new audiences and open doors to new opportunities.",
  offer: "Exclusive offer until 15 February 2027.",
  button: "CLAIM YOUR FREE LISTING",
  note: "Stay in the spotlight after the offer ends with one of our paid visibility packages.",
  footer: "One Community. Endless Pathways.",
  recommended: "Recommended", // top-right capsule ka text
};

type Props = {
  category: string;                    // category ka naam (chip me dikhega)
  onClaim: (category: string) => void; // click par join form (category preselected)
  showCategory?: boolean;              // true = card ke andar category chip dikhao
  recommended?: boolean;               // false = top-right capsule hide
};

export default function CategoryPromoCard({ category, onClaim, showCategory = true, recommended = true }: Props) {
  return (
    <article className="cpc" aria-label={`${category} – ${PROMO.subtitle}`}>
      <style>{CPC_CSS}</style>

      {/* Recommendation capsule — top right corner */}
      {recommended && (
        <div className="cpc-reco" role="note" aria-label={`${PROMO.recommended} by Ellevation Collective`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8L12 2z" />
          </svg>
          <span>{PROMO.recommended}</span>
        </div>
      )}

      <div className="cpc-main">
        <div className="cpc-left">
          <p className="cpc-eyebrow">{PROMO.eyebrow}</p>
          {showCategory && <span className="cpc-cat">{category}</span>}

          <h3 className="cpc-title">
            {PROMO.headline[0]}<br />{PROMO.headline[1]}
          </h3>
          <p className="cpc-sub">{PROMO.subtitle}</p>
          <p className="cpc-text">{PROMO.text}</p>
          <p className="cpc-offer">{PROMO.offer}</p>

          <button type="button" className="cpc-btn" onClick={() => onClaim(category)}>
            {PROMO.button}
          </button>
          <p className="cpc-note">{PROMO.note}</p>
        </div>

        <div className="cpc-photo">
          <img src={PROMO_PHOTO} alt="" loading="lazy" />
        </div>
      </div>

      <div className="cpc-footer">{PROMO.footer}</div>
    </article>
  );
}

const CPC_CSS = `
.cpc{ position:relative; display:flex; flex-direction:column; overflow:hidden; border-radius:22px; background:#35143d; box-shadow:0 14px 40px rgba(75,30,86,.22); font-family:'Montserrat',sans-serif; text-align:left; }
.cpc-main{ display:grid; grid-template-columns:minmax(0,1.55fr) minmax(0,1fr); }
.cpc-left{ background:#35143d; color:#fff; padding:34px 36px 30px; display:flex; flex-direction:column; align-items:flex-start; }
.cpc-eyebrow{ font-size:12px; font-weight:700; letter-spacing:.06em; color:#D7B264; margin-bottom:10px; }
.cpc-cat{ display:inline-block; font-size:12px; font-weight:700; letter-spacing:.04em; color:#35143d; background:#D7B264; padding:5px 14px; border-radius:100px; margin-bottom:14px; }
.cpc h3.cpc-title{ font-family:'Montserrat',sans-serif !important; font-weight:700; color:#ffffff !important; font-size:clamp(26px,3.2vw,38px); line-height:1.2; margin:0 0 18px; }
.cpc-sub{ font-size:clamp(20px,2.2vw,26px); font-weight:700; color:#D7B264; margin-bottom:12px; }
.cpc-text{ font-size:15px; line-height:1.6; color:rgba(255,255,255,.95); max-width:460px; margin-bottom:14px; }
.cpc-offer{ font-size:14px; font-weight:700; color:#D7B264; margin-bottom:20px; }
.cpc-btn{ width:100%; max-width:315px; padding:18px 20px; border:none; border-radius:2px; cursor:pointer; background:#D4AD60; color:#35143d; font-family:'Montserrat',sans-serif; font-size:14px; font-weight:700; letter-spacing:.04em; transition:filter .2s ease, transform .2s ease, box-shadow .2s ease; }
.cpc-btn:hover{ filter:brightness(1.06); transform:translateY(-2px); box-shadow:0 10px 24px rgba(212,173,96,.4); }
.cpc-btn:focus-visible{ outline:3px solid #fff; outline-offset:3px; }
.cpc-note{ font-size:12px; line-height:1.5; color:rgba(255,255,255,.9); margin-top:16px; max-width:460px; }
.cpc-photo{ position:relative; min-height:260px; background:#4a2358; }
.cpc-photo img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center; display:block; }
.cpc-footer{ background:#4B2159; color:#D7B264; text-align:center; font-size:15px; font-weight:600; letter-spacing:.02em; padding:13px 16px; }

/* Recommendation capsule (top-right) */
.cpc-reco{
  position:absolute; top:16px; right:16px; z-index:3;
  display:inline-flex; align-items:center; gap:7px;
  padding:8px 16px 8px 12px; border-radius:100px;
  background:linear-gradient(135deg,#e6c677 0%,#D7B264 100%);
  color:#2a163a; font-family:'Montserrat',sans-serif;
  font-size:13px; font-weight:700; letter-spacing:.06em; text-transform:uppercase;
  border:1.5px solid rgba(255,255,255,.55);
  box-shadow:0 6px 18px rgba(0,0,0,.35);
  backdrop-filter:blur(4px);
}
.cpc-reco svg{ flex-shrink:0; }

@media (max-width:760px){
  .cpc-main{ grid-template-columns:1fr; }
  .cpc-photo{ order:-1; min-height:0; aspect-ratio:16/10; }
  .cpc-left{ padding:26px 22px 24px; }
  .cpc-btn{ max-width:none; }
  .cpc-reco{ top:12px; right:12px; font-size:12px; padding:6px 12px 6px 10px; }
}
@media (prefers-reduced-motion:reduce){ .cpc-btn{ transition:none; } .cpc-btn:hover{ transform:none; } }
`;