import { useEffect, useRef, useState } from "react";
import {
  Copy,
  Download,
  FileDown,
  HeartPulse,
  ImageDown,
  Lock,
  Plus,
  Printer,
  ShieldCheck,
  Sparkles,
  Type,
  Upload,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { backupFilename, buildBackup, InvalidBackupError, parseBackup, type BackupReport } from "@/lib/neevly/backup";
import { fromB64, type EncryptedBlob } from "@/lib/neevly/crypto";
import { emergencyQrText, exampleFamily, memberLabel, newMember, reportIds, whatsappSummary, type Member } from "@/lib/neevly/model";
import { reportFiles, storage } from "@/lib/neevly/storage";
import { EmergencyEditor } from "./emergency-editor";
import { EmergencyIdCard } from "./emergency-id-card";
import { HouseholdVault } from "./household-vault";
import { ProfileSheet } from "./profile-sheet";

type Pending = { members: Member[]; vault: EncryptedBlob | null; exportedAt: string; reports: BackupReport[] };

function blobToBase64(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });
}

function isBlank(m: Member) {
  return !m.fullName.trim() && !m.allergies.length && !m.medicines.length && !m.conditions.trim() && !m.history.length;
}

export function FamilyStudio() {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [activeId, setActiveId] = useState<string>("");
  const [vault, setVault] = useState<EncryptedBlob | null>(null);
  const [vaultEpoch, setVaultEpoch] = useState(0);
  const [seniorXl, setSeniorXl] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<Pending | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Load everything from this device once, after hydration.
  useEffect(() => {
    const saved = storage.loadMembers();
    const list = saved && saved.length ? saved : [newMember("Me")];
    setMembers(list);
    setActiveId(list[0]!.id);
    setVault(storage.loadVault());
    setSeniorXl(storage.loadSeniorXl());
    // Tidy away report files no saved history entry points to (e.g. from an interrupted upload).
    void reportFiles.prune(reportIds(list)).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (members) storage.saveMembers(members);
  }, [members]);

  useEffect(() => {
    document.documentElement.classList.toggle("senior-xl", seniorXl);
    return () => document.documentElement.classList.remove("senior-xl");
  }, [seniorXl]);

  if (!members) {
    return <div className="grid min-h-[60vh] place-items-center text-muted-foreground">Opening your family vault…</div>;
  }

  const active = members.find((m) => m.id === activeId) ?? members[0]!;
  const qr = emergencyQrText(active);

  const updateActive = (m: Member) => setMembers((list) => list!.map((x) => (x.id === m.id ? m : x)));
  const patchMember = (id: string, fn: (m: Member) => Member) =>
    setMembers((list) => list!.map((x) => (x.id === id ? fn(x) : x)));

  function addMember() {
    const m = newMember();
    setMembers((list) => [...list!, m]);
    setActiveId(m.id);
    setTimeout(() => document.getElementById("full-name")?.focus(), 50);
  }

  function loadExample() {
    const fam = exampleFamily();
    setMembers((list) => [...list!.filter((m) => !isBlank(m)), ...fam]);
    setActiveId(fam[0]!.id);
  }

  function confirmDelete() {
    if (!deleteId) return;
    const gone = members!.find((m) => m.id === deleteId);
    for (const id of gone ? reportIds([gone]) : []) void reportFiles.remove(id).catch(() => undefined);
    const rest = members!.filter((m) => m.id !== deleteId);
    const next = rest.length ? rest : [newMember("Me")];
    setMembers(next);
    setActiveId(next[0]!.id);
    setDeleteId(null);
  }

  function setVaultAndSave(b: EncryptedBlob | null) {
    setVault(b);
    storage.saveVault(b);
  }

  async function exportBackup() {
    const reports: BackupReport[] = [];
    let missing = 0;
    for (const id of reportIds(members!)) {
      const blob = await reportFiles.load(id).catch(() => null);
      if (blob) reports.push({ id, type: blob.type, data: await blobToBase64(blob) });
      else missing++;
    }
    if (missing) toast.error(`${missing} attached report${missing === 1 ? " is" : "s are"} missing on this device and couldn't be included.`);
    const text = buildBackup(members!, vault, reports);
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = backupFilename();
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success(`Backup saved — ${members!.length} member${members!.length === 1 ? "" : "s"}${reports.length ? `, ${reports.length} report${reports.length === 1 ? "" : "s"}` : ""}${vault ? " and the locked vault" : ""}.`);
  }

  async function onPickFile(file: File | undefined) {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    try {
      setPendingRestore(parseBackup(await file.text()));
    } catch (e) {
      toast.error(e instanceof InvalidBackupError ? e.message : "Couldn't read that file.");
    }
  }

  async function applyRestore() {
    if (!pendingRestore) return;
    const wanted = reportIds(pendingRestore.members);
    let failed = 0;
    for (const r of pendingRestore.reports) {
      if (!wanted.has(r.id)) continue;
      try {
        await reportFiles.save(r.id, new Blob([fromB64(r.data) as BlobPart], { type: r.type }));
      } catch {
        failed++;
      }
    }
    const absent = [...wanted].filter((id) => !pendingRestore.reports.some((r) => r.id === id)).length;
    if (failed + absent) toast.error(`${failed + absent} attached report${failed + absent === 1 ? "" : "s"} couldn't be restored.`);
    void reportFiles.prune(wanted).catch(() => undefined);
    const list = pendingRestore.members.length ? pendingRestore.members : [newMember("Me")];
    setMembers(list);
    setActiveId(list[0]!.id);
    setVaultAndSave(pendingRestore.vault);
    setVaultEpoch((n) => n + 1);
    setPendingRestore(null);
    toast.success("Family backup restored.");
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(whatsappSummary(active));
      toast.success("WhatsApp summary copied.");
    } catch {
      toast.error("Your browser blocked copying. Tap the page and try again.");
    }
  }

  async function downloadPng() {
    if (!cardRef.current) return;
    try {
      const { toPng } = await import("html-to-image");
      const url = await toPng(cardRef.current, { pixelRatio: 4, cacheBust: true });
      const a = document.createElement("a");
      a.href = url;
      a.download = `neevly-emergency-id-${(active.fullName.trim() || "member").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
      a.click();
      toast.success("High-res card image downloaded.");
    } catch {
      toast.error("Couldn't create the image. Try Print instead.");
    }
  }

  function printAs(mode: "fridge" | "wallet") {
    const html = document.documentElement;
    html.dataset["print"] = mode;
    const clear = () => {
      delete html.dataset["print"];
      window.removeEventListener("afterprint", clear);
    };
    window.addEventListener("afterprint", clear);
    window.print();
  }

  return (
    <div className="bg-alabaster">
      {/* Studio toolbar */}
      <div className="no-print border-b border-espresso/15 bg-alabaster">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-8">
          <div>
            <p className="eyebrow">Family Vault & Card Studio</p>
            <h1 className="mt-1 text-2xl font-semibold md:text-3xl">Your family, ready for any emergency.</h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-bronze">
              <ShieldCheck className="h-4 w-4" /> Your data remains with you — stored strictly on your device.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="senior-xl" className="flex h-11 cursor-pointer items-center gap-3 rounded-full border border-espresso/20 px-4 text-sm font-semibold">
              <Type className="h-4 w-4 text-bronze" /> Senior Extra-Large
              <Switch id="senior-xl" checked={seniorXl} onCheckedChange={(v) => { setSeniorXl(v); storage.saveSeniorXl(v); }} />
            </label>
            <Button variant="quiet" className="h-11 px-5" onClick={() => fileRef.current?.click()}>
              <Upload /> Restore Backup
            </Button>
            <Button variant="hero" className="h-11 px-5" onClick={() => void exportBackup()}>
              <FileDown /> Export Family Backup (.neevly)
            </Button>
            <input ref={fileRef} type="file" accept=".neevly,application/json" className="sr-only" aria-label="Choose a Neevly backup file" onChange={(e) => onPickFile(e.target.files?.[0])} />
          </div>
        </div>

        {/* Member pill bar */}
        <div className="mx-auto flex max-w-[1500px] items-center gap-2 overflow-x-auto px-5 pb-4 md:px-8" role="tablist" aria-label="Family members">
          {members.map((m, i) => {
            const on = m.id === active.id;
            return (
              <button
                key={m.id}
                role="tab"
                aria-selected={on}
                onClick={() => setActiveId(m.id)}
                className={cn(
                  "flex h-11 shrink-0 items-center gap-2 rounded-full border-2 px-5 text-sm font-semibold transition-colors",
                  on ? "border-espresso bg-espresso text-alabaster" : "border-espresso/20 bg-beige text-espresso hover:border-espresso/50",
                )}
              >
                <span className={cn("grid h-6 w-6 place-items-center rounded-full font-display text-xs", on ? "bg-bronze text-alabaster" : "bg-alabaster text-bronze")}>
                  {(memberLabel(m, i)[0] ?? "?").toUpperCase()}
                </span>
                {memberLabel(m, i)}
                {m.bloodGroup && <span className={cn("text-xs font-bold", on ? "text-bronze-soft" : "text-alert")}>{m.bloodGroup}</span>}
              </button>
            );
          })}
          <Button variant="quiet" className="h-11 shrink-0 border-dashed px-5" onClick={addMember}>
            <Plus /> Add Family Member
          </Button>
          {members.length === 1 && isBlank(members[0]!) && (
            <Button variant="link" className="shrink-0 text-bronze" onClick={loadExample}>
              <Sparkles /> Try with an example family
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="emergency">
        <div className="no-print border-b-2 border-espresso bg-beige">
          <TabsList className="mx-auto flex h-auto w-full max-w-[1500px] justify-start gap-1 rounded-none bg-transparent p-0 px-5 md:px-8">
            <TabsTrigger value="emergency" className="h-auto gap-2 rounded-none rounded-t-lg border-2 border-b-0 border-transparent px-5 py-3.5 text-sm font-semibold text-espresso-soft data-[state=active]:border-espresso data-[state=active]:bg-alabaster data-[state=active]:text-espresso data-[state=active]:shadow-none">
              <HeartPulse className="h-4 w-4 text-alert" /> Emergency Medical Card
              <span className="hidden rounded-full bg-alert-soft px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-alert sm:inline">No PIN</span>
            </TabsTrigger>
            <TabsTrigger value="vault" className="h-auto gap-2 rounded-none rounded-t-lg border-2 border-b-0 border-transparent px-5 py-3.5 text-sm font-semibold text-espresso-soft data-[state=active]:border-espresso data-[state=active]:bg-alabaster data-[state=active]:text-espresso data-[state=active]:shadow-none">
              <Lock className="h-4 w-4 text-bronze" /> Private Household Vault
              <span className="hidden rounded-full bg-beige-deep px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-espresso sm:inline">8-digit lock</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="emergency" className="mt-0">
          <div className="mx-auto grid max-w-[1500px] lg:grid-cols-[minmax(380px,480px)_1fr]">
            <aside className="no-print border-b-2 border-espresso bg-beige p-6 md:p-8 lg:border-b-0 lg:border-r-2">
              <EmergencyEditor key={active.id} member={active} onChange={updateActive} onPatch={(fn) => patchMember(active.id, fn)} onDelete={() => setDeleteId(active.id)} />
            </aside>

            <section className="bg-alabaster p-6 md:p-10">
              <div className="no-print flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="eyebrow">Live preview</p>
                  <p className="mt-1 text-sm text-espresso-soft">Saved on this device as you type. Nothing is uploaded.</p>
                </div>
              </div>

              <div className="mx-auto mt-6 max-w-2xl">
                <div className="no-print mb-5 grid gap-2 sm:grid-cols-2">
                  <Button variant="bronze" className="h-11 px-5" onClick={copySummary}>
                    <Copy /> Copy WhatsApp Summary
                  </Button>
                  <Button variant="panel" className="h-11 rounded-full px-5" onClick={downloadPng}>
                    <ImageDown /> Download Card (PNG)
                  </Button>
                  <Button variant="panel" className="h-11 rounded-full px-5" onClick={() => printAs("fridge")}>
                    <Printer /> Print Fridge Copy
                  </Button>
                  <Button variant="panel" className="h-11 rounded-full px-5" onClick={() => printAs("wallet")}>
                    <Wallet /> Print Wallet Copy
                  </Button>
                </div>

                <div className="print-area space-y-5">
                  <EmergencyIdCard ref={cardRef} member={active} className="print-card" />
                  {qr.truncated && (
                    <p className="no-print rounded-lg bg-beige px-4 py-2 text-xs text-espresso-soft">
                      The QR holds the most important details first; the longest part of the history was shortened to keep it easy to scan.
                    </p>
                  )}
                  <ProfileSheet member={active} className="print-sheet" />
                </div>
              </div>
            </section>
          </div>
        </TabsContent>

        <TabsContent value="vault" className="mt-0">
          <div className="mx-auto max-w-[1500px]">
            <HouseholdVault key={vaultEpoch} blob={vault} onBlobChange={setVaultAndSave} />
          </div>
        </TabsContent>
      </Tabs>

      <div className="no-print border-t border-espresso/15 bg-beige">
        <p className="mx-auto flex max-w-[1500px] items-center gap-2 px-5 py-4 text-xs text-espresso-soft md:px-8">
          <Download className="h-3.5 w-3.5 text-bronze" /> Clearing your browser or switching phones? Export a family backup first — Neevly keeps no copy.
        </p>
      </div>

      <AlertDialog open={!!pendingRestore} onOpenChange={(o) => !o && setPendingRestore(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore this backup?</AlertDialogTitle>
            <AlertDialogDescription>
              It holds {pendingRestore?.members.length ?? 0} family member{pendingRestore?.members.length === 1 ? "" : "s"}
              {pendingRestore?.reports.length ? `, ${pendingRestore.reports.length} attached report${pendingRestore.reports.length === 1 ? "" : "s"}` : ""}
              {pendingRestore?.vault ? " and a locked household vault" : ""}
              {pendingRestore?.exportedAt ? `, saved on ${new Date(pendingRestore.exportedAt).toLocaleDateString()}` : ""}. It will
              replace what is on this device now.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void applyRestore()}>Restore backup</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {active.fullName.trim() || "this member"}?</AlertDialogTitle>
            <AlertDialogDescription>Their emergency card and medicine list will be deleted from this device.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
