"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface SubHeaderProps {
  title: string;
  backHref?: string;
  backLabel?: string;
  rightElement?: React.ReactNode;
}

export function SubHeader({
  title,
  backHref = "/",
  backLabel = "Back",
  rightElement,
}: SubHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-espresso text-on-espresso px-4 py-3.5 flex items-center justify-between border-b border-espresso-soft">
      <div className="flex items-center gap-3">
        <Link
          href={backHref}
          aria-label={backLabel}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-espresso-soft text-on-espresso hover:bg-light-primary transition-colors duration-150"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </Link>
        <h1 className="font-headline text-xl font-semibold text-on-espresso">
          {title}
        </h1>
      </div>

      {rightElement}
    </header>
  );
}
