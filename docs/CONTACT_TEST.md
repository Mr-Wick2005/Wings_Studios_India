# Contact Flow — Local End-to-End & Email Delivery Verification Guide

This guide walks through testing the `/contact` production-brief flow and `netlify/functions/contact.ts` locally using `netlify dev`, verifying anti-spam protections (Zod, honeypot, minimum fill-time, IP rate limiting), confirming database persistence in Supabase (`public.enquiries`), and verifying real email arrival via **Resend**.

---

## 1. Prerequisites & Environment Variables

Ensure `.env.local` exists in the project root (copied from `.env.example` — **never commit `.env.local`**):

```dotenv
# Public client keys
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>

# Server-only secrets (read ONLY by netlify/functions/contact.ts)
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-secret-key>
RESEND_API_KEY=re_<your_real_resend_api_key>

# Notification routing
CONTACT_TO_EMAIL=info@wingsstudiosindia.net
CONTACT_FROM_EMAIL="Wings Studios Production Desk <onboarding@resend.dev>"
```

### Important Resend Sandbox vs. Verified Domain Note
- **Before verifying `wingsstudiosindia.net` in Resend DNS:** Resend's free test sender (`onboarding@resend.dev`) **only delivers emails to the exact email address that owns your Resend account**.
  - To test real inbox arrival right away without DNS changes, temporarily set `CONTACT_TO_EMAIL` in `.env.local` to your own Resend account email address.
- **In production (after verifying `wingsstudiosindia.net` under Resend → Domains):**
  - Set `CONTACT_FROM_EMAIL="Wings Studios Production Desk <briefs@wingsstudiosindia.net>"`
  - Set `CONTACT_TO_EMAIL=info@wingsstudiosindia.net`

---

## 2. Start the Local Stack with `netlify dev`

Run Netlify Dev from the repository root so both Vite (`:3000`) and Netlify Functions (`/.netlify/functions/contact` mapped to `/api/contact` on `:8888`) run together:

```powershell
npx netlify-cli dev
```

Wait until the terminal displays:

```text
◈ Server now ready on http://localhost:8888
```

Open **`http://localhost:8888/contact`** in your browser.

*(Note: `netlify dev` automatically loads variables from `.env.local` into `process.env` for `netlify/functions/contact.ts` while keeping non-`VITE_` secrets completely out of the browser bundle.)*

---

## 3. End-to-End UI & Database Test

1. Visit `http://localhost:8888/contact`.
2. Verify the **Project Type** dropdown lists your live published categories from Supabase (`Series`, `Commercials & Ads`, `AI Previs & VFX`, `Feature Films`, plus `Full Turnkey / Multi-Unit Production`).
3. Verify the **Privacy Policy** link inside the consent checkbox navigates to `/privacy`, then return to `/contact`.
4. **Test client validation:** Click **Send Production Brief** on an empty form and verify inline field errors appear for Name, Work Email, Company / Brand, Production Brief, and Privacy consent.
5. **Submit a real test brief:**
   - **Your Name:** `Rohan Mehta`
   - **Work Email:** `rohan.test@agency-example.com` *(use a secondary address you own to test Reply-To)*
   - **Company / Brand:** `Meridian Pictures`
   - **Project Type:** `Commercials & Ads`
   - **Budget Range (optional):** `₹20L – ₹75L (Campaign / Multi-Day Shoot)` *(or leave on `Prefer not to specify`)*
   - **Timeline:** `Next Quarter (1–3 months)`
   - **Production Brief:** `Looking for turnkey Mumbai line production and VFX finishing for a 45-second hero commercial shooting next month.`
   - Check the **Privacy Policy consent** box.
   - Wait at least **2.5 seconds** after page load (required by the time-based human check), then click **Send Production Brief**.
6. **Expected client UI result:**
   - Button switches to loading state (`Sending Brief...`) and inputs disable during flight.
   - Confirmation card appears: **"Brief Received by Production Desk"** displaying a real UUID `Reference ID`.
7. **Verify Supabase persistence:**
   - Open `http://localhost:8888/admin/enquiries` (signed in as admin) or **Supabase Dashboard → Table Editor → `enquiries`**.
   - Confirm the new row exists with `review_status = 'new'`, matching the `Reference ID` shown on screen.

