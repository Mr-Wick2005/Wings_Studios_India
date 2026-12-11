import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Download, Mail, Phone, RotateCcw, Save, Trash2 } from "lucide-react";

import {
  deleteTableRow,
  exportEnquiriesToCsv,
  requireSupabase,
  type AdminEnquiryRow,
} from "../lib/adminApi";
import { ConfirmDeleteModal } from "../components/ConfirmDeleteModal";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Heading,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Tag,
  Textarea,
  toast,
} from "@/components/ui";
import { cn } from "@/lib/utils";

type ReviewStatus = AdminEnquiryRow["review_status"];
type FilterTab = "all" | ReviewStatus;

const STATUS_LABELS: Record<ReviewStatus, string> = {
  new: "New",
  contacted: "Handled",
  in_discussion: "In Discussion",
  archived: "Archived",
};

const STATUS_BADGE_VARIANT: Record<
  ReviewStatus,
  "gold" | "success" | "secondary" | "outline"
> = {
  new: "gold",
  contacted: "success",
  in_discussion: "secondary",
  archived: "outline",
};

export default function EnquiriesScreen() {
  const [items, setItems] = useState<AdminEnquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminEnquiryRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);

      const list = (data ?? []) as AdminEnquiryRow[];
      setItems(list);
      setSelectedId((prev) => {
        if (prev && list.some((r) => r.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    } catch (err) {
      toast.error("Failed to load enquiries", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Enquiries Inbox — Studio Admin";
    void fetchRows();
  }, [fetchRows]);

  const filteredItems = useMemo(() => {
    if (activeFilter === "all") return items;
    return items.filter((item) => item.review_status === activeFilter);
  }, [activeFilter, items]);

  const selectedEnquiry = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId],
  );

  useEffect(() => {
    setNotesDraft(selectedEnquiry?.internal_notes ?? "");
  }, [selectedEnquiry]);

  const updateReviewStatus = async (
    row: AdminEnquiryRow,
    nextStatus: ReviewStatus,
  ) => {
    try {
      const client = requireSupabase();
      const { error } = await client
        .from("enquiries")
        .update({ review_status: nextStatus })
        .eq("id", row.id);
      if (error) throw new Error(error.message);

      setItems((prev) =>
        prev.map((item) =>
          item.id === row.id ? { ...item, review_status: nextStatus } : item,
        ),
      );
      toast.success(`Enquiry marked as ${STATUS_LABELS[nextStatus]}`);
    } catch (err) {
      toast.error("Could not update enquiry status", {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedEnquiry) return;
    setSavingNotes(true);
    try {
      const client = requireSupabase();
      const { error } = await client
        .from("enquiries")
        .update({ internal_notes: notesDraft })
        .eq("id", selectedEnquiry.id);
      if (error) throw new Error(error.message);

      setItems((prev) =>
        prev.map((item) =>
          item.id === selectedEnquiry.id
            ? { ...item, internal_notes: notesDraft }
            : item,
        ),
      );
      toast.success("Internal producer notes saved");
    } catch (err) {
      toast.error("Failed to save notes", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTableRow("enquiries", deleteTarget.id);
      toast.success("Enquiry deleted");
      setDeleteTarget(null);
      await fetchRows();
    } catch (err) {
      toast.error("Delete failed", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  const countsByStatus = useMemo(() => {
    return {
      all: items.length,
      new: items.filter((i) => i.review_status === "new").length,
      contacted: items.filter((i) => i.review_status === "contacted").length,
      in_discussion: items.filter((i) => i.review_status === "in_discussion")
        .length,
      archived: items.filter((i) => i.review_status === "archived").length,
    };
  }, [items]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          as="h1"
          size="h1"
          eyebrow="Production Desk"
          lead="Review incoming project briefs, mark handled, log producer notes, or export CSV."
        >
          Enquiries Inbox
        </Heading>

        <Button
          type="button"
          variant="secondary"
          disabled={items.length === 0}
          onClick={() => {
            exportEnquiriesToCsv(filteredItems);
            toast.success("Enquiries CSV exported", {
              description: `${filteredItems.length} row(s) downloaded.`,
            });
          }}
        >
          <Download />
          Export CSV ({filteredItems.length})
        </Button>
      </div>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter enquiries by status"
        className="flex flex-wrap items-center gap-2"
      >
        {(
          [
            ["all", `All (${countsByStatus.all})`],
            ["new", `New (${countsByStatus.new})`],
            ["contacted", `Handled (${countsByStatus.contacted})`],
            ["in_discussion", `In Discussion (${countsByStatus.in_discussion})`],
            ["archived", `Archived (${countsByStatus.archived})`],
          ] as const
        ).map(([tab, label]) => {
          const active = activeFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveFilter(tab)}
              className={cn(
                "rounded-sm border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "border-primary bg-accent-muted text-primary"
                  : "border-border bg-surface-1 text-ink-secondary hover:border-border-strong hover:text-foreground",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-72 lg:col-span-5" />
          <Skeleton className="h-72 lg:col-span-7" />
        </div>
      ) : filteredItems.length === 0 ? (
        <Card className="p-10 text-center font-sans text-sm text-ink-muted">
          No enquiries in this view.
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12 items-start">
          {/* Left Column: Inbox List */}
          <div className="flex flex-col gap-2.5 lg:col-span-5">
            {filteredItems.map((enquiry) => {
              const isSelected = enquiry.id === selectedEnquiry?.id;
              return (
                <button
                  key={enquiry.id}
                  type="button"
                  onClick={() => setSelectedId(enquiry.id)}
                  className={cn(
                    "flex flex-col gap-2 rounded-sm border p-4 text-left transition-colors cursor-pointer",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "border-primary bg-surface-2"
                      : "border-border bg-surface-1 hover:border-border-strong",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-foreground truncate">
                      {enquiry.name}
                    </span>
                    <Badge
                      variant={STATUS_BADGE_VARIANT[enquiry.review_status]}
                      dot
                    >
                      {STATUS_LABELS[enquiry.review_status]}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Tag variant="outline" mono>
                      {enquiry.project_type}
                    </Tag>
                    {enquiry.company && (
                      <span className="font-sans text-xs text-ink-secondary truncate">
                        · {enquiry.company}
                      </span>
                    )}
                  </div>

                  <p className="font-sans text-xs text-ink-muted line-clamp-2">
                    {enquiry.message}
                  </p>

                  <span className="font-mono text-[10px] text-ink-muted">
                    {new Date(enquiry.created_at).toLocaleString()}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Column: Detail Reader & Actions */}
          <div className="lg:col-span-7">
            {selectedEnquiry ? (
              <Card variant="framed">
                <CardHeader className="flex flex-col gap-3 border-b border-border pb-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-xl">
                        {selectedEnquiry.name}
                      </CardTitle>
                      <p className="font-mono text-xs text-ink-muted mt-1">
                        Received{" "}
                        {new Date(selectedEnquiry.created_at).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {selectedEnquiry.review_status === "new" ? (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            void updateReviewStatus(selectedEnquiry, "contacted")
                          }
                        >
                          <CheckCircle2 />
                          Mark Handled
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            void updateReviewStatus(selectedEnquiry, "new")
                          }
                        >
                          <RotateCcw />
                          Reopen as New
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(selectedEnquiry)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 />
                        Delete
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                    <a
                      href={`mailto:${selectedEnquiry.email}`}
                      className="inline-flex items-center gap-1.5 text-primary hover:underline"
                    >
                      <Mail className="size-3.5" />
                      {selectedEnquiry.email}
                    </a>
                    {selectedEnquiry.phone && (
                      <a
                        href={`tel:${selectedEnquiry.phone}`}
                        className="inline-flex items-center gap-1.5 text-ink-secondary hover:text-foreground"
                      >
                        <Phone className="size-3.5" />
                        {selectedEnquiry.phone}
                      </a>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-5 pt-5">
                  <div className="grid gap-3 sm:grid-cols-2 rounded-xs border border-border bg-surface-1 p-3.5 text-xs">
                    <div>
                      <span className="text-ink-muted block">Project Type</span>
                      <span className="font-medium text-foreground">
                        {selectedEnquiry.project_type}
                      </span>
                    </div>
                    <div>
                      <span className="text-ink-muted block">Company / Brand</span>
                      <span className="font-medium text-foreground">
                        {selectedEnquiry.company || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-ink-muted block">Budget Range</span>
                      <span className="font-medium text-foreground">
                        {selectedEnquiry.budget_range || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-ink-muted block">Target Timeline</span>
                      <span className="font-medium text-foreground">
                        {selectedEnquiry.timeline || "—"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      Brief / Message
                    </span>
                    <div className="rounded-xs border border-border bg-obsidian-deep p-4 font-sans text-sm leading-relaxed text-foreground whitespace-pre-wrap">
                      {selectedEnquiry.message}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 items-end">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium text-foreground">
                        Workflow Status
                      </label>
                      <Select
                        value={selectedEnquiry.review_status}
                        onValueChange={(v) =>
                          void updateReviewStatus(
                            selectedEnquiry,
                            v as ReviewStatus,
                          )
                        }
                      >
                        <SelectTrigger aria-label="Workflow status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New (Unread)</SelectItem>
                          <SelectItem value="contacted">
                            Handled / Contacted
                          </SelectItem>
                          <SelectItem value="in_discussion">
                            In Discussion
                          </SelectItem>
                          <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-medium text-foreground">
                      Internal Producer Notes (private to admin)
                    </label>
                    <Textarea
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Log call notes, quote dates, or follow-up actions..."
                      className="min-h-24"
                    />
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        isLoading={savingNotes}
                        onClick={() => void handleSaveNotes()}
                      >
                        <Save />
                        Save Notes
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="p-8 text-center font-sans text-sm text-ink-muted">
                Select an enquiry on the left to inspect its full production brief.
              </Card>
            )}
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Enquiry"
        itemName={
          deleteTarget ? `${deleteTarget.name} (${deleteTarget.email})` : ""
        }
        isDeleting={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
