import { ArrowUpRight, Pill, Plus, Trash2, TriangleAlert, Trash } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  BLOOD_GROUPS,
  buyNowUrl,
  LIMITS,
  uid,
  type Allergy,
  type BloodGroup,
  type Medicine,
  type Member,
} from "@/lib/neevly/model";

const field = "h-11 border-espresso/25 bg-alabaster text-base md:text-sm";

function Section({ title, hint, children, className }: { title: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-espresso/15 bg-alabaster/60 p-5", className)}>
      <h3 className="font-sans text-sm font-bold uppercase tracking-[0.14em]">{title}</h3>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  max,
  placeholder,
  type,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  max: number;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <Label htmlFor={id} className="text-sm font-semibold">
        {label}
      </Label>
      <Input id={id} type={type} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn("mt-1.5", field)} />
    </div>
  );
}

interface Props {
  member: Member;
  onChange: (m: Member) => void;
  onDelete: () => void;
}

export function EmergencyEditor({ member: m, onChange, onDelete }: Props) {
  const set = <K extends keyof Member>(k: K, v: Member[K]) => onChange({ ...m, [k]: v });
  const setAllergy = (id: string, patch: Partial<Allergy>) =>
    set("allergies", m.allergies.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const setMed = (id: string, patch: Partial<Medicine>) =>
    set("medicines", m.medicines.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  return (
    <div className="space-y-5">
      <Section title="Identity" hint="Shown on the front of the emergency card.">
        <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
          <TextField id="full-name" label="Full name" value={m.fullName} max={LIMITS.name} placeholder="e.g. Subrata Bag" onChange={(v) => set("fullName", v)} />
          <TextField id="relation" label="Relation" value={m.relation} max={LIMITS.relation} placeholder="Dad" onChange={(v) => set("relation", v)} />
        </div>
        <div>
          <Label htmlFor="blood-group" className="text-sm font-semibold">
            Blood group
          </Label>
          <Select value={m.bloodGroup} onValueChange={(v) => set("bloodGroup", v as BloodGroup)}>
            <SelectTrigger id="blood-group" className={cn("mt-1.5", field)}>
              <SelectValue placeholder="Select blood group" />
            </SelectTrigger>
            <SelectContent>
              {BLOOD_GROUPS.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField id="ec-name" label="Emergency contact name" value={m.emergencyContactName} max={LIMITS.name} placeholder="Rounaq (son)" onChange={(v) => set("emergencyContactName", v)} />
          <TextField id="ec-phone" label="Emergency contact number" type="tel" value={m.emergencyContactPhone} max={LIMITS.phone} placeholder="+91 98310 44556" onChange={(v) => set("emergencyContactPhone", v)} />
        </div>
        <div>
          <Label htmlFor="address" className="text-sm font-semibold">
            Home address
          </Label>
          <Textarea id="address" value={m.address} maxLength={LIMITS.address} rows={2} onChange={(e) => set("address", e.target.value)} className="mt-1.5 border-espresso/25 bg-alabaster text-base md:text-sm" />
        </div>
      </Section>

      <section className="rounded-xl border-2 border-alert/60 bg-alert-soft p-5">
        <h3 className="flex items-center gap-2 font-sans text-sm font-bold uppercase tracking-[0.14em] text-alert">
          <TriangleAlert className="h-4 w-4" /> Allergies & reactions
        </h3>
        <p className="mt-1 text-xs text-espresso-soft">High alert — printed in red on the card and inside the QR code.</p>
        <ul className="mt-4 space-y-2">
          {m.allergies.map((a, i) => (
            <li key={a.id} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <Input aria-label={`Allergen ${i + 1}`} placeholder="Allergen (e.g. Penicillin)" value={a.allergen} maxLength={LIMITS.allergen} onChange={(e) => setAllergy(a.id, { allergen: e.target.value })} className="h-11 border-alert/40 bg-alabaster" />
              <Input aria-label={`Reaction ${i + 1}`} placeholder="Reaction" value={a.reaction} maxLength={LIMITS.reaction} onChange={(e) => setAllergy(a.id, { reaction: e.target.value })} className="h-11 border-alert/40 bg-alabaster" />
              <Button type="button" variant="ghost" size="icon" aria-label={`Remove allergy ${i + 1}`} onClick={() => set("allergies", m.allergies.filter((x) => x.id !== a.id))} className="h-11 w-10 text-alert hover:bg-alert/10">
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
        <Button type="button" variant="quiet" size="sm" className="mt-3 h-9 border-alert/40 px-4 text-alert hover:border-alert hover:bg-alert/10" onClick={() => set("allergies", [...m.allergies, { id: uid(), allergen: "", reaction: "" }])}>
          <Plus /> Add allergy
        </Button>
      </section>

      <Section title="Medical history & chronic conditions">
        <div>
          <Label htmlFor="conditions" className="text-sm font-semibold">
            Chronic conditions
          </Label>
          <Textarea id="conditions" value={m.conditions} maxLength={LIMITS.conditions} rows={2} placeholder="Type 2 diabetes, hypertension" onChange={(e) => set("conditions", e.target.value)} className="mt-1.5 border-espresso/25 bg-alabaster text-base md:text-sm" />
        </div>
        <div>
          <Label htmlFor="history" className="text-sm font-semibold">
            Full medical history
          </Label>
          <Textarea id="history" value={m.history} maxLength={LIMITS.history} rows={4} placeholder={"2019 – Angioplasty, Apollo Kolkata\n2022 – Cataract surgery"} onChange={(e) => set("history", e.target.value)} className="mt-1.5 border-espresso/25 bg-alabaster text-base md:text-sm" />
          <p className="mt-1 text-xs text-muted-foreground">One event per line, newest last.</p>
        </div>
      </Section>

      <Section title="Daily medicine stack" hint="Tap Buy Now to search for a refill in a new tab.">
        <ul className="space-y-3">
          {m.medicines.map((x, i) => (
            <li key={x.id} className="rounded-lg border border-espresso/15 bg-alabaster p-3">
              <div className="flex items-center gap-2">
                <Pill className="h-4 w-4 shrink-0 text-bronze" />
                <Input aria-label={`Medicine ${i + 1} name`} placeholder="Medicine name & strength" value={x.name} maxLength={LIMITS.medName} onChange={(e) => setMed(x.id, { name: e.target.value })} className="h-10 border-espresso/25 bg-alabaster font-semibold" />
                <Button type="button" variant="ghost" size="icon" aria-label={`Remove medicine ${i + 1}`} onClick={() => set("medicines", m.medicines.filter((y) => y.id !== x.id))} className="h-10 w-10 shrink-0 text-espresso-soft hover:bg-beige hover:text-destructive">
                  <Trash2 />
                </Button>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
                <Input aria-label={`Medicine ${i + 1} dose`} placeholder="Dose" value={x.dose} maxLength={LIMITS.medDose} onChange={(e) => setMed(x.id, { dose: e.target.value })} className="h-10 border-espresso/25 bg-alabaster" />
                <Input aria-label={`Medicine ${i + 1} timing`} placeholder="When to take" value={x.timing} maxLength={LIMITS.medTiming} onChange={(e) => setMed(x.id, { timing: e.target.value })} className="h-10 border-espresso/25 bg-alabaster" />
                {x.name.trim() ? (
                  <Button asChild variant="bronze" size="sm" className="h-10 px-4">
                    <a href={buyNowUrl(x.name)} target="_blank" rel="noopener noreferrer" aria-label={`Buy ${x.name} now`}>
                      Buy Now <ArrowUpRight />
                    </a>
                  </Button>
                ) : (
                  <Button variant="bronze" size="sm" className="h-10 px-4" disabled>
                    Buy Now <ArrowUpRight />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
        <Button type="button" variant="quiet" size="sm" className="h-9 px-4" onClick={() => set("medicines", [...m.medicines, { id: uid(), name: "", dose: "", timing: "" }])}>
          <Plus /> Add medicine
        </Button>
      </Section>

      <Button type="button" variant="ghost" onClick={onDelete} className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive">
        <Trash /> Remove this family member
      </Button>
    </div>
  );
}