---

## 4. How to Verify the Email Truly Arrives

Verify all **three** layers so you know delivery is genuine and not just mocked:

### Step A — Check the `netlify dev` Terminal & Network Response
1. In browser DevTools → **Network** → `POST /api/contact`, inspect the `200` JSON response:
   ```json
   {
     "ok": true,
     "id": "<supabase-enquiry-uuid>",
     "createdAt": "2026-12-11T...",
     "emailSent": true,
     "emailId": "<resend-message-uuid>"
   }
   ```
   - `emailSent: true` + a non-empty `emailId` confirms Resend accepted the message for SMTP delivery.
   - If `emailSent` is `false`, inspect the `netlify dev` terminal output for `[contact] Resend delivery error` (most commonly caused by `onboarding@resend.dev` attempting to send to a recipient different from your Resend account email before domain DNS verification).

### Step B — Check Resend Delivery Events (`Delivered` Status)
1. Open **[Resend Dashboard → Emails](https://resend.com/emails)**.
2. Locate the email matching `emailId` with subject:
   `[Production Brief] Commercials & Ads — Meridian Pictures (Rohan Mehta)`.
3. Confirm the status badge progresses from **`Sent`** → **`Delivered`** (meaning the destination mail server returned `250 OK`).

### Step C — Check the Actual Inbox & `Reply-To` Header
1. Open the inbox for `CONTACT_TO_EMAIL` (check **Inbox** and **Spam/Promotions** on first send prior to SPF/DKIM domain warm-up).
2. Open the email and verify:
   - All brief fields (Sender, Work Email, Company/Brand, Project Type, Budget Range, Timeline, Reference ID, Brief Details) match your submission.
   - Click **Reply** in your email client (Gmail / Outlook / Apple Mail) and verify the **`To:`** recipient automatically populates with **`rohan.test@agency-example.com`** (the visitor's `Reply-To` address, **not** `onboarding@resend.dev`).

---

## 5. Testing Anti-Spam & Abuse Protections via PowerShell

With `netlify dev` running on `http://localhost:8888`, you can test each server-side guard directly:

### A. Time-Based Check (`< 2.5s` rejected with `400`)
```powershell
$now = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
$fastBody = @{
  name = "Fast Bot"
  email = "bot@example.com"
  company = "Bot Corp"
  projectType = "Series"
  budgetRange = ""
  timeline = "Flexible Schedule"
  brief = "Automated instant post submitted zero milliseconds after render."
  consent = $true
  website = ""
  formStartedAt = $now
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "http://localhost:8888/api/contact" -ContentType "application/json" -Body $fastBody
# Expected: HTTP 400 — "Please take a moment to review your brief before sending."
```

### B. Hidden Honeypot Trap (Silently dropped with zero DB/email writes)
```powershell
$aged = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() - 10000
$honeypotBody = @{
  name = "Scraper Bot"
  email = "scraper@example.com"
  company = "Spam LLC"
  projectType = "Series"
  timeline = "Flexible Schedule"
  brief = "Filled every input on the page including the hidden website field."
  consent = $true
  website = "https://spam-link.example"
  formStartedAt = $aged
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "http://localhost:8888/api/contact" -ContentType "application/json" -Body $honeypotBody
# Expected: HTTP 200 { ok: true, id: "accepted", emailSent: false } — NO row added to Supabase enquiries and NO email sent.
```

### C. Per-IP Rate Limit (`429 Too Many Requests` after 5 requests in 15 minutes)
Run 6 back-to-back requests (even invalid ones after the honeypot step count against the IP window): the 6th request within 15 minutes returns **HTTP `429`** with a `Retry-After` header.

---

## 6. Confirm Zero Secrets in the Production Client Bundle

After building (`npm run build`), verify no secret keys appear anywhere in `build/`:

```powershell
Select-String -Path "build\assets\*.js" -Pattern "SUPABASE_SERVICE_ROLE_KEY|RESEND_API_KEY|service_role"
# Expected: zero matches
```
