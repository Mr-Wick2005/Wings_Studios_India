import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";

import { submitEnquiry } from "@/lib/content";
import type { Enquiry } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
  Textarea,
  toast,
} from "@/components/ui";

const PROJECT_TYPES = [
  "Commercial / Brand Film",
  "Series / Episodic Production",
  "Post-Production & VFX",
  "AI Storyboarding & Previs",
  "Full Turnkey Production",
];

const BUDGET_RANGES = [
  "To be scoped with producer",
  "Under ₹5L (Previs / Edit / Post)",
  "₹5L – ₹20L (Digital Commercial)",
  "₹20L – ₹75L (Campaign / Multi-Day Shoot)",
  "₹75L+ (Series / Multi-Film Slate)",
];

const TIMELINES = [
  "Immediate (Within 2–4 weeks)",
  "Next Quarter (1–3 months)",
  "In Development / Script Stage",
  "Flexible Schedule",
];

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

export default function ContactPage() {
  const { settings, content } = useSiteContext();
  const [searchParams] = useSearchParams();

  const preselectedService = searchParams.get("service") || searchParams.get("type") || "";
  const referencedProject = searchParams.get("project") || "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState(() => {
    if (preselectedService) {
      const matched = PROJECT_TYPES.find((t) =>
        t.toLowerCase().includes(preselectedService.toLowerCase().slice(0, 6)),
      );
      return matched || PROJECT_TYPES[0];
    }
    return PROJECT_TYPES[0];
  });
  const [budgetRange, setBudgetRange] = useState(BUDGET_RANGES[0]);
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [message, setMessage] = useState(() =>
    referencedProject
      ? `Interested in commissioning a production similar to "${referencedProject}". `
      : preselectedService
        ? `Enquiring regarding ${preselectedService}. `
        : "",
  );

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedRecord, setSubmittedRecord] = useState<Enquiry | null>(null);

  useEffect(() => {
    document.title = `Contact — ${settings.studioName}`;
  }, [settings.studioName]);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!name.trim()) {
      next.name = "Enter your name so our producer knows whom to address.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid work or personal email address.";
    }
    if (message.trim().length < 12) {
      next.message =
        "Share at least a short note on your project, format, or target timeline.";
    }
    return next;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError("");
    const validation = validate();
    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitEnquiry({
        name,
        email,
        phone,
        company,
        projectType,
        budgetRange,
        timeline,
        message,
      });
      setSubmittedRecord(created);
      toast.success("Production brief received", {
        description: "Our Mumbai production desk will reply within 24 hours.",
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not send your brief right now. Please try again or email us directly.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetNewBrief = () => {
    setSubmittedRecord(null);
    setMessage("");
    setErrors({});
    setSubmitError("");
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
        <Container className="grid gap-10 lg:grid-cols-12">
          {/* Brief Intake Form */}
          <div className="lg:col-span-7">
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
                      <CheckCircle2 className="size-6" />
                      <span className="font-display text-xl font-medium text-foreground">
                        Brief Logged ({submittedRecord.id})
                      </span>
                    </div>
                    <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                      Thank you, <strong className="text-foreground">{submittedRecord.name}</strong>.
                      We have recorded your <strong className="text-foreground">{submittedRecord.projectType}</strong> enquiry
                      and will respond to <strong className="text-foreground">{submittedRecord.email}</strong> within
                      one business day.
                    </p>
                    <Button variant="outline" onClick={handleResetNewBrief}>
                      Send Another Brief
                    </Button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex flex-col gap-5"
                  >
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-name"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Your Name *
                        </label>
                        <Input
                          id="brief-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Aarav Sharma"
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? "brief-name-err" : undefined}
                        />
                        {errors.name && (
                          <p id="brief-name-err" className="text-xs text-destructive">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-email"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Email Address *
                        </label>
                        <Input
                          id="brief-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="producer@agency.com"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? "brief-email-err" : undefined}
                        />
                        {errors.email && (
                          <p id="brief-email-err" className="text-xs text-destructive">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-phone"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Phone / WhatsApp
                        </label>
                        <Input
                          id="brief-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98XXXXXXXX"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-company"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Company / Agency
                        </label>
                        <Input
                          id="brief-company"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Brand or Production Company"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-type"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Format
                        </label>
                        <Select value={projectType} onValueChange={setProjectType}>
                          <SelectTrigger id="brief-type" aria-label="Production format">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Format</SelectLabel>
                              {PROJECT_TYPES.map((t) => (
                                <SelectItem key={t} value={t}>
                                  {t}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="brief-budget"
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Indicative Budget
                        </label>
                        <Select value={budgetRange} onValueChange={setBudgetRange}>
                          <SelectTrigger id="brief-budget" aria-label="Indicative budget">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Budget Tier</SelectLabel>
                              {BUDGET_RANGES.map((b) => (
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
                          className="font-sans text-xs font-medium text-foreground"
                        >
                          Target Window
                        </label>
                        <Select value={timeline} onValueChange={setTimeline}>
                          <SelectTrigger id="brief-timeline" aria-label="Target timeline">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Timeline</SelectLabel>
                              {TIMELINES.map((w) => (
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
                      <label
                        htmlFor="brief-message"
                        className="font-sans text-xs font-medium text-foreground"
                      >
                        Project Summary, Script Note, or Deck Link *
                      </label>
                      <Textarea
                        id="brief-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share shoot locations, deliverables, or links to creative decks..."
                        className="min-h-36"
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? "brief-msg-err" : undefined}
                      />
                      {errors.message && (
                        <p id="brief-msg-err" className="text-xs text-destructive">
                          {errors.message}
                        </p>
                      )}
                    </div>

                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-sm border border-destructive/40 bg-destructive-muted p-3.5 text-xs text-destructive"
                      >
                        {submitError}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        magnetic
                        isLoading={submitting}
                      >
                        <Send />
                        Send Production Brief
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
                    <div>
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
