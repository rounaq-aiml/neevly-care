import { Link } from "@tanstack/react-router";

import { BrandMark } from "./brand";

export function SiteFooter() {
  return (
    <footer className="no-print bg-espresso text-alabaster">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="grid gap-12 md:grid-cols-[1fr_1.2fr_1.2fr]">
          <div>
            <BrandMark className="[&>span:first-child]:border-alabaster" />
            <p className="mt-4 max-w-xs text-sm text-alabaster/70">
              The zero-server family card vault. Made in your browser, kept by your family.
            </p>
          </div>
          <div>
            <h4 className="text-lg font-semibold">Zero-Data Privacy Policy</h4>
            <p className="mt-3 text-sm leading-relaxed text-alabaster/75">
              We never collect, store or transmit your family's information. Card titles, items and
              PINs stay in your browser and inside the links you choose to share. We keep no
              accounts and no database.
            </p>
            <Link to="/privacy" className="mt-3 inline-block text-sm font-semibold text-bronze-soft underline-offset-4 hover:underline">
              Read the full privacy policy
            </Link>
          </div>
          <div>
            <h4 className="text-lg font-semibold">Terms of Use</h4>
            <p className="mt-3 text-sm leading-relaxed text-alabaster/75">
              Neevly is a free organising tool, not medical advice. You are responsible for the
              accuracy of your cards and for who you share links and PINs with.
            </p>
            <Link to="/terms" className="mt-3 inline-block text-sm font-semibold text-bronze-soft underline-offset-4 hover:underline">
              Read the full terms
            </Link>
          </div>
        </div>
        <div className="mt-14 flex flex-wrap justify-between gap-4 border-t border-alabaster/15 pt-6 text-xs text-alabaster/60">
          <span>© 2026 Neevly. All rights reserved.</span>
          <span>No accounts · No database · No family data on any server</span>
        </div>
      </div>
    </footer>
  );
}
