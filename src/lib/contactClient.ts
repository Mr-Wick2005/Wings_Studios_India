import type {
  ContactFieldErrors,
  ContactSubmissionPayload,
} from "./contactSchema";

/* ==========================================================================
   WINGS STUDIOS INDIA — CLIENT CONTACT API ADAPTER
   Posts validated production briefs to `/api/contact` (Netlify Function).
   Contains zero API keys or secrets.
   ========================================================================== */

export interface ContactSubmissionSuccess {
  ok: true;
  id: string;
  createdAt: string;
  emailSent: boolean;
  emailId?: string;
}

interface ContactErrorPayload {
  ok?: false;
  error?: string;
  fieldErrors?: ContactFieldErrors;
}

export class ContactApiError extends Error {
  readonly status: number;
  readonly fieldErrors?: ContactFieldErrors;

  constructor(
    message: string,
    status: number,
    fieldErrors?: ContactFieldErrors,
  ) {
    super(message);
    this.name = "ContactApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const REQUEST_TIMEOUT_MS = 20_000;

export async function submitContactBrief(
  payload: ContactSubmissionPayload,
  externalSignal?: AbortSignal,
): Promise<ContactSubmissionSuccess> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      throw new ContactApiError(
        "The contact endpoint (/api/contact) is unavailable. When running locally, use `npx netlify dev` (see docs/CONTACT_TEST.md), or email our production desk directly.",
        response.status || 503,
      );
    }

    const body = (await response.json()) as
      | ContactSubmissionSuccess
      | ContactErrorPayload;

    if (!response.ok || !("ok" in body) || body.ok !== true) {
      const errBody = body as ContactErrorPayload;
      throw new ContactApiError(
        errBody.error ||
          "Could not send your production brief right now. Please try again or email us directly.",
        response.status,
        errBody.fieldErrors,
      );
    }

    return body;
  } catch (err) {
    if (err instanceof ContactApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ContactApiError(
        "Request timed out while sending your brief. Please check your connection and try again.",
        408,
      );
    }
    throw new ContactApiError(
      "Network error while sending your brief. Please try again or email us directly.",
      0,
    );
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}
