import emailjs from "@emailjs/browser";

const SERVICE_ID = "service_ncrzorh";
const PUBLIC_KEY = "RtPgLiN1d2G9V2EYH";
const COMBINED_TEMPLATE_ID = "template_oxzm6qp"; // same template for both forms

const esc = (v: unknown) =>
  String(v ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const dash = (v?: string) => (v && v.trim() ? v : "—");

export const H3 = (t: string, first = false) =>
  `<h3 style="color:#4B1E56;font-size:15px;margin:${first ? "0" : "24px"} 0 10px;border-bottom:1px solid #eee;padding-bottom:6px;">${esc(t)}</h3>`;

export const table = (rows: [string, string][]) =>
  `<table style="width:100%;border-collapse:collapse;font-size:14px;color:#403452;">` +
  rows.map(([l, v]) =>
    `<tr><td style="padding:8px 0;width:170px;color:#662369;vertical-align:top;"><strong>${esc(l)}</strong></td><td style="padding:8px 0;white-space:pre-wrap;">${esc(dash(v))}</td></tr>`
  ).join("") + `</table>`;

export const para = (t: string) =>
  `<p style="font-size:14px;line-height:1.6;color:#403452;margin:0;white-space:pre-wrap;">${esc(dash(t))}</p>`;

const perthNow = () =>
  new Date().toLocaleString("en-AU", { timeZone: "Australia/Perth", dateStyle: "medium", timeStyle: "short" }) + " (AWST)";

export type MailBase = {
  form_title: string;
  form_name: string;
  page_name: string;
  highlight_label: string;
  highlight_title: string;
  highlight_sub: string;
  reply_to: string;
  details_html: string;
};

export const sendCombined = (b: MailBase) =>
  emailjs.send(
    SERVICE_ID,
    COMBINED_TEMPLATE_ID,
    { site_name: "Ellevation", submitted_at: perthNow(), ...b },
    { publicKey: PUBLIC_KEY }
  );

/* ── Opportunity form ── */
export type OpportunityPayload = {
  opportunityType: string; business: string; contactName: string; contactEmail: string;
  title: string; location: string; employmentType?: string; arrangement?: string;
  pay?: string; superIncluded?: string; learning?: string; description: string;
  closing?: string; packageSelected: string; agreed: boolean;
};

export const submitOpportunity = (p: OpportunityPayload) =>
  sendCombined({
    form_title: "New Opportunity Submission",
    form_name: "Post an Opportunity",
    page_name: "Opportunity Board",
    highlight_label: `${p.opportunityType} · Pending review`,
    highlight_title: p.title,
    highlight_sub: `Package: ${p.packageSelected}`,
    reply_to: p.contactEmail,
    details_html:
      H3("Business Details", true) +
      table([
        ["Business / Organisation", p.business],
        ["Contact Name", p.contactName],
        ["Contact Email", p.contactEmail],
      ]) +
      H3("Role Details") +
      table([
        ["Position Title", p.title],
        ["Location", p.location],
        ["Employment Type", p.employmentType ?? ""],
        ["Internship Arrangement", p.arrangement ?? ""],
        ["Pay", p.pay ?? ""],
        ["Super", p.superIncluded ?? ""],
        ["Learning Arrangement", p.learning ?? ""],
        ["Closing Date", p.closing ?? ""],
      ]) +
      H3("Role Description") + para(p.description) +
      H3("Agreements") +
      para(`Confirmed genuine opportunity, agreed to listing terms & privacy policy: ${p.agreed ? "Yes" : "No"}`),
  });