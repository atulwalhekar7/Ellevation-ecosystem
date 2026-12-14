import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { EventItem, TicketOption } from "./EventsData";

/* Early Bird is active until event.earlyBirdEnds, then it switches to standard automatically */
const isEarlyBird = (e: EventItem) =>
  !!e.earlyBirdEnds && Date.now() < new Date(e.earlyBirdEnds).getTime();

/* URL and price always come from the same phase, so they can never disagree */
/* URL, price and the Early Bird flag always come from the same phase */
const pick = (o: TicketOption, early: boolean) => {
  const useEarly = early && !!o.earlyUrl;
  return useEarly
    ? { url: o.earlyUrl as string, price: o.earlyPrice ?? o.standardPrice, isEarly: true }
    : { url: o.standardUrl, price: o.standardPrice, isEarly: false };
};

export function TicketPicker({ event }: { event: EventItem }) {
  const options = event.ticketOptions ?? [];
  const early = isEarlyBird(event);
  const earlyOptions = options.filter(o => pick(o, early).isEarly);
const otherOptions = options.filter(o => !pick(o, early).isEarly);

const renderOption = (o: TicketOption) => {
  const p = pick(o, early);
  return (
    <option key={o.id} value={o.id}>
      {o.label}{p.isEarly ? " (Early Bird)" : ""} — {p.price}
    </option>
  );
};
  const [id, setId] = useState("");
  const chosen = options.find(o => o.id === id);
  const result = chosen ? pick(chosen, early) : null;

  return (
    <div className="tkt-picker">
      <style>{TKT_CSS}</style>
      {early && event.earlyBirdNote && <span className="tkt-early">{event.earlyBirdNote}</span>}

<option value="" disabled>{event.pickerPlaceholder ?? "Select your group"}</option>      <div className="tkt-select-wrap">
        <select
          id={`tkt-${event.id}`}
          className="tkt-select"
          value={id}
          onChange={e => setId(e.target.value)}
        >
          <option value="" disabled>Select your group</option>
        {earlyOptions.length > 0 ? (
  <>
    <optgroup label="Early Bird prices">
      {earlyOptions.map(renderOption)}
    </optgroup>
    {otherOptions.length > 0 && (
      <optgroup label="Standard prices">
        {otherOptions.map(renderOption)}
      </optgroup>
    )}
  </>
) : (
  options.map(renderOption)
)}
        </select>
      </div>

{result && !result.price.includes("each") && (
  <p className="tkt-total">
    Total: <strong>{result.price}</strong>{result.isEarly ? " (Early Bird price)" : ""}
  </p>
)}
      <button
        type="button"
        className="tkt-btn"
        disabled={!result}
        onClick={() => result && window.open(result.url, "_blank", "noopener,noreferrer")}
      >
        BOOK NOW
      </button>
      <p className="tkt-note">You will complete payment securely on Stripe.</p>
    </div>
  );
}

function TicketModal({ event, onClose }: { event: EventItem; onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  /* Portal: the card has a hover transform, which would break position:fixed inside it */
  return createPortal(
    <div className="tkt-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <style>{TKT_CSS}</style>
      <div className="tkt-modal" role="dialog" aria-modal="true">
        <button type="button" aria-label="Close" className="tkt-close" onClick={onClose}>✕</button>
        <h3 className="tkt-modal-title">{event.title}</h3>
        <p className="tkt-modal-sub">Choose who is coming and we will take you to the right ticket.</p>
        <TicketPicker event={event} />
      </div>
    </div>,
    document.body
  );
}

/* Drop-in BOOK NOW button for cards: opens the popup with the dropdown */
export function TicketBookButton({ event, className }: { event: EventItem; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>BOOK NOW</button>
      {open && <TicketModal event={event} onClose={() => setOpen(false)} />}
    </>
  );
}

const TKT_CSS = `
.tkt-picker{ font-family:'Montserrat',sans-serif; text-align:left; }
.tkt-early{ display:inline-block; font-size:12px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:#451D53; background:rgba(212,173,96,.22); padding:6px 12px; border-radius:100px; margin-bottom:14px; }
.tkt-label{ display:block; font-size:13px; font-weight:600; color:#451D53; margin-bottom:8px; }
.tkt-select-wrap{ position:relative; }
.tkt-select{ width:100%; appearance:none; -webkit-appearance:none; padding:14px 44px 14px 16px; border-radius:12px; border:1.5px solid #E8DFF0; background:#fdfbfe; font-family:inherit; font-size:15px; color:#451D53; cursor:pointer; }
.tkt-select:focus{ outline:none; border-color:#451D53; box-shadow:0 0 0 4px rgba(69,29,83,.10); }
.tkt-select-wrap::after{ content:""; position:absolute; right:18px; top:50%; width:8px; height:8px; margin-top:-6px; border-right:2px solid #451D53; border-bottom:2px solid #451D53; transform:rotate(45deg); pointer-events:none; }
.tkt-total{ margin:14px 0 0; font-size:15px; color:#51465C; }
.tkt-total strong{ font-size:22px; color:#451D53; }
.tkt-btn{ display:block; width:100%; margin-top:16px; padding:15px 12px; border-radius:10px; border:2px solid #D4AD60; background:#D4AD60; color:#451D53; font-family:inherit; font-size:14px; font-weight:700; letter-spacing:.1em; cursor:pointer; }
.tkt-btn:disabled{ opacity:.5; cursor:not-allowed; }
.tkt-note{ margin:12px 0 0; font-size:12.5px; color:#6b5a7c; text-align:center; }
.tkt-overlay{ position:fixed; inset:0; z-index:1000; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(20,10,34,.6); backdrop-filter:blur(5px); }
.tkt-modal{ position:relative; width:100%; max-width:460px; max-height:92vh; overflow:auto; background:#fff; border-radius:22px; padding:30px 28px 26px; box-shadow:0 30px 80px rgba(45,23,64,.35); }
.tkt-close{ position:absolute; top:14px; right:14px; width:34px; height:34px; border-radius:50%; border:none; background:#f1ecf7; color:#451D53; cursor:pointer; }
.tkt-modal-title{ font-family:'Astrid Regular',serif; font-size:24px; font-weight:400; color:#451D53; margin:0 0 6px; padding-right:36px; line-height:1.2; }
.tkt-modal-sub{ font-size:14px; color:#51465C; margin:0 0 18px; line-height:1.5; }
[data-theme="dark"] .tkt-modal{ background:#160d22; }
[data-theme="dark"] .tkt-modal-title, [data-theme="dark"] .tkt-label, [data-theme="dark"] .tkt-total strong{ color:#fff; }
[data-theme="dark"] .tkt-modal-sub, [data-theme="dark"] .tkt-total, [data-theme="dark"] .tkt-note{ color:#cbd5e1; }
[data-theme="dark"] .tkt-select{ background:#140c1f; border-color:rgba(155,109,190,.3); color:#e8e0f8; }
[data-theme="dark"] .tkt-select-wrap::after{ border-color:#d9a8cd; }
[data-theme="dark"] .tkt-close{ background:#241735; color:#d9a8cd; }
[data-theme="dark"] .tkt-early{ color:#f3d9a0; background:rgba(212,173,96,.18); border:1px solid rgba(212,173,96,.45); }
`;