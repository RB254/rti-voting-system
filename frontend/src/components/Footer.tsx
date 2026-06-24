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
            <li><a href="#" className="hover:text-amber-gold transition-colors">Help Center</a></li>
            <li><a href="https://www.rti.ac.ke/index.php/news-events" target="_blank" rel="noopener noreferrer" className="hover:text-amber-gold transition-colors">Campus News</a></li>
            <li><a href="#" className="hover:text-amber-gold transition-colors">Privacy Policy</a></li>
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-amber-gold mb-3">Institute</div>
          <ul className="space-y-2 text-sm">
            <li><a href="https://www.rti.ac.ke/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-gold transition-colors">RTI.ac.ke</a></li>
            <li><a href="#" className="hover:text-amber-gold transition-colors">Accessibility</a></li>
            <li><a href="mailto:elections@rti.ac.ke" className="hover:text-amber-gold transition-colors">Contact returning officer</a></li>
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
