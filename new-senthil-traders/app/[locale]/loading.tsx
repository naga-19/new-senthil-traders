export default function LocaleLoading() {
  return (
    <div className="animate-pulse">
      <div className="h-56 bg-forest-900/90" />
      <div className="container-site space-y-8 py-16">
        <div className="space-y-3">
          <div className="h-4 w-32 rounded bg-sage-200" />
          <div className="h-9 w-72 rounded bg-sage-200" />
          <div className="h-4 w-full max-w-xl rounded bg-sage-100" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-sage-200 bg-white">
              <div className="aspect-[4/3] bg-sage-100" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 rounded bg-sage-200" />
                <div className="h-3 w-full rounded bg-sage-100" />
                <div className="h-3 w-4/5 rounded bg-sage-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
