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
          onClaim={() => navigate("/hub?page=join-directory")}
        />
      </div>
    </div>
  );
}

const EPS_CSS = `
.eps{ padding:56px 24px 72px; }
.eps-wrap{ max-width:1100px; margin:0 auto; }
@media (max-width:640px){
  .eps{ padding:40px 16px 56px; }
}
`;