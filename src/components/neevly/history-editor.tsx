import { useRef } from "react";
import { CalendarClock, Eye, FileText, Paperclip, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  isAcceptedReport,
  LIMITS,
  newHistoryEntry,
  REPORT_ACCEPT,
  REPORTS_PER_ENTRY,
  uid,
  type HistoryEntry,
} from "@/lib/neevly/model";
import { reportFiles } from "@/lib/neevly/storage";

const input = "h-10 border-espresso/25 bg-alabaster";

function sizeLabel(n: number) {
  return n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

export async function openReport(id: string) {
  // Open the tab synchronously so pop-up blockers allow it, then point it at the file.
  const win = window.open("", "_blank");
  const blob = await reportFiles.load(id).catch(() => null);
  if (!blob) {
    win?.close();
    toast.error("That report isn't on this device any more.");
    return;
  }
  const url = URL.createObjectURL(blob);
  if (win) win.location.href = url;
  else window.location.href = url;
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function EntryRow({
  entry: h,
  index: i,
  onChange,
  onRemove,
}: {
  entry: HistoryEntry;
  index: number;
  onChange: (h: HistoryEntry) => void;
  onRemove: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<HistoryEntry>) => onChange({ ...h, ...patch });

  async function attach(files: FileList | null) {
    if (fileRef.current) fileRef.current.value = "";
    if (!files?.length) return;
    const room = REPORTS_PER_ENTRY - h.reports.length;
    const added = [];
    for (const f of Array.from(files).slice(0, room)) {
      if (!isAcceptedReport(f.type, f.size)) {
        toast.error(`${f.name}: use a PDF or photo up to 8 MB.`);
        continue;
      }
      const id = uid();
      try {
        await reportFiles.save(id, f);
        added.push({ id, name: f.name.slice(0, 120), type: f.type, size: f.size });
      } catch {
        toast.error(`Couldn't save ${f.name} on this device — storage may be full.`);
      }
    }
    if (files.length > room) toast.message(`Up to ${REPORTS_PER_ENTRY} reports per entry.`);
    if (added.length) {
      set({ reports: [...h.reports, ...added] });
      toast.success(`${added.length} report${added.length === 1 ? "" : "s"} saved on this device.`);
    }
  }

  function detach(id: string) {
    void reportFiles.remove(id).catch(() => undefined);
    set({ reports: h.reports.filter((r) => r.id !== id) });
  }

  return (
    <li className="rounded-lg border border-espresso/15 bg-alabaster p-3">
      <div className="grid grid-cols-[5.5rem_1fr_auto] gap-2">
        <Input aria-label={`History ${i + 1} year`} placeholder="Year" inputMode="numeric" value={h.year} maxLength={LIMITS.histYear} onChange={(e) => set({ year: e.target.value })} className={`${input} font-semibold`} />
        <Input aria-label={`History ${i + 1} condition`} placeholder="Condition / procedure" value={h.condition} maxLength={LIMITS.histCondition} onChange={(e) => set({ condition: e.target.value })} className={`${input} font-semibold`} />
        <Button type="button" variant="ghost" size="icon" aria-label={`Remove history entry ${i + 1}`} onClick={onRemove} className="h-10 w-10 shrink-0 text-espresso-soft hover:bg-beige hover:text-destructive">
          <Trash2 />
        </Button>
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Input aria-label={`History ${i + 1} hospital`} placeholder="Hospital" value={h.hospital} maxLength={LIMITS.histHospital} onChange={(e) => set({ hospital: e.target.value })} className={input} />
        <Input aria-label={`History ${i + 1} doctor`} placeholder="Doctor name" value={h.doctor} maxLength={LIMITS.histDoctor} onChange={(e) => set({ doctor: e.target.value })} className={input} />
      </div>

      {h.reports.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {h.reports.map((r) => (
            <li key={r.id} className="flex items-center gap-2 rounded-md bg-beige px-2.5 py-1.5 text-sm">
              <FileText className="h-4 w-4 shrink-0 text-bronze" />
              <span className="min-w-0 flex-1 truncate font-medium">{r.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{sizeLabel(r.size)}</span>
              <Button type="button" variant="ghost" size="icon" aria-label={`View ${r.name}`} onClick={() => void openReport(r.id)} className="h-8 w-8 text-espresso-soft hover:bg-alabaster">
                <Eye />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${r.name}`} onClick={() => detach(r.id)} className="h-8 w-8 text-espresso-soft hover:bg-alabaster hover:text-destructive">
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Button type="button" variant="quiet" size="sm" className="mt-2 h-9 px-4" disabled={h.reports.length >= REPORTS_PER_ENTRY} onClick={() => fileRef.current?.click()}>
        <Paperclip /> Attach Report Scan / PDF
      </Button>
      <input ref={fileRef} type="file" multiple accept={REPORT_ACCEPT} className="sr-only" aria-label={`Attach report to history entry ${i + 1}`} onChange={(e) => void attach(e.target.files)} />
    </li>
  );
}

export function HistoryEditor({ entries, onChange }: { entries: HistoryEntry[]; onChange: (e: HistoryEntry[]) => void }) {
  return (
    <div>
      <p className="flex items-center gap-2 text-sm font-semibold">
        <CalendarClock className="h-4 w-4 text-bronze" /> Medical history timeline
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">Each dated entry goes into the QR code. Reports stay on this device and in your backup.</p>
      <ul className="mt-3 space-y-3">
        {entries.map((h, i) => (
          <EntryRow
            key={h.id}
            entry={h}
            index={i}
            onChange={(next) => onChange(entries.map((x) => (x.id === h.id ? next : x)))}
            onRemove={() => {
              for (const r of h.reports) void reportFiles.remove(r.id).catch(() => undefined);
              onChange(entries.filter((x) => x.id !== h.id));
            }}
          />
        ))}
      </ul>
      <Button type="button" variant="quiet" size="sm" className="mt-3 h-9 px-4" onClick={() => onChange([...entries, newHistoryEntry()])}>
        <Plus /> Add history entry
      </Button>
    </div>
  );
}
