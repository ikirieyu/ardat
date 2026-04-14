import { cn } from "@/lib/utils";

interface PublicLayoutProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * PublicLayout - Wraps all public-facing pages
 * 
 * Structure:
 * - Skip to content link (accessibility)
 * - Navbar (fixed top)
 * - Main content (flex-1, fills remaining space)
 * - Footer
 * - BackToTop + WhatsappFloat
 * 
 * Dark mode: Fully supported via design tokens
 * Responsive: Mobile-first, adapts to all screen sizes
 */
export function PublicLayout({ children, className }: PublicLayoutProps) {
  return (
    <div className={cn("flex min-h-screen flex-col", className)}>
      {/* Accessibility: Skip to content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:shadow-lg"
      >
        Langsung ke konten
      </a>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {children}
      </main>
    </div>
  );
}

/**
 * MaintenanceLayout - Shows maintenance mode screen
 */
export function MaintenanceLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 text-center">
      <div className="max-w-md w-full bg-card border border-border p-8 rounded-2xl shadow-xl relative overflow-hidden">
        {/* Decorative blur elements */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-warning/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-danger/20 rounded-full blur-3xl" />

        <div className="relative">
          <div className="w-20 h-20 bg-warning/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-warning"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.42 15.17l-5.384 3.174A1.103 1.103 0 014.527 17.31l1.236-5.947a1.1 1.1 0 00-.337-.989L1.08 6.334a1.102 1.102 0 01.606-1.89l6.083-.518a1.1 1.1 0 00.864-.52l2.723-5.196a1.1 1.1 0 011.926 0l2.723 5.196a1.1 1.1 0 00.864.52l6.083.518a1.1 1.1 0 01.606 1.89l-4.346 4.039a1.1 1.1 0 00-.337.989l1.236 5.947a1.103 1.103 0 01-1.509 1.034l-5.384-3.174a1.1 1.1 0 00-1.116 0z"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-bold font-display mb-3 text-foreground">
            Situs Sedang Diperbaiki
          </h1>
          <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
            Mohon maaf, website komunitas ARDAT saat ini sedang dalam mode perbaikan (maintenance) untuk pembaruan sistem. Silakan kembali beberapa saat lagi.
          </p>

          <div className="inline-flex items-center gap-2 px-4 py-2 bg-warning/10 text-warning rounded-full text-xs font-semibold">
            <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            Maintenance Mode Active
          </div>
        </div>
      </div>
    </div>
  );
}
