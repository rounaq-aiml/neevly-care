import { Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";

import { BrandMark } from "./brand";

const EMAIL = "support@neevly.care";
const link = "text-sm text-alabaster/80 underline-offset-4 transition-colors hover:text-bronze-soft hover:underline";

export function SiteFooter() {
  return (
    <footer className="no-print bg-espresso text-alabaster">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <BrandMark tone="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-alabaster/70">
              The zero-server family emergency and memory system. No accounts, no database — your family's details stay on
              your family's device.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-semibold">Contact Neevly</h4>
            <a href={`mailto:${EMAIL}`} className="mt-4 flex items-center gap-2 font-semibold text-bronze-soft hover:underline">
              <Mail className="h-4 w-4" /> {EMAIL}
            </a>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a className={link} href={`mailto:${EMAIL}?subject=${encodeURIComponent("General inquiry")}`}>
                  General Inquiries
                </a>
              </li>
              <li>
                <a className={link} href={`mailto:${EMAIL}?subject=${encodeURIComponent("Emergency feedback")}`}>
                  Emergency Feedback
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold">Trust</h4>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link to="/privacy" className={link}>
                  Privacy Guarantee
                </Link>
              </li>
              <li>
                <Link to="/terms" className={link}>
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link to="/workspace" className={link}>
                  Family Vault & Card Studio
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-wrap justify-between gap-4 border-t border-alabaster/15 pt-6 text-xs text-alabaster/60">
          <span>© 2026 Neevly. All rights reserved.</span>
          <span>Not a substitute for professional medical advice. In an emergency, call your local emergency number.</span>
        </div>
      </div>
    </footer>
  );
}
