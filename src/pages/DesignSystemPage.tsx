import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Film,
  Play,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  Input,
  MediaPlaceholder,
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
  Section,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Skeleton,
  SmartImage,
  Tag,
  Textarea,
  toast,
} from "@/components/ui";

const COLOUR_GROUPS = [
  {
    title: "Obsidian & Studio Surfaces",
    swatches: [
      { name: "Obsidian Deep", token: "--palette-obsidian-deep", value: "#060606", bg: "bg-obsidian-deep" },
      { name: "Background (Obsidian)", token: "--background", value: "#0B0B0B", bg: "bg-background" },
      { name: "Surface 1 (Card)", token: "--surface-1", value: "#121212", bg: "bg-surface-1" },
      { name: "Surface 2 (Elevated)", token: "--surface-2", value: "#181818", bg: "bg-surface-2" },
      { name: "Surface 3 (Active)", token: "--surface-3", value: "#222222", bg: "bg-surface-3" },
    ],
  },
  {
    title: "Anamorphic Gold Scale",
    swatches: [
      { name: "Gold 300 (Highlight)", token: "--palette-gold-300", value: "#E2C478", bg: "bg-gold-300" },
      { name: "Gold 400 (Hover)", token: "--primary-hover", value: "#D4B15F", bg: "bg-gold-400" },
      { name: "Gold 500 (Primary)", token: "--primary", value: "#C9A24D", bg: "bg-primary" },
      { name: "Gold 600 (Pressed)", token: "--primary-active", value: "#A88334", bg: "bg-gold-600" },
      { name: "Gold 700 (Deep Brass)", token: "--palette-gold-700", value: "#7C5E1F", bg: "bg-gold-700" },
    ],
  },
  {
    title: "Ink & Semantic Status",
    swatches: [
      { name: "Foreground (Ink 100)", token: "--foreground", value: "#F5F5F5", bg: "bg-ink-primary" },
      { name: "Secondary Ink", token: "--palette-ink-200", value: "#D0D0D0", bg: "bg-ink-secondary" },
      { name: "Muted Ink", token: "--muted-foreground", value: "#999999", bg: "bg-ink-muted" },
      { name: "Success", token: "--success", value: "#3BA776", bg: "bg-success" },
      { name: "Warning", token: "--warning", value: "#D99B38", bg: "bg-warning" },
      { name: "Destructive", token: "--destructive", value: "#D63B4B", bg: "bg-destructive" },
      { name: "Info", token: "--info", value: "#5D8BB8", bg: "bg-info" },
    ],
  },
];

const FILTER_CATEGORIES = ["All Work", "Series", "Commercials", "Post & VFX", "AI Previs"];

