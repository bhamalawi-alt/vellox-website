import Link from "next/link";
import { englishAttrs, type Project } from "../lib/projects";
import { getUi } from "../content/ui";
import { arrow, localePath, type Locale } from "../lib/i18n";
import { BrandMark } from "./BrandLogo";
import { imageSources } from "../lib/project-images";

// Shows a project's cover image when one is set in the CMS, otherwise the
// branded placeholder below. The whole card links to the project page.

// Brand-blue placeholder covers, one shade per card, until real imagery lands.
const PLACEHOLDER_TONES = [
  "from-[#3730e8]/45 via-[#16143a] to-[#0a0a0a]",
  "from-[#3730e8]/30 via-[#121130] to-[#0a0a0a]",
  "from-[#3730e8]/20 via-[#0f0e24] to-[#0a0a0a]",
];

export function CaseStudyCard({
  study,
  index,
  total,
  locale = "en",
}: {
  study: Project;
  index: number;
  total: number;
  locale?: Locale;
}) {
  const ui = getUi(locale);
  const n = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  return (
    <article className="relative grid overflow-hidden rounded-3xl border border-white/10 bg-[#121212] text-white shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] transition-colors focus-within:border-white/40 hover:border-white/25 md:grid-cols-[1.15fr_1fr]">
      <div
        className={`relative flex aspect-[4/3] items-end bg-gradient-to-br p-6 md:aspect-auto md:min-h-[460px] ${
          PLACEHOLDER_TONES[index % PLACEHOLDER_TONES.length]
        }`}
      >
        {study.cover ? (
          <img
            {...imageSources(study.cover)}
            sizes="(min-width: 768px) 50vw, 100vw"
            alt={study.coverAlt || `${study.title} project`}
            loading="lazy"
            decoding="async"
            width={1200}
            height={900}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <>
            <span
              aria-hidden="true"
              className="display absolute start-6 top-4 text-[9rem] font-light leading-none text-white/10 md:text-[12rem]"
            >
              {study.title.charAt(0)}
            </span>
            <BrandMark height={28} className="relative h-7 w-auto opacity-60" />
          </>
        )}
      </div>
      <div className="flex flex-col p-6 md:p-10">
        <div className="mb-8 flex items-center justify-between gap-4">
          <ul className="flex flex-wrap gap-2" aria-label={ui.servicesDelivered}>
            {study.tags.map((tag) => (
              <li
                key={tag}
                {...englishAttrs(study, "tags")}
                className="rounded-full border border-white/20 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-white/80"
              >
                {tag}
              </li>
            ))}
          </ul>
          <span className="shrink-0 font-mono text-xs tabular-nums tracking-[0.2em] text-white/60">
            {n}
          </span>
        </div>
        <h3 className="display mb-4 text-3xl leading-tight md:text-5xl">
          {/* The ::after overlay stretches this link over the whole card. */}
          <Link
            href={localePath(locale, `/portfolio/${study.slug}`)}
            className="after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-white"
          >
            <span {...englishAttrs(study, "title")}>{study.title}</span>
          </Link>
        </h3>
        <p {...englishAttrs(study, "summary")} className="mb-10 max-w-[44ch] text-base leading-relaxed text-white/75">
          {study.summary}
        </p>
        {!study.translated ? (
          <p className="-mt-6 mb-10 text-sm text-white/60">{ui.englishOnlyNote}</p>
        ) : null}
        <dl className="mt-auto grid grid-cols-2 gap-6 border-t border-white/10 pt-6">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">{ui.details.location}</dt>
            <dd {...englishAttrs(study, "location")} className="mt-1 text-sm">{study.location}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">{ui.details.industry}</dt>
            <dd {...englishAttrs(study, "industry")} className="mt-1 text-sm">{study.industry}</dd>
          </div>
        </dl>
        <span aria-hidden="true" className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-white/80">
          {ui.viewProject} {arrow(locale)}
        </span>
      </div>
    </article>
  );
}
