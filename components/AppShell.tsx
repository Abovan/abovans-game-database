import { APP_NAME } from "@/lib/app-info";

/** Page frame shared by every screen: header bar plus a centered main area. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-touch max-w-6xl items-center px-4 py-2">
          <span className="text-lg font-semibold tracking-tight">{APP_NAME}</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
