import { AppShell } from "@/components/AppShell";

const steps = [
  "Skeleton",
  "Data model",
  "Admin and profiles",
  "Platforms and Setups",
  "Add game, detail, edit",
  "Library",
  "Binder print and export",
];

export default function HomePage() {
  return (
    <AppShell>
      <section className="rounded-card border border-line bg-surface p-6 shadow-card">
        <h1 className="text-2xl font-semibold">It works!</h1>
        <p className="mt-2 text-ink-muted">
          The app is running behind HTTPS. The game library will appear here as the prototype is built.
        </p>
        <ol className="mt-6 grid gap-2 sm:grid-cols-2">
          {steps.map((step, i) => (
            <li
              key={step}
              className="flex min-h-touch items-center gap-3 rounded-control border border-line bg-surface-raised px-3"
            >
              <span
                className={
                  i === 0
                    ? "flex size-7 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-ink"
                    : "flex size-7 items-center justify-center rounded-full border border-line text-sm text-ink-muted"
                }
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span className={i === 0 ? "font-medium" : "text-ink-muted"}>
                {step}
                {i === 0 && <span className="sr-only"> (done)</span>}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </AppShell>
  );
}
