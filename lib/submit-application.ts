import { applicationRows, type ApplicationData } from "./careers-schema";
import { IS_STATIC_EXPORT, withBase } from "./base-path";
import { siteConfig } from "./site-config";

export type ApplicationResult = { ok: boolean; error?: string; fieldErrors?: Record<string, string> };

const FALLBACK = `We couldn't send your application right now. Please try again, or email your resume to ${siteConfig.email}.`;

/**
 * Sends a job application with the resume attached.
 *  - When siteConfig.forms.careersEndpoint is set: multipart POST to our Cloudflare Worker,
 *    which emails the resume as an attachment (cloudflare-worker/).
 *  - When siteConfig.forms.formsubmitTarget is set (any build, incl. `npm run dev`):
 *    multipart form POST to FormSubmit (free, file uploads up to 10 MB total), which emails
 *    the form owner with the resume attached. The target is the inbox address or FormSubmit's
 *    private token.
 *  - Otherwise, server builds fall back to /api/careers (Resend with attachment).
 */
export async function submitApplication(data: ApplicationData, resume: File): Promise<ApplicationResult> {
  if (data.website) return { ok: true }; // honeypot

  const endpoint = siteConfig.forms.careersEndpoint;
  if (endpoint) return postToWorker(endpoint, data, resume);

  const target = siteConfig.forms.formsubmitTarget;

  if (!target && !IS_STATIC_EXPORT) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(data)) fd.append(k, String(v ?? ""));
    fd.append("resume", resume, resume.name);
    const res = await fetch("/api/careers", { method: "POST", body: fd });
    const body = (await res.json().catch(() => ({}))) as ApplicationResult;
    return res.ok && body.ok ? { ok: true } : { ok: false, error: body.error ?? FALLBACK, fieldErrors: body.fieldErrors };
  }

  if (!target) {
    console.error("[careers] siteConfig.forms.formsubmitTarget is not set.");
    return { ok: false, error: FALLBACK };
  }

  const ok = await postToFormSubmit(target, data, resume);
  return ok ? { ok: true } : { ok: false, error: FALLBACK };
}

async function postToWorker(endpoint: string, data: ApplicationData, resume: File): Promise<ApplicationResult> {
  try {
    const fd = new FormData();
    fd.append("fullName", data.fullName);
    fd.append("position", data.position);
    fd.append("email", data.email);
    fd.append("website", data.website ?? "");
    fd.append("rows", JSON.stringify(applicationRows(data)));
    fd.append("resume", resume, resume.name);
    const res = await fetch(endpoint, { method: "POST", body: fd });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean };
    if (res.ok && body.ok) return { ok: true };
    console.error("[careers] Worker rejected the submission:", res.status);
  } catch (err) {
    console.error("[careers] Could not reach the Worker:", err);
  }
  return { ok: false, error: FALLBACK };
}

/**
 * FormSubmit only attaches files for a real multipart <form> POST (its /ajax/ endpoint
 * drops them), so build one and post it into a hidden iframe: the visitor stays on the page.
 *
 * The result can't be read cross-origin, so we ask FormSubmit to redirect to our own
 * /careers-sent.html on success. That page is same-origin, so its URL is readable;
 * anything else (activation page, error page, captcha) is cross-origin => failure.
 */
function postToFormSubmit(target: string, data: ApplicationData, resume: File): Promise<boolean> {
  return new Promise((resolve) => {
    const frameName = `fs-${Math.random().toString(36).slice(2)}`;
    const iframe = document.createElement("iframe");
    iframe.name = frameName;
    iframe.title = "Application submission";
    iframe.hidden = true;

    const form = document.createElement("form");
    form.method = "POST";
    form.enctype = "multipart/form-data";
    form.action = `https://formsubmit.co/${encodeURIComponent(target)}`;
    form.target = frameName;
    form.hidden = true;

    const field = (name: string, value: string) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    };
    field("_subject", `Job application: ${data.fullName} (${data.position})`);
    field("_template", "table");
    field("_captcha", "false"); // our own honeypot and validation apply; avoids FormSubmit's captcha page
    field("_honey", "");
    field("_next", `${window.location.origin}${withBase("/careers-sent.html")}`);
    field("email", data.email); // FormSubmit uses the "email" field as Reply-To
    for (const [label, value] of applicationRows(data)) if (label !== "Email") field(label, value);

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.name = "Resume";
    const transfer = new DataTransfer();
    transfer.items.add(resume);
    fileInput.files = transfer.files;
    form.appendChild(fileInput);

    let settled = false;
    const finish = (result: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      iframe.remove();
      form.remove();
      resolve(result);
    };
    const timer = window.setTimeout(() => {
      console.error("[careers] FormSubmit timed out.");
      finish(false);
    }, 60_000);

    iframe.addEventListener("load", () => {
      try {
        const href = iframe.contentWindow?.location.href ?? "";
        if (href === "about:blank") return; // the empty frame's own initial load
        if (href.includes("careers-sent")) return finish(true);
        console.error("[careers] Unexpected response from FormSubmit:", href);
      } catch {
        // Cross-origin: FormSubmit showed its own page (activation needed, error, ...).
        console.error("[careers] FormSubmit did not redirect back; the form probably needs activation.");
      }
      finish(false);
    });

    document.body.append(iframe, form);
    form.submit();
  });
}
