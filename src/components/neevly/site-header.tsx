import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { BrandMark } from "./brand";

const nav = "transition-colors hover:text-bronze";

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-espresso/10 bg-alabaster/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <Link to="/" aria-label="Neevly home">
          <BrandMark />
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-espresso-soft lg:flex">
          <Link to="/" hash="how" className={nav}>
            How it works
          </Link>
          <Link to="/" hash="why" className={nav}>
            Why Neevly
          </Link>
          <Link to="/" hash="reviews" className={nav}>
            Reviews
          </Link>
          <Link to="/privacy" className={nav}>
            Privacy
          </Link>
        </nav>
        <Button asChild variant="hero" size="sm" className="h-10 px-5">
          <Link to="/workspace">
            <span className="hidden sm:inline">Open Card Studio</span>
            <span className="sm:hidden">Studio</span> <ArrowRight />
          </Link>
        </Button>
      </div>
    </header>
  );
}
