import { useEffect, useState } from "react";
import { BadgeCheck, BarChart3, ClipboardPaste, Copy, Lock, Mail, Quote, Send, Sparkles, Trash2, TriangleAlert } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { uid } from "@/lib/neevly/model";
import {
  checkPasscode,
  createPasscodeLock,
  parseReviewEmail,
  REVIEW_EMAIL,
  REVIEW_KINDS,
  REVIEW_LIMITS,
  REVIEW_PASSCODE_MIN,
  reviewEmailBody,
  reviewMailto,
  reviewProblems,
  type ApprovedReview,
  type PasscodeLock,
  type ReviewDraft,
  type ReviewKind,
} from "@/lib/neevly/reviews";
import { STAT_KEYS, STAT_LABELS, type LocalStats } from "@/lib/neevly/local-stats";
import { REVIEW_CHECK_MAX_CHARS, type ReviewCheck } from "@/lib/neevly/review-check";
import { checkReviewWithAi } from "@/lib/neevly/review-check.functions";
import { countLocally, storage } from "@/lib/neevly/storage";

const field = "h-11 border-espresso/25 bg-alabaster text-base md:text-sm";
const emptyDraft = (): ReviewDraft => ({ name: "", role: "", place: "", kind: "Family", quote: "" });

function DraftFields({ idPrefix, draft, onChange }: { idPrefix: string; draft: ReviewDraft; onChange: (d: ReviewDraft) => void }) {
  const set = <K extends keyof ReviewDraft>(k: K, v: ReviewDraft[K]) => onChange({ ...draft, [k]: v });
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor={`${idPrefix}-name`} className="text-sm font-semibold">Your name</Label>
          <Input id={`${idPrefix}-name`} value={draft.name} maxLength={REVIEW_LIMITS.name} placeholder="First name & initial" onChange={(e) => set("name", e.target.value)} className={cn("mt-1.5", field)} />
        </div>
        <div>
          <Label htmlFor={`${idPrefix}-kind`} className="text-sm font-semibold">I am a…</Label>
          <Select value={draft.kind} onValueChange={(v) => set("kind", v as ReviewKind)}>
            <SelectTrigger id={`${idPrefix}-kind`} className={cn("mt-1.5", field)}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REVIEW_KINDS.map((k) => (
                <SelectItem key={k} value={k}>{k === "Family" ? "Family member" : k}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor={`${idPrefix}-role`} className="text-sm font-semibold">Role <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id={`${idPrefix}-role`} value={draft.role} maxLength={REVIEW_LIMITS.role} placeholder="e.g. Daughter & caregiver" onChange={(e) => set("role", e.target.value)} className={cn("mt-1.5", field)} />
        </div>
        <div>
          <Label htmlFor={`${idPrefix}-place`} className="text-sm font-semibold">City <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id={`${idPrefix}-place`} value={draft.place} maxLength={REVIEW_LIMITS.place} onChange={(e) => set("place", e.target.value)} className={cn("mt-1.5", field)} />
        </div>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-quote`} className="text-sm font-semibold">Your review</Label>
        <Textarea id={`${idPrefix}-quote`} value={draft.quote} maxLength={REVIEW_LIMITS.quote} rows={4} placeholder="How has Neevly helped your family?" onChange={(e) => set("quote", e.target.value)} className="mt-1.5 border-espresso/25 bg-alabaster text-base md:text-sm" />
        <p className="mt-1 text-right text-xs text-muted-foreground">{draft.quote.length}/{REVIEW_LIMITS.quote}</p>
      </div>
    </div>
  );
}

function SubmitForm() {
  const [draft, setDraft] = useState<ReviewDraft>(emptyDraft);
  const [consent, setConsent] = useState(false);
  const problems = reviewProblems(draft);
  const ready = !problems.length && consent;

  async function copy() {
    try {
      await navigator.clipboard.writeText(`To: ${REVIEW_EMAIL}\n\n${reviewEmailBody(draft)}`);
      countLocally("reviewSubmissions");
      toast.success(`Review copied — paste it into an email to ${REVIEW_EMAIL}.`);
    } catch {
      toast.error("Your browser blocked copying.");
    }
  }

  return (
    <form
      className="rounded-2xl border-2 border-espresso/15 bg-alabaster p-7"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready) return;
        countLocally("reviewSubmissions");
        window.location.href = reviewMailto(draft);
        toast.success("Your email app is opening — press Send to submit your review.");
      }}
    >
      <h3 className="font-display text-2xl font-semibold">Share your Neevly story</h3>
      <p className="mt-1 text-sm text-espresso-soft">
        Your review opens as an email to <span className="font-semibold text-espresso">{REVIEW_EMAIL}</span>. We verify every
        review before it appears here — nothing is published automatically.
      </p>
      <div className="mt-5">
        <DraftFields idPrefix="review" draft={draft} onChange={setDraft} />
      </div>
      <label htmlFor="review-consent" className="mt-3 flex cursor-pointer items-start gap-3 text-sm">
        <Checkbox id="review-consent" checked={consent} onCheckedChange={(v) => setConsent(v === true)} className="mt-0.5" />
        <span>This is my genuine experience, and Neevly may publish it with my name, role and city.</span>
      </label>
      {!ready && (draft.name || draft.quote) && problems.length > 0 && (
        <p className="mt-2 text-xs text-muted-foreground">{problems.join(" · ")}</p>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button type="submit" variant="hero" className="h-11 px-5" disabled={!ready}>
          <Send /> Send for verification
        </Button>
        <Button type="button" variant="quiet" className="h-11 px-5" disabled={!ready} onClick={() => void copy()}>
          <Copy /> Copy instead
        </Button>
      </div>
    </form>
  );
}

function PasscodeDialog({ lock, open, onClose, onUnlocked }: { lock: PasscodeLock | null; open: boolean; onClose: () => void; onUnlocked: (l: PasscodeLock, passcode: string) => void }) {
  const [code, setCode] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const creating = !lock;

  useEffect(() => {
    if (open) {
      setCode("");
      setConfirm("");
      setError("");
    }
  }, [open]);

  async function submit() {
    setError("");
    if (creating) {
      if (code.length < REVIEW_PASSCODE_MIN) {
        setError(`Use at least ${REVIEW_PASSCODE_MIN} characters.`);
        return;
      }
      if (code !== confirm) {
        setError("The two passcodes don't match.");
        return;
      }
      setBusy(true);
      const l = await createPasscodeLock(code);
      setBusy(false);
      onUnlocked(l, code);
      return;
    }
    setBusy(true);
    const ok = await checkPasscode(lock, code);
    setBusy(false);
    if (ok) onUnlocked(lock, code);
    else setError("That passcode doesn't match.");
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <form onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <DialogHeader>
            <DialogTitle>{creating ? "Set your Manage Reviews passcode" : "Enter your passcode"}</DialogTitle>
            <DialogDescription>
              {creating
                ? "Only someone with this passcode can approve reviews in this browser. It is stored scrambled, never in plain text."
                : "Unlock to approve, hide or remove reviews."}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-3">
            <div>
              <Label htmlFor="reviews-passcode" className="text-sm font-semibold">Passcode</Label>
              <Input id="reviews-passcode" type="password" autoComplete={creating ? "new-password" : "current-password"} value={code} onChange={(e) => setCode(e.target.value)} className={cn("mt-1.5", field)} autoFocus />
            </div>
            {creating && (
              <div>
                <Label htmlFor="reviews-passcode-confirm" className="text-sm font-semibold">Repeat passcode</Label>
                <Input id="reviews-passcode-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={cn("mt-1.5", field)} />
              </div>
            )}
            {error && <p className="text-sm font-semibold text-destructive" role="alert">{error}</p>}
          </div>
          <DialogFooter className="mt-5">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="hero" disabled={busy || !code}>
              <Lock /> {creating ? "Set passcode" : "Unlock"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const REC_LABEL: Record<ReviewCheck["recommendation"], string> = {
  ready_for_approval: "Looks ready for your approval",
  needs_follow_up: "Needs follow-up before approval",
  do_not_publish: "Not suitable to publish",
};
const FIELD_LABEL: Record<ReviewCheck["missing"][number]["field"], string> = {
  name: "Name",
  role: "Role",
  city: "City",
  type: "Reviewer type",
  consent: "Permission to publish",
  first_hand_experience: "First-hand experience",
  review_text: "Review text",
};

function AiCheck({ text, initialPasscode, onUse }: { text: string; initialPasscode: string; onUse: (d: Partial<ReviewDraft>) => void }) {
  const run = useServerFn(checkReviewWithAi);
  const [passcode, setPasscode] = useState(initialPasscode);
  const [busy, setBusy] = useState(false);
  const [check, setCheck] = useState<ReviewCheck | null>(null);
  const [error, setError] = useState("");
  const tooShort = text.trim().length < 20;
  const tooLong = text.length > REVIEW_CHECK_MAX_CHARS;

  async function go() {
    setBusy(true);
    setError("");
    setCheck(null);
    try {
      const r = await run({ data: { text, passcode } });
      if (r.ok) setCheck(r.check);
      else setError(r.message);
    } catch {
      setError("The AI check didn't work this time. Your review text is still here.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border border-espresso/15 bg-beige/50 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Sparkles className="h-4 w-4 text-bronze" /> AI verification helper
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Sends only the pasted review to the AI service for this check. It lists missing details and summarises — you still decide.
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <Label htmlFor="ai-passcode" className="text-xs font-semibold">AI check passcode</Label>
          <Input id="ai-passcode" type="password" autoComplete="off" value={passcode} onChange={(e) => setPasscode(e.target.value)} className="mt-1 h-10 border-espresso/25 bg-alabaster" />
        </div>
        <Button type="button" variant="bronze" className="h-10 px-4" disabled={busy || tooShort || tooLong || !passcode} onClick={() => void go()}>
          <Sparkles /> {busy ? "Checking…" : "Check with AI"}
        </Button>
      </div>
      {tooLong && <p className="mt-2 text-xs text-destructive">Keep the pasted text under {REVIEW_CHECK_MAX_CHARS} characters.</p>}
      {error && <p className="mt-2 text-sm font-semibold text-destructive" role="alert">{error}</p>}
      {check && (
        <div className="mt-4 space-y-3 text-sm" aria-live="polite">
          <p className={cn("inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider", check.recommendation === "ready_for_approval" ? "bg-espresso text-alabaster" : check.recommendation === "do_not_publish" ? "bg-alert-soft text-alert" : "bg-beige-deep text-espresso")}>
            {REC_LABEL[check.recommendation]}
          </p>
          <p className="text-espresso">{check.summary}</p>
          {check.missing.length > 0 && (
            <div>
              <p className="font-semibold">Missing verification details</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-espresso-soft">
                {check.missing.map((m, i) => (
                  <li key={i}><span className="font-semibold text-espresso">{FIELD_LABEL[m.field]}:</span> {m.detail}</li>
                ))}
              </ul>
            </div>
          )}
          {check.concerns.length > 0 && (
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-alert"><TriangleAlert className="h-4 w-4" /> Double-check</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-espresso-soft">
                {check.concerns.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
          )}
          <Button
            type="button"
            variant="quiet"
            className="h-9 px-4"
            onClick={() => {
              const x = check.extracted;
              const d: Partial<ReviewDraft> = {};
              if (x.name) d.name = x.name.slice(0, REVIEW_LIMITS.name);
              if (x.role) d.role = x.role.slice(0, REVIEW_LIMITS.role);
              if (x.city) d.place = x.city.slice(0, REVIEW_LIMITS.place);
              if (x.type !== "Unknown") d.kind = x.type;
              if (x.quote) d.quote = x.quote.slice(0, REVIEW_LIMITS.quote);
              onUse(d);
            }}
          >
            <ClipboardPaste /> Use these details in the form
          </Button>
        </div>
      )}
    </div>
  );
}

function LocalCounts() {
  const [stats, setStats] = useState<LocalStats | null>(null);
  useEffect(() => setStats(storage.loadStats()), []);
  if (!stats) return null;
  return (
    <div className="mt-7 border-t border-espresso/15 pt-5">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <BarChart3 className="h-4 w-4 text-bronze" /> Usage counts on this device
      </p>
      <p className="mt-1 text-xs text-muted-foreground">Numbers only, kept in this browser. No health details, file names or review text are recorded or sent.</p>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {STAT_KEYS.map((k) => (
          <div key={k} className="rounded-lg bg-beige/60 px-3 py-2">
            <dt className="text-xs text-muted-foreground">{STAT_LABELS[k]}</dt>
            <dd className="font-display text-2xl font-semibold tabular-nums">{stats[k]}</dd>
          </div>
        ))}
      </dl>
      <Button type="button" variant="ghost" size="sm" className="mt-2 text-espresso-soft" onClick={() => { storage.resetStats(); setStats(storage.loadStats()); }}>
        Reset counts
      </Button>
    </div>
  );
}

function ManagePanel({ reviews, onChange, passcode }: { reviews: ApprovedReview[]; onChange: (r: ApprovedReview[]) => void; passcode: string }) {
  const [pasted, setPasted] = useState("");
  const [draft, setDraft] = useState<ReviewDraft>(emptyDraft);
  const problems = reviewProblems(draft);

  function fillFromEmail() {
    const found = parseReviewEmail(pasted);
    if (!found.name && !found.quote) {
      toast.error("Couldn't find a Neevly review in that text.");
      return;
    }
    setDraft({ ...emptyDraft(), ...found });
    toast.success("Filled from the email — check it, then approve.");
  }

  function approve() {
    if (problems.length) return;
    onChange([{ ...draft, id: uid(), name: draft.name.trim(), role: draft.role.trim(), place: draft.place.trim(), quote: draft.quote.trim(), visible: true }, ...reviews]);
    setDraft(emptyDraft());
    setPasted("");
    toast.success("Review approved and shown.");
  }

  return (
    <div className="mt-6 rounded-2xl border-2 border-espresso bg-alabaster p-7">
      <h3 className="flex items-center gap-2 font-display text-2xl font-semibold">
        <BadgeCheck className="h-6 w-6 text-bronze" /> Manage reviews
      </h3>
      <p className="mt-1 text-sm text-espresso-soft">
        Paste a verified review email, check the details, then approve it. Approved reviews are saved in this browser only, so
        they show on this device.
      </p>
      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <Label htmlFor="review-paste" className="text-sm font-semibold">Paste the review email</Label>
          <Textarea id="review-paste" value={pasted} rows={6} onChange={(e) => setPasted(e.target.value)} placeholder={"Name: …\nRole: …\nCity: …\nType: …\nReview:\n…"} className="border-espresso/25 bg-beige/50 text-base md:text-sm" />
          <Button type="button" variant="quiet" className="h-10 px-4" onClick={fillFromEmail} disabled={!pasted.trim()}>
            <ClipboardPaste /> Fill from email
          </Button>
          <AiCheck text={pasted} initialPasscode={passcode} onUse={(d) => { setDraft((cur) => ({ ...cur, ...d })); toast.success("Details copied into the form — check them, then approve."); }} />
        </div>
        <div>
          <DraftFields idPrefix="approve" draft={draft} onChange={setDraft} />
          <Button type="button" variant="hero" className="mt-2 h-11 px-5" disabled={!!problems.length} onClick={approve}>
            <BadgeCheck /> Approve & show
          </Button>
        </div>
      </div>

      {reviews.length > 0 && (
        <ul className="mt-7 divide-y divide-espresso/10 border-t border-espresso/15">
          {reviews.map((r) => (
            <li key={r.id} className="flex items-center gap-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{r.name} · <span className="font-normal text-muted-foreground">{r.kind}</span></span>
                <span className="block truncate text-sm text-espresso-soft">{r.quote}</span>
              </span>
              <label className="flex shrink-0 items-center gap-2 text-sm font-semibold">
                {r.visible ? "Shown" : "Hidden"}
                <Switch checked={r.visible} aria-label={`Show review by ${r.name}`} onCheckedChange={(v) => onChange(reviews.map((x) => (x.id === r.id ? { ...x, visible: v } : x)))} />
              </label>
              <Button type="button" variant="ghost" size="icon" aria-label={`Delete review by ${r.name}`} onClick={() => onChange(reviews.filter((x) => x.id !== r.id))} className="text-espresso-soft hover:bg-beige hover:text-destructive">
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <LocalCounts />
    </div>
  );
}

export function Reviews() {
  const [reviews, setReviews] = useState<ApprovedReview[]>([]);
  const [lock, setLock] = useState<PasscodeLock | null>(null);
  const [managing, setManaging] = useState(false);
  const [asking, setAsking] = useState(false);
  const [passcode, setPasscode] = useState("");

  useEffect(() => {
    setReviews(storage.loadReviews());
    setLock(storage.loadReviewsLock());
  }, []);

  const shown = reviews.filter((r) => r.visible);
  const update = (r: ApprovedReview[]) => {
    setReviews(r);
    storage.saveReviews(r);
  };

  return (
    <section id="reviews" className="scroll-mt-16 bg-beige py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Voices from families, caregivers & doctors</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">Calm, when it matters most.</h2>
          <p className="mt-4 text-lg text-espresso-soft">Real reviews only — every one is verified by email before it appears here.</p>
        </div>

        {shown.length > 0 ? (
          <div className="mt-14 columns-1 gap-5 md:columns-2 lg:columns-3">
            {shown.map((r, i) => (
              <figure
                key={r.id}
                className={cn(
                  "mb-5 break-inside-avoid rounded-2xl border-2 p-7",
                  i % 3 === 1 ? "border-espresso bg-espresso text-alabaster" : "border-espresso/15 bg-alabaster",
                )}
              >
                <Quote className={cn("h-7 w-7", i % 3 === 1 ? "text-bronze-soft" : "text-bronze")} />
                <blockquote className="mt-4 whitespace-pre-line break-words font-display text-xl leading-snug">{r.quote}</blockquote>
                <figcaption className="mt-6 flex items-end justify-between gap-3">
                  <span>
                    <span className="block font-semibold">{r.name}</span>
                    <span className={cn("block text-sm", i % 3 === 1 ? "text-alabaster/70" : "text-muted-foreground")}>
                      {[r.role, r.place].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className={cn("rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider", i % 3 === 1 ? "bg-bronze text-alabaster" : "bg-beige text-bronze")}>
                    {r.kind}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="mt-14 flex items-center gap-4 rounded-2xl border-2 border-dashed border-espresso/25 bg-alabaster/60 p-7">
            <Mail className="h-8 w-8 shrink-0 text-bronze" />
            <p className="text-espresso-soft">
              No reviews published yet. We never show made-up testimonials — be one of the first families to share a verified
              story below.
            </p>
          </div>
        )}

        <div className="mt-10">
          <SubmitForm />
        </div>

        <div className="mt-6 flex justify-end">
          <label htmlFor="manage-reviews" className="flex cursor-pointer items-center gap-3 rounded-full border border-espresso/20 bg-alabaster/70 px-4 py-2 text-sm font-semibold">
            <Lock className="h-4 w-4 text-bronze" /> Manage Reviews
            <Switch
              id="manage-reviews"
              checked={managing}
              onCheckedChange={(v) => {
                if (v) setAsking(true);
                else {
                  setManaging(false);
                  setPasscode("");
                }
              }}
            />
          </label>
        </div>
        {managing && <ManagePanel reviews={reviews} onChange={update} passcode={passcode} />}

        <PasscodeDialog
          lock={lock}
          open={asking}
          onClose={() => setAsking(false)}
          onUnlocked={(l, code) => {
            setPasscode(code);
            if (!lock) {
              setLock(l);
              storage.saveReviewsLock(l);
            }
            setAsking(false);
            setManaging(true);
          }}
        />
      </div>
    </section>
  );
}
