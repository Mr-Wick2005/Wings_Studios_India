import type { Context } from "@netlify/functions";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

import {
  MIN_FORM_FILL_MS,
  contactSubmissionSchema,
  formatContactZodErrors,
  type ContactSubmissionPayload,
} from "../../src/lib/contactSchema";

/* ==========================================================================
   WINGS STUDIOS INDIA — SERVERLESS CONTACT FUNCTION (Netlify Functions v2)
   - Validates payload with shared Zod schema
   - Enforces hidden honeypot + minimum fill-time check + per-IP rate limit
   - Inserts into `public.enquiries` using SUPABASE_SERVICE_ROLE_KEY (server-only)
   - Sends studio notification email via Resend to CONTACT_TO_EMAIL with
     reply-to set to the visitor's work email
   ========================================================================== */

const MAX_BODY_BYTES = 32_768;
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;
const CLOCK_SKEW_ALLOWANCE_MS = 60_000;

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;

const ipSubmissionTimestamps = new Map<string, number[]>();

const JSON_HEADERS: Record<string, string> = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function jsonResponse(
  status: number,
  body: Record<string, unknown>,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders },
  });
}

function isPlaceholderSecret(value: string | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return (
    trimmed.length === 0 ||
    trimmed.startsWith("your-") ||
    trimmed.includes("your-project-ref") ||
    trimmed === "re_your_resend_api_key"
  );
}

function extractClientIp(req: Request, context?: Context): string {
  if (context?.ip && context.ip.trim()) {
    return context.ip.trim();
  }

  const nfIp = req.headers.get("x-nf-client-connection-ip");
  if (nfIp && nfIp.trim()) {
    return nfIp.trim();
  }

  const clientIp = req.headers.get("client-ip");
  if (clientIp && clientIp.trim()) {
    return clientIp.trim();
  }

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "local-client";
}

