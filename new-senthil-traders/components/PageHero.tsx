interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export default function PageHero({ eyebrow, title, subtitle }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 py-12 text-white sm:py-16 lg:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-earth-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-forest-500/20 blur-3xl"
      />
      <div className="container-site relative">
        <span className="eyebrow-light">{eyebrow}</span>
        <h1 className="mt-3 max-w-3xl font-display text-[clamp(1.65rem,3.6vw,3rem)] font-bold leading-tight text-white">
          {title}
        </h1>
        <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-forest-100/85 sm:mt-4 sm:text-base lg:text-lg">
          {subtitle}
        </p>
      </div>
    </section>
  );
}
