import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";

import { getCategories } from "@/lib/content";
import {
  ContactApiError,
  submitContactBrief,
  type ContactSubmissionSuccess,
} from "@/lib/contactClient";
import {
  BUDGET_RANGE_OPTIONS,
  TIMELINE_OPTIONS,
  contactSubmissionSchema,
  formatContactZodErrors,
  type ContactFieldErrors,
} from "@/lib/contactSchema";
import type { Category } from "@/types/content";
import { STUDIO } from "@/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { CinemaButton, PageHead, SectionLabel } from "@/components/cinema";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

const UNSPECIFIED_BUDGET_VALUE = "__unspecified__";
const GENERAL_PROJECT_TYPE = "Full Turnkey / Multi-Unit Production";

interface SubmittedSummary {
  id: string;
  name: string;
  email: string;
  company: string;
  projectType: string;
  createdAt: string;
}

export default function ContactPage() {
  const { settings, content } = useSiteContext();
  const [searchParams] = useSearchParams();

  const preselectedHint =
    searchParams.get("category") ||
    searchParams.get("service") ||
    searchParams.get("type") ||
    "";
  const referencedProject = searchParams.get("project") || "";

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState("");
  const [budgetRange, setBudgetRange] = useState<string>(
    UNSPECIFIED_BUDGET_VALUE,
  );
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1]);
  const [brief, setBrief] = useState(() =>
    referencedProject
      ? `Interested in commissioning a production similar to "${referencedProject}". `
      : preselectedHint
        ? `Enquiring regarding ${preselectedHint}. `
        : "",
  );
  const [consent, setConsent] = useState(false);

  const [websiteHoneypot, setWebsiteHoneypot] = useState("");
  const formStartedAtRef = useRef<number>(Date.now());
  const abortControllerRef = useRef<AbortController | null>(null);

  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedRecord, setSubmittedRecord] =
    useState<SubmittedSummary | null>(null);

  useEffect(() => {
    document.title = `Start a Project — ${settings.studioName}`;
  }, [settings.studioName]);

  useEffect(() => {
    let cancelled = false;
    setCategoriesLoading(true);

    getCategories()
      .then((loaded) => {
        if (cancelled) return;
        setCategories(loaded);

        const labels = loaded.map((c) => c.label);
        if (preselectedHint) {
          const needle = preselectedHint.toLowerCase();
          const matched = loaded.find(
            (c) =>
              c.slug.toLowerCase() === needle ||
              c.label.toLowerCase().includes(needle.slice(0, 5)),
          );
          if (matched) {
            setProjectType(matched.label);
            return;
          }
        }
        setProjectType(labels[0] || GENERAL_PROJECT_TYPE);
      })
      .catch(() => {
        if (!cancelled) setProjectType(GENERAL_PROJECT_TYPE);
      })
      .finally(() => {
        if (!cancelled) setCategoriesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [preselectedHint]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const projectTypeOptions = useMemo(() => {
    const labels = categories.map((c) => c.label);
    if (!labels.includes(GENERAL_PROJECT_TYPE)) {
      labels.push(GENERAL_PROJECT_TYPE);
    }
    return labels;
  }, [categories]);

  const clearFieldError = (field: keyof ContactFieldErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitError("");
    setErrors({});

    const normalizedBudget =
      budgetRange === UNSPECIFIED_BUDGET_VALUE ? "" : budgetRange;

    const candidate = {
      name,
      email,
      company,
      projectType:
        projectType || projectTypeOptions[0] || GENERAL_PROJECT_TYPE,
      budgetRange: normalizedBudget,
      timeline,
      brief,
      consent,
      website: websiteHoneypot,
      formStartedAt: formStartedAtRef.current,
    };

    const parsed = contactSubmissionSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrors(formatContactZodErrors(parsed.error));
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setSubmitting(true);
    try {
      const response: ContactSubmissionSuccess = await submitContactBrief(
        parsed.data,
        controller.signal,
      );

      setSubmittedRecord({
        id: response.id,
        name: parsed.data.name,
        email: parsed.data.email,
        company: parsed.data.company,
        projectType: parsed.data.projectType,
        createdAt: response.createdAt,
      });

      toast.success("Production brief received", {
        description: "Our Mumbai production desk will reply within 24 hours.",
      });
    } catch (err) {
      if (err instanceof ContactApiError) {
        if (err.fieldErrors) setErrors(err.fieldErrors);
        setSubmitError(err.message);
      } else {
        setSubmitError(
          "Could not send your brief right now. Please try again or email us directly.",
        );
      }
      toast.error("Could not send production brief");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetNewBrief = () => {
    setSubmittedRecord(null);
    setBrief("");
    setConsent(false);
    setWebsiteHoneypot("");
    setErrors({});
    setSubmitError("");
    formStartedAtRef.current = Date.now();
  };

  const emailAddr = settings.email || STUDIO.email;
  const phone = settings.phone || STUDIO.phone;
  const phoneHref = settings.phoneHref || STUDIO.phoneHref;
  const whatsappUrl = settings.whatsappUrl || STUDIO.whatsappUrl;
  const addressLines =
    settings.addressLines?.length > 0
      ? settings.addressLines
      : STUDIO.addressLines;
  const mapsUrl = settings.googleMapsUrl || STUDIO.googleMapsUrl;

  return (
    <>
      <PageHead
        numeral="07"
        frameCaption="FRAME 07 · DESK"
        breadcrumb="CONTACT"
        hudLabel="CONTACT"
        headlinePrefix="LET'S MAKE YOUR "
        headlineAccent="FILM"
        intro={
          content["contact.subcopy"] ||
          "Tell us what you are producing, your target shoot or delivery window, and which units you need on the slate."
        }
        stats={[
          { label: "DESK RESPONSE", value: "< 24H" },
          { label: "TREATMENT", value: "1 WK" },
          { label: "STUDIO BASE", value: "MUMBAI" },
        ]}
        offsetSeconds={10440}
      />

      <section className="surface-paper py-16 sm:py-24">
        <div className="mx-auto grid w-full max-w-[90rem] gap-12 px-5 sm:px-10 lg:grid-cols-12 lg:px-14">
          {/* Brief Intake Form (Frosted Liquid-Glass Slate Card) */}
          <div className="lg:col-span-7">
            <div className="glass-panel-strong rounded-[6px] p-6 sm:p-10 text-paper">
              <div className="mb-8 flex items-center justify-between border-b border-white/16 pb-5">
                <SectionLabel label="PRODUCTION BRIEF SLATE" tone="ink" />
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-film-amber">
                  CONFIDENTIAL
                </span>
              </div>

              {submittedRecord ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col items-start gap-5 py-4"
                >
                  <div className="inline-flex items-center gap-2.5 text-emerald-300">
                    <CheckCircle2 className="size-6 shrink-0" />
                    <span className="font-display text-3xl text-paper">
                      BRIEF RECEIVED BY PRODUCTION DESK.
                    </span>
                  </div>

                  <p className="font-sans text-sm leading-relaxed text-paper/85">
                    Thank you,{" "}
                    <strong className="text-paper">
                      {submittedRecord.name}
                    </strong>{" "}
                    ({submittedRecord.company}). We logged your{" "}
                    <strong className="text-paper">
                      {submittedRecord.projectType}
                    </strong>{" "}
                    brief and will respond to{" "}
                    <strong className="text-paper">
                      {submittedRecord.email}
                    </strong>{" "}
                    within one business day.
                  </p>

                  <div className="rounded-[2px] border border-white/20 bg-white/[0.06] px-3.5 py-2 font-mono text-xs text-film-amber">
                    REFERENCE ID: {submittedRecord.id}
                  </div>

                  <CinemaButton
                    variant="ghost-dark"
                    size="sm"
                    onClick={handleResetNewBrief}
                  >
                    SEND ANOTHER BRIEF
                  </CinemaButton>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  aria-busy={submitting}
                  className="flex flex-col gap-5"
                >
                  {/* Hidden Honeypot Trap */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                  >
                    <label htmlFor="brief-company-website">
                      Company Website (leave blank)
                    </label>
                    <input
                      id="brief-company-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={websiteHoneypot}
                      onChange={(e) => setWebsiteHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="brief-name"
                        className="type-mono-label text-paper/85"
                      >
                        YOUR NAME *
                      </label>
                      <Input
                        id="brief-name"
                        name="name"
                        autoComplete="name"
                        disabled={submitting}
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          clearFieldError("name");
                        }}
                        placeholder="Your full name"
                        aria-invalid={Boolean(errors.name)}
                      />
                      {errors.name && (
                        <p className="text-xs text-signal-text">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="brief-email"
                        className="type-mono-label text-paper/85"
                      >
                        WORK EMAIL *
                      </label>
                      <Input
                        id="brief-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        disabled={submitting}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearFieldError("email");
                        }}
                        placeholder="you@company.com"
                        aria-invalid={Boolean(errors.email)}
                      />
                      {errors.email && (
                        <p className="text-xs text-signal-text">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="brief-company"
                        className="type-mono-label text-paper/85"
                      >
                        COMPANY / BRAND *
                      </label>
                      <Input
                        id="brief-company"
                        name="company"
                        autoComplete="organization"
                        disabled={submitting}
                        value={company}
                        onChange={(e) => {
                          setCompany(e.target.value);
                          clearFieldError("company");
                        }}
                        placeholder="Brand, Agency, or Platform"
                        aria-invalid={Boolean(errors.company)}
                      />
                      {errors.company && (
                        <p className="text-xs text-signal-text">
                          {errors.company}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="brief-type"
                        className="type-mono-label text-paper/85"
                      >
                        PROJECT TYPE *
                      </label>
                      {categoriesLoading ? (
                        <Skeleton className="h-10 w-full" />
                      ) : (
                        <Select
                          value={projectType}
                          disabled={submitting}
                          onValueChange={(val) => {
                            setProjectType(val);
                            clearFieldError("projectType");
                          }}
                        >
                          <SelectTrigger
                            id="brief-type"
                            aria-label="Project type"
                          >
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Studio Categories</SelectLabel>
                              {projectTypeOptions.map((option) => (
                                <SelectItem key={option} value={option}>
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      )}
                      {errors.projectType && (
                        <p className="text-xs text-signal-text">
                          {errors.projectType}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="brief-budget"
                        className="type-mono-label text-paper/85"
                      >
                        BUDGET RANGE (OPTIONAL)
                      </label>
                      <Select
                        value={budgetRange}
                        disabled={submitting}
                        onValueChange={(val) => {
                          setBudgetRange(val);
                          clearFieldError("budgetRange");
                        }}
                      >
                        <SelectTrigger id="brief-budget">
                          <SelectValue placeholder="Optional — select tier" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Indicative Budget</SelectLabel>
                            <SelectItem value={UNSPECIFIED_BUDGET_VALUE}>
                              Prefer not to specify
                            </SelectItem>
                            {BUDGET_RANGE_OPTIONS.map((b) => (
                              <SelectItem key={b} value={b}>
                                {b}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="brief-timeline"
                        className="type-mono-label text-paper/85"
                      >
                        TIMELINE *
                      </label>
                      <Select
                        value={timeline}
                        disabled={submitting}
                        onValueChange={(val) => {
                          setTimeline(val);
                          clearFieldError("timeline");
                        }}
                      >
                        <SelectTrigger id="brief-timeline">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Target Window</SelectLabel>
                            {TIMELINE_OPTIONS.map((w) => (
                              <SelectItem key={w} value={w}>
                                {w}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="brief-message"
                        className="type-mono-label text-paper/85"
                      >
                        PRODUCTION BRIEF *
                      </label>
                      <span className="font-mono text-[10px] text-paper/75">
                        {brief.trim().length}/6000
                      </span>
                    </div>
                    <Textarea
                      id="brief-message"
                      name="brief"
                      disabled={submitting}
                      value={brief}
                      onChange={(e) => {
                        setBrief(e.target.value);
                        clearFieldError("brief");
                      }}
                      placeholder="Share your creative goal, deliverables, shoot locations, or links to scripts and treatments..."
                      className="min-h-36"
                      aria-invalid={Boolean(errors.brief)}
                    />
                    {errors.brief && (
                      <p className="text-xs text-signal-text">{errors.brief}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-start gap-3 rounded-[2px] border border-white/18 bg-white/[0.06] p-3.5">
                      <Checkbox
                        id="brief-consent"
                        checked={consent}
                        disabled={submitting}
                        onCheckedChange={(checked) => {
                          setConsent(checked === true);
                          clearFieldError("consent");
                        }}
                        className="mt-0.5"
                      />
                      <label
                        htmlFor="brief-consent"
                        className="cursor-pointer font-sans text-xs leading-relaxed text-paper/85"
                      >
                        I consent to Wings Studios India storing and processing
                        my brief to respond to this enquiry in accordance with
                        the{" "}
                        <Link
                          to="/privacy"
                          className="font-medium text-signal-text underline underline-offset-4"
                        >
                          Privacy Policy
                        </Link>
                        . *
                      </label>
                    </div>
                    {errors.consent && (
                      <p className="text-xs text-signal-text">
                        {errors.consent}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-[2px] border border-signal/55 bg-signal/20 p-3.5 text-xs text-paper"
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0 text-signal-text" />
                      <div className="flex flex-col gap-1">
                        <span>{submitError}</span>
                        <span className="text-paper/80">
                          Urgent slate? Email{" "}
                          <a
                            href={`mailto:${emailAddr}`}
                            className="text-paper underline"
                          >
                            {emailAddr}
                          </a>
                          .
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <CinemaButton
                      type="submit"
                      variant="red"
                      size="lg"
                      icon="play"
                      disabled={submitting}
                    >
                      {submitting
                        ? "SENDING BRIEF..."
                        : "SEND PRODUCTION BRIEF"}
                    </CinemaButton>

                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/75">
                      REPLY WITHIN 1 BUSINESS DAY
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Direct Verified Mumbai Studio Coordinates */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div className="glass-panel flex flex-col gap-6 rounded-[6px] p-6 sm:p-8">
              <SectionLabel label="MUMBAI STUDIO COORDINATES" tone="ink" />

              <h2 className="font-display text-4xl sm:text-5xl leading-[0.94] text-paper text-glass-shadow">
                ANDHERI EAST PRODUCTION <span className="text-signal">DESK</span>
                .
              </h2>

              <div className="flex flex-col gap-5">
                <div className="flex items-start gap-4 border-b border-white/16 pb-5">
                  <div className="glass-chip flex size-10 shrink-0 items-center justify-center rounded-[4px] text-paper">
                    <Mail className="size-4" />
                  </div>
                  <div>
                    <span className="type-mono-label text-paper/75 block">
                      EMAIL
                    </span>
                    <a
                      href={`mailto:${emailAddr}`}
                      className="font-sans text-base font-medium text-paper hover:text-signal-text transition-colors"
                    >
                      {emailAddr}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 border-b border-white/16 pb-5">
                  <div className="glass-chip flex size-10 shrink-0 items-center justify-center rounded-[4px] text-paper">
                    <Phone className="size-4" />
                  </div>
                  <div>
                    <span className="type-mono-label text-paper/75 block">
                      PHONE
                    </span>
                    <a
                      href={`tel:${phoneHref}`}
                      className="font-sans text-base font-medium text-paper hover:text-signal-text transition-colors"
                    >
                      {phone}
                    </a>
                  </div>
                </div>

                {whatsappUrl && (
                  <div className="flex items-start gap-4 border-b border-white/16 pb-5">
                    <div className="glass-chip flex size-10 shrink-0 items-center justify-center rounded-[4px] text-paper">
                      <MessageCircle className="size-4" />
                    </div>
                    <div>
                      <span className="type-mono-label text-paper/75 block">
                        WHATSAPP
                      </span>
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-sans text-base font-medium text-paper hover:text-signal-text transition-colors"
                      >
                        <span>Message Production Desk</span>
                        <ArrowUpRight className="size-4 text-signal-text" />
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-4">
                  <div className="glass-chip flex size-10 shrink-0 items-center justify-center rounded-[4px] text-paper">
                    <MapPin className="size-4" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="type-mono-label text-paper/75 block">
                      STUDIO OFFICE
                    </span>
                    <address className="not-italic font-sans text-base leading-relaxed text-paper/85">
                      {addressLines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-signal-text hover:underline"
                    >
                      <span>OPEN IN GOOGLE MAPS</span>
                      <ArrowUpRight className="size-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
