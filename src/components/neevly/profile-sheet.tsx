import { cn } from "@/lib/utils";
import { historyTimeline, type Member } from "@/lib/neevly/model";

/** Full medical profile beneath the ID card — part of the fridge copy. */
export function ProfileSheet({ member: m, className }: { member: Member; className?: string }) {
  const meds = m.medicines.filter((x) => x.name.trim());
  const history = historyTimeline(m);
  return (
    <div className={cn("rounded-2xl border-2 border-espresso/80 bg-card p-6 text-espresso", className)}>
      <p className="eyebrow">Full medical profile</p>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div>
          <h4 className="font-display text-lg font-semibold">Daily medicine stack</h4>
          {meds.length ? (
            <ol className="mt-2 divide-y divide-espresso/10">
              {meds.map((x, i) => (
                <li key={x.id} className="flex gap-3 py-2">
                  <span className="w-6 shrink-0 font-display font-semibold text-bronze tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span className="block break-words font-semibold">{x.name}</span>
                    <span className="block break-words text-sm text-espresso-soft">
                      {[x.dose.trim(), x.timing.trim()].filter(Boolean).join(" · ") || "—"}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">No daily medicines listed.</p>
          )}
        </div>
        <div className="space-y-4">
          <div>
            <h4 className="font-display text-lg font-semibold">Chronic conditions</h4>
            <p className="mt-1 whitespace-pre-line break-words text-espresso-soft">{m.conditions.trim() || "None listed."}</p>
          </div>
          <div>
            <h4 className="font-display text-lg font-semibold">Medical history</h4>
            {history.length ? (
              <ol className="mt-2 space-y-2 border-l-2 border-bronze/40 pl-4">
                {history.map((h) => (
                  <li key={h.id} className="break-words">
                    <span className="font-display font-semibold text-bronze">{h.year.trim() || "—"}</span>{" "}
                    <span className="font-semibold">{h.condition.trim()}</span>
                    {(h.hospital.trim() || h.doctor.trim()) && (
                      <span className="block text-sm text-espresso-soft">{[h.hospital.trim(), h.doctor.trim()].filter(Boolean).join(" · ")}</span>
                    )}
                    {h.reports.length > 0 && (
                      <span className="block text-xs text-muted-foreground">
                        {h.reports.length} report{h.reports.length === 1 ? "" : "s"} on file
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-1 text-espresso-soft">None listed.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