function evaluateRateLimit(ip: string, now: number): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  // Periodic cleanup to keep memory bounded across warm invocations
  if (ipSubmissionTimestamps.size > 500) {
    for (const [storedIp, timestamps] of ipSubmissionTimestamps.entries()) {
      const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (recent.length === 0) {
        ipSubmissionTimestamps.delete(storedIp);
      } else {
        ipSubmissionTimestamps.set(storedIp, recent);
      }
    }
  }

  const existing = ipSubmissionTimestamps.get(ip) ?? [];
  const active = existing.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (active.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = active[0] ?? now;
    const retryAfterMs = Math.max(1000, RATE_LIMIT_WINDOW_MS - (now - oldest));
    ipSubmissionTimestamps.set(ip, active);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  active.push(now);
  ipSubmissionTimestamps.set(ip, active);
  return { allowed: true, retryAfterSeconds: 0 };
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHeaderNewlines(input: string): string {
  return input.replace(/[\r\n]+/g, " ").trim();
}

function buildNotificationEmail(
  payload: ContactSubmissionPayload,
  enquiryId: string,
  createdAt: string,
): { subject: string; html: string; text: string } {
  const safeType = stripHeaderNewlines(payload.projectType);
  const safeCompany = stripHeaderNewlines(payload.company);
  const safeName = stripHeaderNewlines(payload.name);
  const budgetLabel = payload.budgetRange?.trim() || "Not specified";

  const subject = `[Production Brief] ${safeType} — ${safeCompany} (${safeName})`;

  const text = [
    "WINGS STUDIOS INDIA — NEW PRODUCTION BRIEF",
    "==========================================",
    `Reference ID : ${enquiryId}`,
    `Received At  : ${createdAt}`,
    "",
    `Name         : ${payload.name}`,
    `Work Email   : ${payload.email}`,
    `Company/Brand: ${payload.company}`,
    `Project Type : ${payload.projectType}`,
    `Budget Range : ${budgetLabel}`,
    `Timeline     : ${payload.timeline}`,
    "Privacy      : Consent confirmed (/privacy)",
    "",
    "PROJECT BRIEF",
    "-------------",
    payload.brief,
    "",
    "Reply directly to this email to respond to the sender.",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#08080a;color:#f5f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div style="max-width:640px;margin:0 auto;background-color:#111116;border:1px solid #262630;border-radius:6px;overflow:hidden;">
      <div style="padding:20px 24px;border-bottom:1px solid #262630;background-color:#16161d;">
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#d4a853;">
          Wings Studios India · Production Desk
        </p>
        <h1 style="margin:0;font-size:20px;font-weight:600;color:#f5f3ee;">
          New Production Brief: ${escapeHtml(payload.projectType)}
        </h1>
      </div>
      <div style="padding:24px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.6;">
          <tr>
            <td style="padding:6px 12px 6px 0;color:#9c9aa6;width:140px;vertical-align:top;">Sender</td>
            <td style="padding:6px 0;color:#f5f3ee;font-weight:600;">${escapeHtml(payload.name)}</td>
          </tr>
          <tr>
            <td style="padding:6px 12px 6px 0;color:#9c9aa6;vertical-align:top;">Work Email</td>
            <td style="padding:6px 0;"><a href="mailto:${escapeHtml(payload.email)}" style="color:#d4a853;text-decoration:none;">${escapeHtml(payload.email)}</a></td>
          </tr>
          <tr>
            <td style="padding:6px 12px 6px 0;color:#9c9aa6;vertical-align:top;">Company / Brand</td>
            <td style="padding:6px 0;color:#f5f3ee;">${escapeHtml(payload.company)}</td>
          </tr>
          <tr>
            <td style="padding:6px 12px 6px 0;color:#9c9aa6;vertical-align:top;">Project Type</td>
            <td style="padding:6px 0;color:#f5f3ee;">${escapeHtml(payload.projectType)}</td>
          </tr>
          <tr>
            <td style="padding:6px 12px 6px 0;color:#9c9aa6;vertical-align:top;">Budget Range</td>
            <td style="padding:6px 0;color:#f5f3ee;">${escapeHtml(budgetLabel)}</td>
          </tr>
          <tr>
            <td style="padding:6px 12px 6px 0;color:#9c9aa6;vertical-align:top;">Timeline</td>
            <td style="padding:6px 0;color:#f5f3ee;">${escapeHtml(payload.timeline)}</td>
          </tr>
          <tr>
            <td style="padding:6px 12px 6px 0;color:#9c9aa6;vertical-align:top;">Reference ID</td>
            <td style="padding:6px 0;color:#9c9aa6;font-family:monospace;font-size:12px;">${escapeHtml(enquiryId)}</td>
          </tr>
        </table>

        <div style="margin-top:20px;padding:16px;background-color:#0b0b0e;border:1px solid #262630;border-radius:4px;">
          <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#9c9aa6;">
            Brief Details
          </p>
          <p style="margin:0;font-size:14px;line-height:1.65;color:#f5f3ee;white-space:pre-wrap;">${escapeHtml(payload.brief)}</p>
        </div>

        <p style="margin:20px 0 0;font-size:12px;color:#9c9aa6;">
          Hit <strong>Reply</strong> in your email client to respond directly to ${escapeHtml(payload.name)} (${escapeHtml(payload.email)}).
        </p>
      </div>
    </div>
  </body>
</html>`;

  return { subject, html, text };
}

export default async function handler(
  req: Request,
  context?: Context,
): Promise<Response> {
  if (req.method !== "POST") {
    return jsonResponse(
      405,
      { ok: false, error: "Method Not Allowed. Use POST." },
      { Allow: "POST" },
    );
  }

  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    return jsonResponse(400, {
      ok: false,
      error: "Could not read request payload.",
    });
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return jsonResponse(413, {
      ok: false,
      error: "Brief payload is too large. Please link external decks instead.",
    });
  }

  let rawJson: Record<string, unknown>;
  try {
    const parsedJson: unknown = JSON.parse(rawText);
    if (!parsedJson || typeof parsedJson !== "object" || Array.isArray(parsedJson)) {
      return jsonResponse(400, {
        ok: false,
        error: "Invalid JSON object payload.",
      });
    }
    rawJson = parsedJson as Record<string, unknown>;
  } catch {
    return jsonResponse(400, {
      ok: false,
      error: "Malformed JSON request body.",
    });
  }

  // 1. Hidden Honeypot Trap — silently drop bot submissions without DB/email side effects
  if (typeof rawJson.website === "string" && rawJson.website.trim().length > 0) {
    return jsonResponse(200, {
      ok: true,
      id: "accepted",
      createdAt: new Date().toISOString(),
      emailSent: false,
    });
  }

  // 2. Per-IP Rate Limit
  const now = Date.now();
  const clientIp = extractClientIp(req, context);
  const rateCheck = evaluateRateLimit(clientIp, now);
  if (!rateCheck.allowed) {
    return jsonResponse(
      429,
      {
        ok: false,
        error:
          "You have reached the submission limit for now. Please wait a few minutes or email us directly.",
      },
      { "Retry-After": String(rateCheck.retryAfterSeconds) },
    );
  }

  // 3. Time-Based Human Fill Check
  const startedAt =
    typeof rawJson.formStartedAt === "number" ? rawJson.formStartedAt : NaN;
  const elapsedMs = now - startedAt;
  if (
    !Number.isFinite(startedAt) ||
    elapsedMs < MIN_FORM_FILL_MS ||
    elapsedMs < -CLOCK_SKEW_ALLOWANCE_MS ||
    elapsedMs > MAX_FORM_AGE_MS
  ) {
    return jsonResponse(400, {
      ok: false,
      error:
        elapsedMs > MAX_FORM_AGE_MS
          ? "This form session expired. Please refresh the page and submit your brief again."
          : "Please take a moment to review your brief before sending.",
    });
  }

  // 4. Authoritative Zod Validation
  const parsed = contactSubmissionSchema.safeParse(rawJson);
  if (!parsed.success) {
    return jsonResponse(400, {
      ok: false,
      error: "Please check the highlighted form fields.",
      fieldErrors: formatContactZodErrors(parsed.error),
    });
  }

  const payload = parsed.data;

  // 5. Insert into Supabase `public.enquiries` using server-only SUPABASE_SERVICE_ROLE_KEY
  const supabaseUrl =
    process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (
    isPlaceholderSecret(supabaseUrl) ||
    isPlaceholderSecret(serviceRoleKey) ||
    !supabaseUrl ||
    !serviceRoleKey
  ) {
    console.error(
      "[contact] Missing SUPABASE_URL/VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.",
    );
    return jsonResponse(503, {
      ok: false,
      error:
        "Our brief intake server is temporarily unavailable. Please email our production desk directly.",
    });
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data: insertedRow, error: insertError } = await supabaseAdmin
    .from("enquiries")
    .insert({
      name: payload.name,
      email: payload.email,
      phone: null,
      company: payload.company,
      project_type: payload.projectType,
      budget_range: payload.budgetRange ? payload.budgetRange : null,
      timeline: payload.timeline,
      message: payload.brief,
      review_status: "new",
    })
    .select("id, created_at")
    .single();

  if (insertError || !insertedRow) {
    console.error("[contact] Supabase enquiries insert failed:", insertError?.message);
    return jsonResponse(500, {
      ok: false,
      error:
        "Could not record your production brief right now. Please try again shortly or email us directly.",
    });
  }

  // 6. Send Notification Email via Resend to CONTACT_TO_EMAIL with Reply-To = visitor
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const contactToEmail =
    process.env.CONTACT_TO_EMAIL?.trim() || "info@wingsstudiosindia.net";
  const contactFromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "Wings Studios Production Desk <onboarding@resend.dev>";

  let emailSent = false;
  let emailId: string | undefined;

  if (isPlaceholderSecret(resendApiKey) || !resendApiKey) {
    console.warn(
      `[contact] RESEND_API_KEY not configured — enquiry ${insertedRow.id} saved to Supabase, email skipped.`,
    );
  } else {
    try {
      const resend = new Resend(resendApiKey);
      const { subject, html, text } = buildNotificationEmail(
        payload,
        insertedRow.id,
        insertedRow.created_at,
      );

      const { data: resendData, error: resendError } = await resend.emails.send({
        from: contactFromEmail,
        to: [contactToEmail],
        replyTo: stripHeaderNewlines(payload.email),
        subject,
        html,
        text,
      });

      if (resendError) {
        console.error(
          `[contact] Resend delivery error for enquiry ${insertedRow.id}:`,
          resendError,
        );
      } else {
        emailSent = true;
        emailId = resendData?.id;
        console.info(
          `[contact] Notification email dispatched via Resend (emailId=${emailId}, enquiryId=${insertedRow.id}).`,
        );
      }
    } catch (err) {
      console.error(
        `[contact] Unexpected Resend exception for enquiry ${insertedRow.id}:`,
        err,
      );
    }
  }

  return jsonResponse(200, {
    ok: true,
    id: insertedRow.id,
    createdAt: insertedRow.created_at,
    emailSent,
    ...(emailId ? { emailId } : {}),
  });
}
