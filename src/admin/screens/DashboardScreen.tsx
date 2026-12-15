import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  Film,
  Inbox,
  LayoutTemplate,
  Plus,
  Settings,
  UserCircle,
  Video,
} from "lucide-react";

import {
  fetchDashboardOverview,
  type AdminEnquiryRow,
  type DashboardCounts,
} from "../lib/adminApi";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Heading,
  Skeleton,
  toast,
} from "@/components/ui";

export default function DashboardScreen() {
  const [counts, setCounts] = useState<DashboardCounts | null>(null);
  const [recentEnquiries, setRecentEnquiries] = useState<AdminEnquiryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Dashboard — Studio Admin";
    fetchDashboardOverview()
      .then((res) => {
        setCounts(res.counts);
        setRecentEnquiries(res.recentEnquiries);
      })
      .catch((err) => {
        toast.error("Failed to load dashboard overview", {
          description: err instanceof Error ? err.message : undefined,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          as="h1"
          size="h1"
          eyebrow="Studio Command Center"
          lead="Edit every text, photo, video, founder detail, project slate, and contact coordinate across the website."
        >
          Dashboard
        </Heading>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="primary" size="sm" asChild>
            <Link to="/admin/projects?new=1">
              <Plus />
              New Project
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href="/work?preview=1" target="_blank" rel="noopener noreferrer">
              <Eye />
              Preview Work (Drafts)
            </a>
          </Button>
        </div>
      </div>

      {/* KPI Summary Grid */}
      {loading || !counts ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Projects</CardDescription>
              <CardTitle className="text-3xl font-semibold text-foreground">
                {counts.totalProjects}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-ink-muted">
              Across all categories
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Published Live</CardDescription>
              <CardTitle className="text-3xl font-semibold text-success">
                {counts.publishedProjects}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-ink-muted">
              Visible on public /work
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Private Drafts</CardDescription>
              <CardTitle className="text-3xl font-semibold text-warning">
                {counts.draftProjects}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-ink-muted">
              Admin-only previewable
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>New Enquiries</CardDescription>
              <CardTitle className="text-3xl font-semibold text-primary">
                {counts.newEnquiries}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-ink-muted">
              {counts.totalEnquiries} total logged briefs
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            label: "Landing & Page Sections",
            desc: "Hero photo/video, Reel, Credits, Stats, About, Journal & CTA",
            to: "/admin/landing",
            icon: LayoutTemplate,
          },
          {
            label: "Founder Profile",
            desc: "Update Founder portrait (left) and biography text (right)",
            to: "/admin/founder",
            icon: UserCircle,
          },
          {
            label: "Projects & Case Studies",
            desc: "Upload stills & MP4 videos, reorder, publish",
            to: "/admin/projects",
            icon: Film,
          },
          {
            label: "Showreel Stage",
            desc: "Upload master showreel video & poster frame",
            to: "/admin/showreel",
            icon: Video,
          },
          {
            label: "Contact & Brand Settings",
            desc: "Phones, email, address, logo, socials & SEO",
            to: "/admin/settings",
            icon: Settings,
          },
          {
            label: "Enquiries Inbox",
            desc: "Review incoming production briefs from /contact",
            to: "/admin/enquiries",
            icon: Inbox,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.to} variant="interactive" className="p-0">
              <Link
                to={item.to}
                className="flex h-full flex-col justify-between gap-4 p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center justify-between">
                  <Icon className="size-5 text-primary" />
                  <ArrowRight className="size-4 text-ink-muted" />
                </div>
                <div>
                  <h2 className="font-display text-base font-medium text-foreground">
                    {item.label}
                  </h2>
                  <p className="mt-1 font-sans text-xs text-ink-muted">
                    {item.desc}
                  </p>
                </div>
              </Link>
            </Card>
          );
        })}
      </div>

      {/* Recent Enquiries */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Enquiries</CardTitle>
            <CardDescription>Latest briefs submitted via /contact</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/admin/enquiries">
              <Inbox />
              Open Inbox
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentEnquiries.length === 0 ? (
            <p className="py-6 text-center font-sans text-sm text-ink-muted">
              No enquiries received yet.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-border-subtle">
              {recentEnquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-medium text-foreground">
                        {enq.name}
                      </span>
                      <Badge
                        variant={
                          enq.review_status === "new" ? "gold" : "secondary"
                        }
                      >
                        {enq.review_status}
                      </Badge>
                    </div>
                    <p className="max-w-xl truncate font-sans text-xs text-ink-muted">
                      {enq.project_type} · {enq.email} — {enq.message}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-ink-muted">
                    {new Date(enq.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
