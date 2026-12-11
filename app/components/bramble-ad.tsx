import { ArrowRight } from "lucide-react";

const BRAMBLE_URL = "https://bramblerehab.com";

export function BrambleAd() {
  return (
    <aside className="max-w-3xl mx-auto w-full mt-12">
      <a
        href={BRAMBLE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-col sm:flex-row items-stretch overflow-hidden rounded-xl border border-border bg-secondary text-secondary-foreground hover:border-text-muted transition-colors"
      >
        <div className="sm:w-48 flex-shrink-0 bg-background-muted flex items-center justify-center overflow-hidden">
          <img
            src="/bramble.png"
            alt="Bramble — wildlife rehab record-keeping app"
            loading="lazy"
            className="w-full h-full object-cover aspect-square sm:aspect-auto"
          />
        </div>

        <div className="flex flex-col justify-center p-6 gap-2 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-70">
            From the team behind Juniper
          </p>
          <h3 className="text-xl font-bold leading-tight">
            Meet Bramble — record-keeping built for rehabbers
          </h3>
          <p className="text-sm leading-relaxed opacity-90">
            Track patients, feedings, weights, medications, and outcomes from
            your phone. Spend less time on paperwork and more time on the
            animals.
          </p>
          <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium group-hover:gap-2.5 transition-all">
            Learn more
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </a>
    </aside>
  );
}
