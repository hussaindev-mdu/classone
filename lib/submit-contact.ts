import type { ContactData, ContactInput } from "./contact-schema";
import { normaliseIndianMobile } from "./contact-schema";
import { IS_STATIC_EXPORT } from "./base-path";
import { siteConfig } from "./site-config";

export type SubmitResult = {
  ok: boolean;
  error?: string;
  fieldErrors?: Partial<Record<keyof ContactInput, string>>;
};

const UNAVAILABLE = "Our contact form is temporarily unavailable. Please call or WhatsApp us instead.";

/**
 * Sends a validated enquiry.
 *  - When siteConfig.forms.formspreeFormId is set (any build): POST to Formspree,
 *    which emails the form owner.
 *  - Otherwise, server builds fall back to POST /api/contact (Resend).
 */
export async function submitContact(data: ContactData): Promise<SubmitResult> {
  const formId = siteConfig.forms.formspreeFormId;

  if (!formId && !IS_STATIC_EXPORT) {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = (await res.json().catch(() => ({}))) as SubmitResult;
    return { ...body, ok: res.ok && !!body.ok };
  }

  // Honeypot filled: pretend success, send nothing.
  if (data.website) return { ok: true };

  if (!formId) {
    console.error("[contact] siteConfig.forms.formspreeFormId is not set.");
    return { ok: false, error: UNAVAILABLE };
  }

  try {
    const res = await fetch(`https://formspree.io/f/${encodeURIComponent(formId)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: `New enquiry: ${data.fullName}${data.company ? ` (${data.company})` : ""}`,
        _replyto: data.email,
        "Full name": data.fullName,
        Company: data.company || "—",
        Phone: normaliseIndianMobile(data.phone),
        email: data.email,
        "Service needed": data.service || "—",
        "Company size": data.companySize || "—",
        "Preferred contact": data.contactMethod,
        Message: data.message || "—",
      }),
    });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: { message?: string }[] };
    if (res.ok && body.ok !== false) return { ok: true };
    console.error("[contact] Formspree rejected the submission:", body.errors);
  } catch (err) {
    console.error("[contact] Formspree request failed:", err);
  }
  return { ok: false, error: "We couldn't send your message right now. Please try again, or call or WhatsApp us." };
}
