import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Briefcase,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Film,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  ListOrdered,
  LogOut,
  Menu,
  Settings,
  UserCircle,
  Video,
  X,
} from "lucide-react";

import { useAdminAuth } from "../AdminAuthContext";
import { exportAllContentAsJsonBackup } from "../lib/adminApi";
import { Badge, Button, SmartImage, toast } from "@/components/ui";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard, end: true },
  { label: "Landing & Pages", to: "/admin/landing", icon: LayoutTemplate },
  { label: "Founder Profile", to: "/admin/founder", icon: UserCircle },
  { label: "Projects", to: "/admin/projects", icon: Film },
  { label: "Services", to: "/admin/services", icon: Briefcase },
  { label: "Process Steps", to: "/admin/process", icon: ListOrdered },
  { label: "Showreel", to: "/admin/showreel", icon: Video },
  { label: "Categories", to: "/admin/categories", icon: FolderKanban },
  { label: "Site Copy", to: "/admin/content", icon: FileText },
  { label: "Contact & Settings", to: "/admin/settings", icon: Settings },
  { label: "Enquiries Inbox", to: "/admin/enquiries", icon: Inbox },
];

export function AdminLayout() {
  const { user, signOut } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleExportBackup = async () => {
    setExporting(true);
    try {
      await exportAllContentAsJsonBackup();
      toast.success("JSON backup exported", {
        description: "All 10 studio content tables downloaded.",
      });
    } catch (err) {
      toast.error("Backup export failed", {
        description:
          err instanceof Error ? err.message : "Could not export backup.",
      });
    } finally {
      setExporting(false);
    }
  };

  const navContent = (
    <nav aria-label="Admin sections" className="flex flex-col gap-1 p-3">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-sm border px-3 py-2.5 font-sans text-sm font-medium transition-colors duration-micro",
                "outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "border-border-strong bg-accent-muted text-primary"
                  : "border-transparent text-ink-secondary hover:border-border-subtle hover:bg-surface-2 hover:text-foreground",
              )
            }
          >
            <Icon className="size-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-border bg-obsidian-deep lg:flex">
        <div>
          <div className="flex h-16 items-center gap-3 border-b border-border px-4">
            <SmartImage
              src="/assets/logowings.png"
              alt="Wings Studios"
              fit="contain"
              compactPlaceholder
              className="h-8 w-auto"
            />
            <div className="flex flex-col">
              <span className="font-display text-xs font-semibold tracking-[0.08em] uppercase">
                Wings Studios
              </span>
              <span className="font-mono text-[10px] text-primary">
                STUDIO ADMIN
              </span>
            </div>
          </div>
          {navContent}
        </div>

        <div className="flex flex-col gap-2.5 border-t border-border p-4">
          {user?.email && (
            <div className="truncate font-mono text-[11px] text-ink-muted">
              {user.email}
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            asChild
            className="w-full justify-start"
          >
            <a href="/" target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              View Live Website
            </a>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void signOut("manual")}
            className="w-full justify-start"
          >
            <LogOut />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
          className="fixed inset-0 z-modal lg:hidden"
        >
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-xs"
          />
          <div className="fixed inset-y-0 left-0 flex w-72 flex-col justify-between overflow-y-auto border-r border-border-strong bg-obsidian-deep">
            <div>
              <div className="flex h-16 items-center justify-between border-b border-border px-4">
                <span className="font-display text-sm font-semibold uppercase">
                  Studio Admin
                </span>
                <button
                  type="button"
                  aria-label="Close admin menu"
                  onClick={() => setSidebarOpen(false)}
                  className="inline-flex size-8 items-center justify-center rounded-xs border border-border text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              {navContent}
            </div>
            <div className="flex flex-col gap-2 border-t border-border p-4">
              <Button
                variant="outline"
                size="sm"
                asChild
                className="w-full justify-start"
              >
                <a href="/" target="_blank" rel="noopener noreferrer">
                  <ExternalLink />
                  View Live Website
                </a>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void signOut("manual")}
                className="w-full justify-start"
              >
                <LogOut />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-nav flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/92 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open admin menu"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex size-9 items-center justify-center rounded-sm border border-border bg-surface-1 text-foreground lg:hidden"
            >
              <Menu className="size-4" />
            </button>
            <Badge variant="gold" dot>
              Authenticated Admin
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <a href="/?preview=1" target="_blank" rel="noopener noreferrer">
                <Eye />
                Preview Site (Drafts)
              </a>
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              isLoading={exporting}
              onClick={handleExportBackup}
            >
              <Download />
              Export JSON Backup
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void signOut("manual")}
              className="lg:hidden"
            >
              <LogOut />
              Logout
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
