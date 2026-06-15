import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-maroon-deep text-white/90 mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo variant="light" />
          <p className="mt-4 text-sm text-white/70 max-w-sm">
            Kenya Railways Training Institute — the official student elections platform.
            Anonymous ballots, transparent results, accountable leadership.
          </p>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-amber-gold mb-3">Platform</div>
          <ul className="space-y-2 text-sm">
            <li>Help Center</li>
            <li>Campus News</li>
            <li>Privacy</li>
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-amber-gold mb-3">Institute</div>
          <ul className="space-y-2 text-sm">
            <li>RTI.ac.ke</li>
            <li>Accessibility</li>
            <li>Contact returning officer</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 text-xs text-white/50 flex flex-wrap justify-between gap-2">
          <span>© {new Date().getFullYear()} Kenya Railways Training Institute</span>
          <span>The only vote that counts. Securely yours.</span>
        </div>
      </div>
    </footer>
  );
}
