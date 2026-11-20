import { useRef, useState } from "react";
import { Copy, Eye, EyeOff, FileText, KeyRound, Lock, Plus, ShieldCheck, StickyNote, Trash2, Wifi } from "lucide-react";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { deriveKey, encryptWithKey, newSalt, unlockBlob, type EncryptedBlob } from "@/lib/neevly/crypto";
import {
  isValidVaultPassword,
  LIMITS,
  sanitizeVaultEntries,
  uid,
  VAULT_CATEGORIES,
  type VaultCategory,
  type VaultEntry,
} from "@/lib/neevly/model";
import { PinField } from "./pin-field";

const ICONS: Record<VaultCategory, typeof Wifi> = {
  "Wi-Fi": Wifi,
  "Bank / Device Password": KeyRound,
  "Insurance Policy": FileText,
  "Private Note": StickyNote,
};

const SECRET_LABEL: Record<VaultCategory, string> = {
  "Wi-Fi": "Wi-Fi password",
  "Bank / Device Password": "Password / PIN",
  "Insurance Policy": "Policy number",
  "Private Note": "Note",
};

interface Props {
  blob: EncryptedBlob | null;
  onBlobChange: (b: EncryptedBlob | null) => void;
}

type Session = { key: CryptoKey; salt: Uint8Array; iter: number };

