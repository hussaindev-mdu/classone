// ClassOne careers form → email with the resume attached, sent through the Resend API.
// Deploy with `npx wrangler deploy` (see README.md in this folder).
// Secret: RESEND_API_KEY (set with `npx wrangler secret put RESEND_API_KEY`; never in code).

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const MAX_REQUEST_BYTES = MAX_RESUME_BYTES + 256 * 1024; // resume + text fields + multipart overhead
const ALLOWED_EXT = [".pdf", ".doc", ".docx"];
// Browsers sometimes send an empty type or application/octet-stream for .doc/.docx, so those
// pass when the extension is allowed; any other declared type must be one of these.
const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/octet-stream",
  "",
]);
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

/** Collapse CR/LF so a value can never inject extra email headers. */
const oneLine = (s) => String(s ?? "").replace(/[\r\n]+/g, " ").trim();

const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** base64 of bytes, no line wrapping (as the Resend API expects). */
function toBase64(bytes) {
  const CHUNK = 0x8000;
  let bin = "";
  for (let i = 0; i < bytes.length; i += CHUNK) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  return btoa(bin);
}

/** Keep the original name, minus path parts, quotes and control characters. */
const safeFilename = (name) =>
  String(name).split(/[\\/]/).pop().replace(/[\x00-\x1f"<>:*?|]/g, "_").slice(0, 120) || "resume";

function buildEmail({ fullName, rows, filename, submittedAt }) {
  const text =
    `New job application received on class1consulting.com\r\n` +
    `Submitted: ${submittedAt}\r\n\r\n` +
    rows.map(([k, v]) => `${k}: ${v}`).join("\r\n") +
    `\r\n\r\nResume attached: ${filename}\r\n`;

  const tr = ([k, v]) =>
    `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#666;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td>` +
    `<td style="padding:8px 12px;border-bottom:1px solid #eee;color:#111;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`;
  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#111">` +
    `<h2 style="margin:0 0 4px;color:#cd171f">New careers application</h2>` +
    `<p style="margin:0 0 16px;color:#666;font-size:13px">${escapeHtml(fullName)} · submitted ${escapeHtml(submittedAt)}</p>` +
    `<table style="border-collapse:collapse;width:100%;font-size:14px">${rows.map(tr).join("")}</table>` +
    `<p style="margin:16px 0 0;font-size:13px;color:#666">Resume attached: ${escapeHtml(filename)}</p>` +
    `</div>`;
  return { text, html };
}

export default {
  async fetch(request, env) {
    const origins = String(env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    const origin = request.headers.get("Origin") || "";
    const allowed = origins.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": allowed ? origin : origins[0] || "",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      Vary: "Origin",
    };
    const reply = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return reply({ ok: false, error: "Method not allowed." }, 405);
    if (!allowed) return reply({ ok: false, error: "Origin not allowed." }, 403);
    if (!(request.headers.get("Content-Type") || "").toLowerCase().startsWith("multipart/form-data")) {
      return reply({ ok: false, error: "Unsupported content type." }, 415);
    }
    const declared = Number(request.headers.get("Content-Length"));
    if (Number.isFinite(declared) && declared > MAX_REQUEST_BYTES) {
      return reply({ ok: false, error: "Request too large." }, 413);
    }

    let form;
    try {
      form = await request.formData();
    } catch {
      return reply({ ok: false, error: "Invalid form data." }, 400);
    }

    if (oneLine(form.get("website"))) return reply({ ok: true }); // honeypot: pretend success

    const fullName = oneLine(form.get("fullName")).slice(0, 100);
    const position = oneLine(form.get("position")).slice(0, 120);
    const email = oneLine(form.get("email")).slice(0, 160);
    if (fullName.length < 2 || !position || !EMAIL_RE.test(email)) {
      return reply({ ok: false, error: "Missing or invalid details." }, 400);
    }

    let rows;
    try {
      const parsed = JSON.parse(String(form.get("rows") || "[]"));
      if (!Array.isArray(parsed)) throw new Error("rows");
      rows = parsed.slice(0, 30).map((r) => [oneLine(r?.[0]).slice(0, 60), String(r?.[1] ?? "").slice(0, 4000)]);
    } catch {
      return reply({ ok: false, error: "Invalid details." }, 400);
    }

    const file = form.get("resume");
    if (!file || typeof file === "string" || !file.name) return reply({ ok: false, error: "Resume missing." }, 400);
    if (!ALLOWED_EXT.some((e) => file.name.toLowerCase().endsWith(e))) {
      return reply({ ok: false, error: "Upload a PDF, DOC or DOCX file." }, 400);
    }
    if (!ALLOWED_MIME.has(String(file.type || "").toLowerCase())) {
      return reply({ ok: false, error: "Upload a PDF, DOC or DOCX file." }, 400);
    }
    if (file.size === 0 || file.size > MAX_RESUME_BYTES) {
      return reply({ ok: false, error: "Resume must be under 5 MB." }, 400);
    }

    if (!env.RESEND_API_KEY || !env.FROM_ADDRESS || !env.TO_ADDRESS) {
      console.error("Worker is not configured (missing RESEND_API_KEY, FROM_ADDRESS or TO_ADDRESS).");
      return reply({ ok: false, error: "Could not send." }, 500);
    }

    const filename = safeFilename(file.name);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const submittedAt = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) + " IST";
    const { text, html } = buildEmail({ fullName, rows, filename, submittedAt });

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: `Class One Careers <${env.FROM_ADDRESS}>`,
          to: [env.TO_ADDRESS],
          reply_to: email,
          subject: `New Careers Application - ${fullName}`,
          html,
          text,
          attachments: [{ filename, content: toBase64(bytes) }],
        }),
      });
      if (!res.ok) {
        // Status and Resend's error name only: no applicant data, no key.
        const info = await res.json().catch(() => ({}));
        console.error("Resend rejected the email:", res.status, String(info?.name || "").slice(0, 60));
        return reply({ ok: false, error: "Could not send." }, 502);
      }
    } catch {
      console.error("Could not reach Resend.");
      return reply({ ok: false, error: "Could not send." }, 502);
    }
    return reply({ ok: true });
  },
};
