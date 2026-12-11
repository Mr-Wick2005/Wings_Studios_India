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
  Send,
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
import { useSiteContext } from "@/components/layout/PublicLayout";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Container,
  Heading,
  Input,
  Section,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Textarea,
  toast,
} from "@/components/ui";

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

  // Form fields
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

  // Anti-bot honeypot & form start timestamp
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");
  const formStartedAtRef = useRef<number>(Date.now());
  const abortControllerRef = useRef<AbortController | null>(null);

  // Submission UI states
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedRecord, setSubmittedRecord] =
    useState<SubmittedSummary | null>(null);

  useEffect(() => {
    document.title = `Contact — ${settings.studioName}`;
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
        if (!cancelled) {
          setProjectType(GENERAL_PROJECT_TYPE);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCategoriesLoading(false);
        }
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
      projectType: projectType || projectTypeOptions[0] || GENERAL_PROJECT_TYPE,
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
        if (err.fieldErrors) {
          setErrors(err.fieldErrors);
        }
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

  return (
    <>
      <Section spacing="md" tone="gradient" divider="bottom" grain>
        <Container className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <Heading
            as="h1"
            size="display-lg"
            eyebrow={content["contact.eyebrow"]}
            lead={content["contact.subcopy"]}
          >
            {content["contact.headline"] || "Let's Create Together"}
          </Heading>

          {settings.availabilityBadge && (
            <Badge variant="gold" dot className="shrink-0">
              {settings.availabilityBadge}
            </Badge>
          )}
        </Container>
      </Section>

      <Section spacing="md" tone="obsidian">
        <Container className="layout-grid">
          {/* Brief Intake Form */}
          <div className="lg:col-span-7 border-l-2 border-primary pl-4 sm:pl-6">
            <Card variant="framed">
              <CardHeader>
                <CardTitle className="text-xl">Production Brief</CardTitle>
              </CardHeader>
              <CardContent>
                {submittedRecord ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex flex-col items-start gap-5 py-6"
                  >
                    <div className="inline-flex items-center gap-2.5 text-success">
                      <CheckCircle2 className="size-6 shrink-0" />
                      <span className="font-display text-xl font-medium text-foreground">
                        Brief Received by Production Desk
                      </span>
                    </div>

                    <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                      Thank you,{" "}
                      <strong className="text-foreground">
                        {submittedRecord.name}
                      </strong>{" "}
                      (
                      <span className="text-foreground">
                        {submittedRecord.company}
                      </span>
                      ). We have logged your{" "}
                      <strong className="text-foreground">
                        {submittedRecord.projectType}
                      </strong>{" "}
                      brief and will respond to{" "}
                      <strong className="text-foreground">
                        {submittedRecord.email}
                      </strong>{" "}
                      within one business day.
                    </p>

                    <div className="rounded-xs border border-border bg-surface-1 px-3.5 py-2 font-mono text-xs text-ink-muted">
                      Reference ID: {submittedRecord.id}
                    </div>

                    <Button variant="outline" onClick={handleResetNewBrief}>
                      Send Another Brief
                    </Button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    aria-busy={submitting}
                    className="flex flex-col gap-5"
                  >
                    {/* Hidden Honeypot Trap — skipped by screen readers and keyboard Tab */}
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

                    {/* Row 1: Name & Work Email */}
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-name"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Your Name *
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
                          placeholder="Aarav Sharma"
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={
                            errors.name ? "brief-name-err" : undefined
                          }
                        />
                        {errors.name && (
                          <p
                            id="brief-name-err"
                            className="text-xs text-destructive"
                          >
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-email"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Work Email *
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
                          placeholder="producer@brand.com"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={
                            errors.email ? "brief-email-err" : undefined
                          }
                        />
                        {errors.email && (
                          <p
                            id="brief-email-err"
                            className="text-xs text-destructive"
                          >
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 2: Company / Brand & Project Type (from Categories) */}
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-company"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Company / Brand *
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
                          aria-describedby={
                            errors.company ? "brief-company-err" : undefined
                          }
                        />
                        {errors.company && (
                          <p
                            id="brief-company-err"
                            className="text-xs text-destructive"
                          >
                            {errors.company}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-type"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Project Type *
                        </label>
                        {categoriesLoading ? (
                          <Skeleton className="h-10 w-full rounded-sm" />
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
                              aria-invalid={Boolean(errors.projectType)}
                            >
                              <SelectValue placeholder="Select project category" />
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
                          <p className="text-xs text-destructive">
                            {errors.projectType}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 3: Budget Range (Optional) & Timeline */}
                    <div className="grid gap-5 xl:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-budget"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Budget Range{" "}
                          <span className="font-normal text-ink-muted">
                            (optional)
                          </span>
                        </label>
                        <Select
                          value={budgetRange}
                          disabled={submitting}
                          onValueChange={(val) => {
                            setBudgetRange(val);
                            clearFieldError("budgetRange");
                          }}
                        >
                          <SelectTrigger
                            id="brief-budget"
                            aria-label="Budget range (optional)"
                          >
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
                        {errors.budgetRange && (
                          <p className="text-xs text-destructive">
                            {errors.budgetRange}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-timeline"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Timeline *
                        </label>
                        <Select
                          value={timeline}
                          disabled={submitting}
                          onValueChange={(val) => {
                            setTimeline(val);
                            clearFieldError("timeline");
                          }}
                        >
                          <SelectTrigger
                            id="brief-timeline"
                            aria-label="Target timeline"
                            aria-invalid={Boolean(errors.timeline)}
                          >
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
                        {errors.timeline && (
                          <p className="text-xs text-destructive">
                            {errors.timeline}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 4: Production Brief */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="brief-message"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Production Brief *
                        </label>
                        <span className="font-mono text-[11px] text-ink-muted">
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
                        placeholder="Share your creative goal, deliverables, shoot locations, or links to scripts and treatment decks..."
                        className="min-h-36"
                        aria-invalid={Boolean(errors.brief)}
                        aria-describedby={
                          errors.brief ? "brief-msg-err" : undefined
                        }
                      />
                      {errors.brief && (
                        <p
                          id="brief-msg-err"
                          className="text-xs text-destructive"
                        >
                          {errors.brief}
                        </p>
                      )}
                    </div>

                    {/* Row 5: Privacy Consent Checkbox linked to /privacy */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-start gap-3 rounded-sm border border-border bg-surface-1 p-3.5">
                        <Checkbox
                          id="brief-consent"
                          checked={consent}
                          disabled={submitting}
                          aria-invalid={Boolean(errors.consent)}
                          aria-describedby={
                            errors.consent ? "brief-consent-err" : undefined
                          }
                          onCheckedChange={(checked) => {
                            setConsent(checked === true);
                            clearFieldError("consent");
                          }}
                          className="mt-0.5"
                        />
                        <label
                          htmlFor="brief-consent"
                          className="cursor-pointer font-sans text-xs leading-relaxed text-ink-secondary"
                        >
                          I consent to Wings Studios India storing and
                          processing my brief to respond to this enquiry in
                          accordance with the{" "}
                          <Link
                            to="/privacy"
                            className="font-medium text-primary underline underline-offset-4 hover:text-gold-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                          >
                            Privacy Policy
                          </Link>
                          . *
                        </label>
                      </div>
                      {errors.consent && (
                        <p
                          id="brief-consent-err"
                          className="text-xs text-destructive"
                        >
                          {errors.consent}
                        </p>
                      )}
                    </div>

                    {/* Submission Error Banner with Direct Fallback */}
                    {submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-3 rounded-sm border border-destructive/40 bg-destructive-muted p-3.5 text-xs text-destructive"
                      >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        <div className="flex flex-col gap-1">
                          <span className="font-medium">{submitError}</span>
                          {settings.email && (
                            <span className="text-ink-secondary">
                              Urgent slate? Email us directly at{" "}
                              <a
                                href={`mailto:${settings.email}`}
                                className="font-medium text-foreground underline underline-offset-2"
                              >
                                {settings.email}
                              </a>
                              .
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        magnetic
                        isLoading={submitting}
                      >
                        <Send />
                        {submitting ? "Sending Brief..." : "Send Production Brief"}
                      </Button>

                      {content["contact.sla"] && (
                        <span className="font-sans text-xs text-ink-muted">
                          {content["contact.sla"]}
                        </span>
                      )}
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Direct Studio Coordinates */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Card variant="elevated">
              <CardHeader>
                <CardTitle>Mumbai Studio Coordinates</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                {settings.email && (
                  <div className="flex items-start gap-3.5">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-border bg-accent-muted text-primary">
                      <Mail className="size-4" />
                    </div>
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted block">
                        Email
                      </span>
                      <a
                        href={`mailto:${settings.email}`}
                        className="font-sans text-sm font-medium text-foreground hover:text-primary transition-colors"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                )}

                {settings.phone && (
                  <div className="flex items-start gap-3.5">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-border bg-accent-muted text-primary">
                      <Phone className="size-4" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted block">
                        Phone
                      </span>
                      <a
                        href={`tel:${settings.phoneHref}`}
                        className="font-sans text-sm font-medium text-foreground hover:text-primary transition-colors"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                )}

                {settings.whatsappUrl && (
                  <div className="flex items-start gap-3.5">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-border bg-accent-muted text-primary">
                      <MessageCircle className="size-4" />
                    </div>
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted block">
                        WhatsApp
                      </span>
                      <a
                        href={settings.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-sans text-sm font-medium text-foreground hover:text-primary transition-colors"
                      >
                        <span>Message on WhatsApp</span>
                        <ArrowUpRight className="size-3.5 text-primary" />
                      </a>
                    </div>
                  </div>
                )}

                {settings.addressLines.length > 0 && (
                  <div className="flex items-start gap-3.5">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-border bg-accent-muted text-primary">
                      <MapPin className="size-4" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted block">
                        Studio Office
                      </span>
                      <address className="not-italic font-sans text-sm leading-relaxed text-ink-secondary">
                        {settings.addressLines.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))}
                      </address>
                      {settings.googleMapsUrl && (
                        <a
                          href={settings.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-fit items-center gap-1 font-sans text-xs font-medium text-primary hover:text-gold-300 transition-colors"
                        >
                          <span>Open in Google Maps</span>
                          <ArrowUpRight className="size-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </Container>
      </Section>
    </>
  );
}