export function HouseholdVault({ blob, onBlobChange }: Props) {
  const [session, setSession] = useState<Session | null>(null);
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const saveSeq = useRef(0);

  function persist(next: VaultEntry[], s: Session) {
    setEntries(next);
    const seq = ++saveSeq.current;
    void encryptWithKey(s.key, s.salt, next, s.iter).then((b) => {
      if (seq === saveSeq.current) onBlobChange(b);
    });
  }

  function lock() {
    setSession(null);
    setEntries([]);
  }

  if (!blob) return <VaultSetup onCreated={(s, b) => { onBlobChange(b); setSession(s); setEntries([]); }} />;
  if (!session)
    return (
      <VaultUnlock
        blob={blob}
        onUnlocked={(s, data) => {
          setSession(s);
          setEntries(sanitizeVaultEntries(data));
        }}
        onErase={() => {
          onBlobChange(null);
          toast.success("Vault erased. You can set a new password.");
        }}
      />
    );

  const add = (category: VaultCategory) =>
    persist([...entries, { id: uid(), category, label: "", secret: "", notes: "" }], session);
  const update = (id: string, patch: Partial<VaultEntry>) =>
    persist(entries.map((e) => (e.id === id ? { ...e, ...patch } : e)), session);
  const remove = (id: string) => persist(entries.filter((e) => e.id !== id), session);

  return (
    <div className="grid lg:grid-cols-[minmax(320px,380px)_1fr]">
      <aside className="border-b-2 border-espresso bg-beige p-6 md:p-8 lg:border-b-0 lg:border-r-2">
        <p className="eyebrow">Private household vault</p>
        <p className="mt-3 flex items-center gap-2 font-semibold">
          <ShieldCheck className="h-5 w-5 text-bronze" /> Unlocked on this device
        </p>
        <p className="mt-2 text-sm text-espresso-soft">
          Every change is encrypted with your 8-digit password before it is saved. The vault locks again when you
          leave this tab.
        </p>
        <Button variant="hero" className="mt-5 h-11 w-full px-5" onClick={lock}>
          <Lock /> Lock vault now
        </Button>
        <p className="mt-8 text-sm font-semibold">Add to the vault</p>
        <div className="mt-3 grid gap-2">
          {VAULT_CATEGORIES.map((c) => {
            const Icon = ICONS[c];
            return (
              <Button key={c} variant="panel" className="h-11 justify-start rounded-lg px-4" onClick={() => add(c)}>
                <Plus /> <Icon className="text-bronze" /> {c}
              </Button>
            );
          })}
        </div>
      </aside>

      <section className="bg-alabaster p-6 md:p-10">
        {entries.length === 0 ? (
          <div className="mx-auto max-w-md rounded-xl border-2 border-dashed border-espresso/25 p-10 text-center">
            <KeyRound className="mx-auto h-8 w-8 text-bronze" />
            <p className="mt-3 font-display text-xl font-semibold">Your vault is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">Add home Wi-Fi, device passwords, policy numbers or private notes.</p>
          </div>
        ) : (
          <ul className="mx-auto grid max-w-4xl gap-4 xl:grid-cols-2">
            {entries.map((e) => (
              <VaultEntryCard key={e.id} entry={e} onChange={(p) => update(e.id, p)} onRemove={() => remove(e.id)} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function VaultEntryCard({ entry: e, onChange, onRemove }: { entry: VaultEntry; onChange: (p: Partial<VaultEntry>) => void; onRemove: () => void }) {
  const [show, setShow] = useState(false);
  const Icon = ICONS[e.category];
  return (
    <li className="rounded-xl border-2 border-espresso/80 bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-bronze">
          <Icon className="h-4 w-4" /> {e.category}
        </span>
        <Button variant="ghost" size="icon" aria-label="Delete entry" onClick={onRemove} className="h-9 w-9 text-espresso-soft hover:bg-beige hover:text-destructive">
          <Trash2 />
        </Button>
      </div>
      <Input aria-label="Entry name" placeholder={e.category === "Wi-Fi" ? "Network name" : "Name (e.g. SBI net banking)"} value={e.label} maxLength={LIMITS.vaultLabel} onChange={(ev) => onChange({ label: ev.target.value })} className="mt-3 h-11 border-espresso/25 bg-alabaster font-semibold" />
      <div className="mt-2 flex gap-2">
        <Input aria-label={SECRET_LABEL[e.category]} placeholder={SECRET_LABEL[e.category]} type={show ? "text" : "password"} autoComplete="off" value={e.secret} maxLength={LIMITS.vaultSecret} onChange={(ev) => onChange({ secret: ev.target.value })} className="h-11 border-espresso/25 bg-alabaster font-mono" />
        <Button variant="panel" size="icon" className="h-11 w-11 shrink-0" aria-label={show ? "Hide" : "Show"} onClick={() => setShow((s) => !s)}>
          {show ? <EyeOff /> : <Eye />}
        </Button>
        <Button
          variant="panel"
          size="icon"
          className="h-11 w-11 shrink-0"
          aria-label="Copy"
          disabled={!e.secret}
          onClick={() => navigator.clipboard.writeText(e.secret).then(() => toast.success("Copied."), () => toast.error("Copy was blocked."))}
        >
          <Copy />
        </Button>
      </div>
      <Textarea aria-label="Notes" placeholder="Notes (optional)" rows={2} value={e.notes} maxLength={LIMITS.vaultNotes} onChange={(ev) => onChange({ notes: ev.target.value })} className="mt-2 border-espresso/25 bg-alabaster" />
    </li>
  );
}

function VaultShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid lg:grid-cols-[minmax(320px,380px)_1fr]">
      <aside className="border-b-2 border-espresso bg-beige p-6 md:p-8 lg:border-b-0 lg:border-r-2">
        <p className="eyebrow">Tier 2 · Private vault</p>
        <h3 className="mt-3 text-2xl font-semibold">Kept apart from emergency data.</h3>
        <p className="mt-3 text-sm leading-relaxed text-espresso-soft">
          Your emergency card stays open so helpers can read it instantly. Wi-Fi, bank and device passwords,
          insurance numbers and private notes live here instead — encrypted on this device with an 8-digit password.
        </p>
        <ul className="mt-5 space-y-2 text-sm text-espresso-soft">
          {VAULT_CATEGORIES.map((c) => {
            const Icon = ICONS[c];
            return (
              <li key={c} className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-bronze" /> {c}
              </li>
            );
          })}
        </ul>
      </aside>
      <section className="grid place-items-center bg-alabaster p-6 py-14 md:p-12">{children}</section>
    </div>
  );
}

function VaultSetup({ onCreated }: { onCreated: (s: Session, b: EncryptedBlob) => void }) {
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const mismatch = confirm.length === 8 && pw !== confirm;
  const ready = isValidVaultPassword(pw) && pw === confirm;

  async function create() {
    setBusy(true);
    const salt = newSalt();
    const key = await deriveKey(pw, salt);
    const s: Session = { key, salt, iter: 310_000 };
    const b = await encryptWithKey(key, salt, [], s.iter);
    setBusy(false);
    toast.success("Vault created and locked with your password.");
    onCreated(s, b);
  }

  return (
    <VaultShell>
      <div className="w-full max-w-md rounded-2xl border-2 border-espresso bg-card p-8 text-center shadow-card">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-espresso bg-beige text-bronze">
          <KeyRound className="h-6 w-6" />
        </span>
        <h3 className="mt-4 text-2xl font-semibold">Create your vault password</h3>
        <p className="mt-2 text-sm text-espresso-soft">Choose 8 digits. There is no reset — if it's forgotten, the vault can only be erased.</p>
        <div className="mt-6 space-y-4 text-left">
          <div>
            <p className="mb-2 text-sm font-semibold">8-digit password</p>
            <PinField length={8} size="sm" value={pw} onChange={setPw} masked ariaLabel="New vault password" />
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Type it again</p>
            <PinField length={8} size="sm" value={confirm} onChange={setConfirm} masked invalid={mismatch} ariaLabel="Confirm vault password" />
            <p className={cn("mt-2 h-4 text-xs", mismatch ? "font-semibold text-destructive" : "text-muted-foreground")}>
              {mismatch ? "The two passwords don't match." : ""}
            </p>
          </div>
        </div>
        <Button variant="hero" className="mt-4 h-12 w-full px-6" disabled={!ready || busy} onClick={create}>
          <Lock /> {busy ? "Securing…" : "Create locked vault"}
        </Button>
      </div>
    </VaultShell>
  );
}

function VaultUnlock({ blob, onUnlocked, onErase }: { blob: EncryptedBlob; onUnlocked: (s: Session, data: unknown) => void; onErase: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function attempt(value: string) {
    setBusy(true);
    try {
      const { data, key, salt } = await unlockBlob(blob, value);
      onUnlocked({ key, salt, iter: blob.iter }, data);
    } catch {
      setError(true);
      setPw("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <VaultShell>
      <div className="w-full max-w-md rounded-2xl border-2 border-espresso bg-card p-8 text-center shadow-card">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-espresso bg-beige text-bronze">
          <Lock className="h-6 w-6" />
        </span>
        <h3 className="mt-4 text-2xl font-semibold">Vault locked</h3>
        <p className="mt-2 text-sm text-espresso-soft">Enter your 8-digit password to open it.</p>
        <div className="mt-6 flex justify-center">
          <PinField
            length={8}
            size="sm"
            value={pw}
            onChange={(v) => {
              setPw(v);
              if (error) setError(false);
            }}
            onComplete={attempt}
            masked
            invalid={error}
            autoFocus
            ariaLabel="Vault password"
          />
        </div>
        <p role="status" className={cn("mt-3 h-5 text-sm", error ? "font-semibold text-destructive" : "text-muted-foreground")}>
          {busy ? "Unlocking…" : error ? "That password doesn't match. Try again." : ""}
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="link" size="sm" className="mt-2 text-muted-foreground">
              Forgot password? Erase vault
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Erase the household vault?</AlertDialogTitle>
              <AlertDialogDescription>
                Without the password nobody — including Neevly — can open it. Erasing deletes every vault entry on this
                device. Emergency cards are not affected.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep it</AlertDialogCancel>
              <AlertDialogAction onClick={onErase} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Erase vault
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </VaultShell>
  );
}
