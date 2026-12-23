import { useNavigate } from "react-router-dom";
import CategoryPromoCard from "../Pages/CategoryPromoCard";

/* Free listing promo card, shown under "Enter the ecosystem. Find your pathway."
   Same card as the directory pages. Text lives in CategoryPromoCard.tsx. */
export default function EcosystemPromoSection() {
  const navigate = useNavigate();

  return (
    <div className="eps" aria-label="Free directory listing offer">
      <style>{EPS_CSS}</style>
      <div className="eps-wrap">
        <CategoryPromoCard
          category="The Ellevation Collective"
          showCategory={false}
          onClaim={() => navigate("/ellevation-hub?page=join-directory")}
        />
      </div>
    </div>
  );
}

const EPS_CSS = `
.eps{ padding:32px 24px 40px; }
.eps-wrap{ max-width:1000px; margin:0 auto; }

/* ── Compact version (sirf Home page) ── */
.eps .cpc-main{ grid-template-columns:minmax(0,1.5fr) minmax(0,1fr); }
.eps .cpc-left{ padding:22px 30px 20px; }
.eps .cpc-eyebrow{ font-size:11px; margin-bottom:6px; }
.eps .cpc h3.cpc-title{ font-size:clamp(22px,2.6vw,30px); line-height:1.15; margin:0 0 10px; }
.eps .cpc-sub{ font-size:clamp(17px,1.8vw,21px); margin-bottom:8px; }
.eps .cpc-text{ font-size:14px; line-height:1.5; margin-bottom:8px; }
.eps .cpc-offer{ font-size:13px; margin-bottom:12px; }
.eps .cpc-btn{ padding:13px 18px; font-size:13px; max-width:290px; }
.eps .cpc-note{ font-size:11px; margin-top:10px; line-height:1.4; }
.eps .cpc-photo{ min-height:0; }
.eps .cpc-footer{ padding:9px 16px; font-size:14px; }

@media (max-width:760px){
  .eps .cpc-left{ padding:20px 18px 20px; }
  .eps .cpc-photo{ aspect-ratio:16/9; }
}
@media (max-width:640px){
  .eps{ padding:24px 16px 36px; }
}
`;