export default function DesignSystemPage() {
  const [selectedFilter, setSelectedFilter] = useState("All Work");
  const [projectType, setProjectType] = useState("commercial");
  const [simulateBrokenImage, setSimulateBrokenImage] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky Workbench Topbar */}
      <header className="sticky top-0 z-nav border-b border-border bg-background/90 backdrop-blur-md">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <SmartImage
              src="/assets/logowings.png"
              alt="Wings Studios India"
              fit="contain"
              compactPlaceholder
              priority
              className="h-8 w-auto"
            />
            <div className="flex items-center gap-2.5">
              <span className="font-display text-sm font-semibold tracking-wide">
                WINGS STUDIOS
              </span>
              <Badge variant="gold" dot>
                Design System · Dev Only
              </Badge>
            </div>
          </div>

          <nav
            aria-label="Design system sections"
            className="hidden xl:flex items-center gap-5 text-xs text-ink-secondary"
          >
            <a href="#colours" className="hover:text-primary transition-colors">Colours</a>
            <a href="#typography" className="hover:text-primary transition-colors">Typography</a>
            <a href="#tokens" className="hover:text-primary transition-colors">Tokens</a>
            <a href="#buttons" className="hover:text-primary transition-colors">Buttons</a>
            <a href="#tags-badges" className="hover:text-primary transition-colors">Tags & Badges</a>
            <a href="#cards" className="hover:text-primary transition-colors">Cards</a>
            <a href="#forms" className="hover:text-primary transition-colors">Forms</a>
            <a href="#overlays" className="hover:text-primary transition-colors">Overlays</a>
            <a href="#media" className="hover:text-primary transition-colors">SmartImage</a>
          </nav>

          <Button variant="ghost" size="sm" asChild>
            <a href="/">
              <ArrowLeft />
              Return to Site
            </a>
          </Button>
        </Container>
      </header>

      <main>
        {/* Hero Intro */}
        <Section spacing="md" tone="gradient" divider="bottom" grain>
          <Container className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-2">
              <Tag variant="gold" mono>TOKENS v1.0</Tag>
              <Tag variant="outline" mono>TAILWIND CSS 4</Tag>
              <Tag variant="outline" mono>SPACE GROTESK + INTER</Tag>
            </div>
            <Heading
              as="h1"
              size="display-xl"
              lead="Foundational tokens, optical surface treatments, accessible Radix primitives, and resilient media frames powering the Wings Studios India rebuild."
            >
              Cinema Optics Design System
            </Heading>
          </Container>
        </Section>

        {/* 1. COLOURS */}
        <Section id="colours" spacing="md" divider="bottom">
          <Container className="flex flex-col gap-10">
            <Heading
              eyebrow="01 · Palette & Surface Hierarchy"
              size="h1"
              lead="Tuned for dark projection environments: deep obsidian surfaces paired with calibrated anamorphic brass-gold accents and high-contrast alabaster typography."
            >
              Colour Tokens
            </Heading>

            <div className="flex flex-col gap-8">
              {COLOUR_GROUPS.map((group) => (
                <div key={group.title} className="flex flex-col gap-3">
                  <h3 className="font-display text-sm font-medium text-ink-secondary">
                    {group.title}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    {group.swatches.map((swatch) => (
                      <div
                        key={swatch.token}
                        className="flex flex-col overflow-hidden rounded-sm border border-border bg-surface-1"
                      >
                        <div className={`h-20 w-full border-b border-border-subtle ${swatch.bg}`} />
                        <div className="flex flex-col gap-1 p-3">
                          <span className="font-display text-xs font-medium text-foreground">
                            {swatch.name}
                          </span>
                          <code className="font-mono text-[11px] text-primary">
                            {swatch.token}
                          </code>
                          <span className="font-mono text-[11px] text-ink-muted">
                            {swatch.value}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </Section>

        {/* 2. TYPOGRAPHY */}
        <Section id="typography" spacing="md" tone="elevated" divider="bottom">
          <Container className="flex flex-col gap-10">
            <Heading
              eyebrow="02 · Self-Hosted Variable Fonts (font-display: swap)"
              size="h1"
              lead="Space Grotesk Variable carries editorial authority across headlines and titles; Inter Variable handles UI controls, metadata, and long-form case study reading."
            >
              Typography Scale
            </Heading>

            <div className="flex flex-col gap-6 rounded-md border border-border bg-background p-6 sm:p-8">
              <div className="grid gap-2 border-b border-border-subtle pb-5">
                <Tag variant="outline" mono className="w-fit">display-xl · Space Grotesk Variable</Tag>
                <Heading as="h2" size="display-xl">Stories Engineered for the Big Frame</Heading>
              </div>
              <div className="grid gap-2 border-b border-border-subtle pb-5">
                <Tag variant="outline" mono className="w-fit">display-lg · Space Grotesk Variable</Tag>
                <Heading as="h2" size="display-lg">End-to-End Film & Digital Production</Heading>
              </div>
              <div className="grid gap-2 border-b border-border-subtle pb-5">
                <Tag variant="outline" mono className="w-fit">h1 · Space Grotesk Variable</Tag>
                <Heading as="h2" size="h1">Lankasur — Mythological Series</Heading>
              </div>
              <div className="grid gap-2 border-b border-border-subtle pb-5">
                <Tag variant="outline" mono className="w-fit">h2 / h3 · Space Grotesk Variable</Tag>
                <Heading as="h3" size="h2">Directorial Craft Meets Optical Previsualization</Heading>
                <Heading as="h4" size="h3" className="text-ink-secondary">
                  01 · Script Breakdown, Lens Scouting & Shot Architecture
                </Heading>
              </div>
              <div className="grid md:grid-cols-2 gap-6 pt-2">
                <div className="flex flex-col gap-2">
                  <Tag variant="outline" mono className="w-fit">Body · Inter Variable (16px / 1.65)</Tag>
                  <p className="font-sans text-base leading-relaxed text-ink-secondary">
                    Based in Andheri East, Mumbai, Wings Studios India unites principal
                    photography, colour grading, VFX compositing, and AI-assisted previsualization
                    under a single disciplined production roof.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Tag variant="outline" mono className="w-fit">Caption & Timecode · Inter + Mono</Tag>
                  <p className="font-sans text-sm leading-relaxed text-muted-foreground">
                    Deliverable spec: 4K DCI Master · 24fps · Rec.709 / P3-D65
                  </p>
                  <code className="font-mono text-xs text-primary">
                    TC 01:00:24:18 // ASPECT 2.39:1 ANAMORPHIC
                  </code>
                </div>
              </div>
            </div>
          </Container>
        </Section>

        {/* 3. SPACING, RADIUS, SHADOWS, Z-INDEX & MOTION TOKENS */}
        <Section id="tokens" spacing="md" divider="bottom">
          <Container className="flex flex-col gap-10">
            <Heading
              eyebrow="03 · Spatial, Elevation & Motion Physics"
              size="h1"
              lead="Every radius, shadow, stacking plane, and easing curve is exposed in src/styles/tokens.css and wired into Tailwind 4."
            >
              Radius, Shadows, Z-Index & Motion
            </Heading>

            <div className="grid lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Radius & Shadows</CardTitle>
                  <CardDescription>Machined optical chamfers & depth</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3">
                  <div className="rounded-xs border border-border bg-surface-2 p-3 text-xs font-mono">rounded-xs (2px)</div>
                  <div className="rounded-sm border border-border bg-surface-2 p-3 text-xs font-mono">rounded-sm (4px)</div>
                  <div className="rounded-md border border-border bg-surface-2 p-3 text-xs font-mono shadow-md">rounded-md + shadow-md</div>
                  <div className="rounded-lg border border-border-strong bg-surface-2 p-3 text-xs font-mono shadow-gold-glow">shadow-gold-glow</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Motion Durations & Easing</CardTitle>
                  <CardDescription>Hover bars to feel each studio curve</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {[
                    { label: "micro · 180ms", cls: "duration-micro ease-standard" },
                    { label: "ui · 360ms", cls: "duration-ui ease-cinematic" },
                    { label: "reveal · 780ms", cls: "duration-reveal ease-cinematic" },
                    { label: "editorial · 1050ms", cls: "duration-editorial ease-editorial" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="group relative overflow-hidden rounded-xs border border-border bg-surface-2 px-3 py-2 cursor-pointer"
                    >
                      <div
                        className={`absolute inset-y-0 left-0 w-1.5 bg-primary group-hover:w-full opacity-25 transition-all ${item.cls}`}
                      />
                      <span className="relative z-raised font-mono text-xs text-foreground">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Z-Index Stacking Plane</CardTitle>
                  <CardDescription>Deterministic layer contract</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {[
                    "z-behind (-1)",
                    "z-base (0)",
                    "z-raised (10)",
                    "z-sticky (30)",
                    "z-nav (40)",
                    "z-overlay (50)",
                    "z-modal (60)",
                    "z-popover (70)",
                    "z-toast (80)",
                    "z-grain (90)",
                  ].map((layer) => (
                    <Tag key={layer} variant="outline" mono>
                      {layer}
                    </Tag>
                  ))}
                </CardContent>
              </Card>
            </div>
          </Container>
        </Section>

        {/* 4. BUTTONS */}
        <Section id="buttons" spacing="md" tone="elevated" divider="bottom">
          <Container className="flex flex-col gap-8">
            <Heading
              eyebrow="04 · Actions & Spring Physics"
              size="h1"
              lead="Primary, ghost, outline, secondary, and destructive actions with optional fine-pointer magnetic pull that automatically respects prefers-reduced-motion."
            >
              Buttons (Primary, Ghost & Magnetic)
            </Heading>

            <Card>
              <CardContent className="flex flex-col gap-6 pt-6">
                <div className="flex flex-wrap items-center gap-4">
                  <Button variant="primary">Primary Action</Button>
                  <Button variant="ghost">Ghost Action</Button>
                  <Button variant="outline">Outline Action</Button>
                  <Button variant="secondary">Secondary Surface</Button>
                  <Button variant="destructive">Destructive</Button>
                  <Button variant="link">Editorial Link</Button>
                </div>

                <div className="flex flex-wrap items-center gap-4 border-t border-border-subtle pt-5">
                  <Button variant="primary" size="lg" magnetic>
                    <Play />
                    Watch Showreel (Magnetic)
                  </Button>
                  <Button variant="outline" size="lg" magnetic>
                    <Sparkles />
                    Start a Brief (Magnetic)
                  </Button>
                  <Button variant="primary" size="sm">
                    Small Action
                  </Button>
                  <Button variant="primary" isLoading>
                    Uploading Reel
                  </Button>
                  <Button variant="primary" disabled>
                    Disabled State
                  </Button>
                </div>
              </CardContent>
            </Card>
          </Container>
        </Section>

        {/* 5. TAGS & BADGES */}
        <Section id="tags-badges" spacing="md" divider="bottom">
          <Container className="flex flex-col gap-8">
            <Heading
              eyebrow="05 · Metadata, Filters & Live Status"
              size="h1"
              lead="Tags classify formats, aspect ratios, and interactive archive filters; Badges surface live production availability and pipeline statuses."
            >
              Tags & Badges
            </Heading>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tags & Interactive Filter Pills</CardTitle>
                  <CardDescription>Click filter tags to test pressed state</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-wrap gap-2">
                    <Tag variant="gold">Featured Case Study</Tag>
                    <Tag variant="muted">Pre-Production</Tag>
                    <Tag variant="outline" mono>2.39:1 SCOPE</Tag>
                    <Tag variant="outline" mono>01:45</Tag>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-4">
                    {FILTER_CATEGORIES.map((category) => (
                      <Tag
                        key={category}
                        variant="interactive"
                        selected={selectedFilter === category}
                        onClick={() => setSelectedFilter(category)}
                      >
                        {category}
                      </Tag>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Semantic Badges</CardTitle>
                  <CardDescription>Studio availability and admin workflow states</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="gold" dot>Booking Q1/Q2 Productions</Badge>
                  <Badge variant="default">Featured</Badge>
                  <Badge variant="secondary">Draft</Badge>
                  <Badge variant="outline">Mumbai</Badge>
                  <Badge variant="success" dot>Published</Badge>
                  <Badge variant="warning" dot>In Review</Badge>
                  <Badge variant="destructive">Archived</Badge>
                  <Badge variant="info">AI Previs</Badge>
                </CardContent>
              </Card>
            </div>
          </Container>
        </Section>

        {/* 6. CARDS */}
        <Section id="cards" spacing="md" tone="elevated" divider="bottom">
          <Container className="flex flex-col gap-8">
            <Heading
              eyebrow="06 · Surface Containers"
              size="h1"
              lead="Four card treatments from quiet metadata containers to optical corner-framed feature slates."
            >
              Cards, Container & Section
            </Heading>

            <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
              <Card variant="default">
                <CardHeader>
                  <CardTitle>Default Card</CardTitle>
                  <CardDescription>Standard surface-1 slate</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-ink-secondary">
                  Clean hairline border for structured metadata, credits, and studio specs.
                </CardContent>
              </Card>

              <Card variant="elevated">
                <CardHeader>
                  <CardTitle>Elevated Card</CardTitle>
                  <CardDescription>Raised surface-2 layer</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-ink-secondary">
                  Used when nesting callouts inside already-elevated sections.
                </CardContent>
              </Card>

              <Card variant="interactive">
                <CardHeader>
                  <CardTitle>Interactive Card</CardTitle>
                  <CardDescription>Hover optical gold rim</CardDescription>
                  <CardAction>
                    <Film className="size-4 text-primary" />
                  </CardAction>
                </CardHeader>
                <CardContent className="text-sm text-ink-secondary">
                  Transitions border and ambient glow smoothly on pointer hover.
                </CardContent>
              </Card>

              <Card variant="framed">
                <CardHeader>
                  <CardTitle>Framed Cinema Slate</CardTitle>
                  <CardDescription>Optical corner registration marks</CardDescription>
                  <CardAction>
                    <Wand2 className="size-4 text-primary" />
                  </CardAction>
                </CardHeader>
                <CardContent className="text-sm text-ink-secondary">
                  Reserved for flagship callouts, showreel frames, and briefs.
                </CardContent>
                <CardFooter>
                  <Tag variant="gold" mono>GATE 01</Tag>
                </CardFooter>
              </Card>
            </div>
          </Container>
        </Section>

        {/* 7. FORM CONTROLS */}
        <Section id="forms" spacing="md" divider="bottom">
          <Container className="flex flex-col gap-8">
            <Heading
              eyebrow="07 · Production Brief Controls"
              size="h1"
              lead="Accessible Input, Textarea, and Radix Select controls with keyboard navigation, clear focus rings, and validation states."
            >
              Input, Textarea & Select
            </Heading>

            <Card variant="framed">
              <CardContent className="grid md:grid-cols-2 gap-6 pt-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="ds-name" className="text-xs font-medium text-foreground">
                      Executive Producer / Client Name
                    </label>
                    <Input id="ds-name" placeholder="Aarav Mehta" />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="ds-format" className="text-xs font-medium text-foreground">
                      Production Format (Radix Select)
                    </label>
                    <Select value={projectType} onValueChange={setProjectType}>
                      <SelectTrigger id="ds-format" aria-label="Production Format">
                        <SelectValue placeholder="Choose production format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Production Capabilities</SelectLabel>
                          <SelectItem value="commercial">Commercial / Brand Film</SelectItem>
                          <SelectItem value="series">OTT Series / Long-Form</SelectItem>
                          <SelectItem value="post-vfx">Post-Production, Grade & VFX</SelectItem>
                          <SelectItem value="ai-previs">AI Storyboarding & Previs</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="ds-invalid" className="text-xs font-medium text-destructive">
                      Invalid Email State (aria-invalid)
                    </label>
                    <Input
                      id="ds-invalid"
                      aria-invalid="true"
                      defaultValue="producer@incomplete-domain"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="ds-brief" className="text-xs font-medium text-foreground">
                      Script Summary or Campaign Treatment
                    </label>
                    <Textarea
                      id="ds-brief"
                      placeholder="Share shoot window, target deliverables, or deck link..."
                      className="min-h-[148px]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="ds-disabled" className="text-xs font-medium text-ink-muted">
                      Disabled Input
                    </label>
                    <Input id="ds-disabled" disabled value="Locked timecode reference" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Container>
        </Section>

        {/* 8. OVERLAYS & FEEDBACK */}
        <Section id="overlays" spacing="md" tone="elevated" divider="bottom">
          <Container className="flex flex-col gap-8">
            <Heading
              eyebrow="08 · Dialogs, Notifications & Loading States"
              size="h1"
              lead="Focus-trapped Radix Modal (including cinema widescreen mode), Sonner Toast feedback, and obsidian-shimmer Skeletons."
            >
              Modal, Toast & Skeleton
            </Heading>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Modal & Toast Triggers</CardTitle>
                  <CardDescription>Interactive overlay and toast verification</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-wrap gap-3">
                    <Modal>
                      <ModalTrigger asChild>
                        <Button variant="primary">Open Standard Modal</Button>
                      </ModalTrigger>
                      <ModalContent size="md">
                        <ModalHeader>
                          <ModalTitle>Commission a Production Brief</ModalTitle>
                          <ModalDescription>
                            Keyboard focus is trapped cleanly inside this dialog; press Escape to close.
                          </ModalDescription>
                        </ModalHeader>
                        <ModalBody>
                          Our Mumbai production desk reviews incoming scripts, storyboards,
                          and commercial treatments within 24 hours.
                        </ModalBody>
                        <ModalFooter>
                          <ModalClose asChild>
                            <Button variant="ghost">Cancel</Button>
                          </ModalClose>
                          <ModalClose asChild>
                            <Button
                              variant="primary"
                              onClick={() =>
                                toast.success("Brief template ready", {
                                  description: "Proceed to /contact when pages launch.",
                                })
                              }
                            >
                              Confirm
                            </Button>
                          </ModalClose>
                        </ModalFooter>
                      </ModalContent>
                    </Modal>

                    <Modal>
                      <ModalTrigger asChild>
                        <Button variant="outline">
                          <Play />
                          Open Cinema Modal
                        </Button>
                      </ModalTrigger>
                      <ModalContent size="cinema">
                        <ModalHeader className="px-2 pt-1">
                          <ModalTitle>Wings Studios India — 2026 Showreel Stage</ModalTitle>
                          <ModalDescription>2.39:1 Widescreen Theater Container</ModalDescription>
                        </ModalHeader>
                        <MediaPlaceholder
                          aspectRatio="2.39/1"
                          label="Master Showreel Stream Slot (VID-HERO-01)"
                        />
                      </ModalContent>
                    </Modal>
                  </div>

                  <div className="flex flex-wrap gap-2.5 border-t border-border-subtle pt-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        toast.success("Project published", {
                          description: "Lankasur case study is now live.",
                        })
                      }
                    >
                      <CheckCircle2 />
                      Success Toast
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        toast.info("Previs render queued", {
                          description: "Estimated completion in 40 seconds.",
                        })
                      }
                    >
                      Info Toast
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        toast.warning("Aspect ratio check", {
                          description: "Uploaded still is 4:3; recommended 16:9.",
                        })
                      }
                    >
                      Warning Toast
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        toast.error("Upload interrupted", {
                          description: "Check network connection and retry.",
                        })
                      }
                    >
                      Error Toast
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Skeleton Loading Composition</CardTitle>
                  <CardDescription>Subtle warm-gold sweep on dark surface-2</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <Skeleton className="aspect-video w-full" />
                  <div className="flex items-center justify-between gap-4">
                    <Skeleton className="h-5 w-44" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-3/4" />
                </CardContent>
              </Card>
            </div>
          </Container>
        </Section>

        {/* 9. SMARTIMAGE & MEDIAPLACEHOLDER */}
        <Section id="media" spacing="md">
          <Container className="flex flex-col gap-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Heading
                eyebrow="09 · Resilient Cinema Framing"
                size="h1"
                lead="SmartImage renders the real asset when valid, and automatically falls back to MediaPlaceholder (film-grain + optical viewfinder ticks) when a URL is empty or fails to load."
              >
                SmartImage & MediaPlaceholder
              </Heading>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSimulateBrokenImage((prev) => !prev)}
              >
                {simulateBrokenImage
                  ? "Restore Valid Image URL"
                  : "Simulate Broken URL on Card 1"}
              </Button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>1. SmartImage (Live Asset)</CardTitle>
                  <CardDescription>
                    {simulateBrokenImage
                      ? "Broken URL -> automatic fallback"
                      : "/assets/lankasur.jpg (16:9)"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SmartImage
                    src={
                      simulateBrokenImage
                        ? "/assets/non-existent-file-404.jpg"
                        : "/assets/lankasur.jpg"
                    }
                    alt="Lankasur Series Key Art"
                    aspectRatio="16/9"
                    wrapperClassName="rounded-sm border border-border"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>2. SmartImage (Empty URL)</CardTitle>
                  <CardDescription>src=&quot;&quot; renders MediaPlaceholder</CardDescription>
                </CardHeader>
                <CardContent>
                  <SmartImage
                    src=""
                    alt="Upcoming Commercial Frame"
                    aspectRatio="16/9"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>3. SmartImage (Broken 404 URL)</CardTitle>
                  <CardDescription>onError caught gracefully</CardDescription>
                </CardHeader>
                <CardContent>
                  <SmartImage
                    src="/assets/missing-frame-001.webp"
                    alt="Missing VFX Breakdown Plate"
                    aspectRatio="16/9"
                    placeholderLabel="VFX plate coming soon"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Aspect Ratio Matrix */}
            <div className="grid sm:grid-cols-3 gap-6 pt-2">
              <div className="flex flex-col gap-2">
                <Tag variant="outline" mono className="w-fit">2.39/1 Anamorphic Scope</Tag>
                <MediaPlaceholder aspectRatio="2.39/1" label="Anamorphic frame coming soon" />
              </div>
              <div className="flex flex-col gap-2">
                <Tag variant="outline" mono className="w-fit">4/3 Editorial Breakdown</Tag>
                <MediaPlaceholder aspectRatio="4/3" label="Storyboard frame coming soon" />
              </div>
              <div className="flex flex-col gap-2 max-w-[240px]">
                <Tag variant="outline" mono className="w-fit">4/5 Portrait Slate</Tag>
                <MediaPlaceholder aspectRatio="4/5" label="Portrait coming soon" />
              </div>
            </div>
          </Container>
        </Section>
      </main>
    </div>
  );
}
