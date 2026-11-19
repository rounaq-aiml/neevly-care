import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { BrandMark } from "./brand";

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-espresso/10 bg-alabaster/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <Link to="/" aria-label="Neevly home">
          <BrandMark />
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-espresso-soft md:flex">
          <Link to="/" hash="how" className="transition-colors hover:text-bronze">
            How it works
          </Link>
          <Link to="/" hash="vault" className="transition-colors hover:text-bronze">
            Card maker
          </Link>
          <Link to="/" hash="founder" className="transition-colors hover:text-bronze">
            Founder
          </Link>
          <Link to="/privacy" className="transition-colors hover:text-bronze">
            Privacy
          </Link>
        </nav>
        <Button asChild variant="hero" size="sm" className="h-9 px-4">
          <Link to="/workspace">
            Open Workspace <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </header>
  );
}
