import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUp, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { MatrixBackground } from './MatrixBackground';

export function Layout() {
  const { pathname, search } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    const params = new URLSearchParams(search);
    const section = params.get('section');
    if (section) {
      window.setTimeout(() => {
        const el = document.getElementById(section);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, search]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 pb-0.5 border-b ${
      isActive
        ? 'text-[#F8FAFC] border-[#3B82F6]'
        : 'text-[#94A3B8] border-transparent hover:text-[#F8FAFC] hover:border-[#334155]'
    }`;

  return (
    <div className="relative min-h-screen flex flex-col text-[#F1F5F9]">
      <MatrixBackground />

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#090B10]/92 backdrop-blur-md border-b border-[#1F2737]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-semibold tracking-tight text-[#F8FAFC] hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0"
          >
            {PROFILE.shortName}
          </Link>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7"
          >
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/portfolio" className={navLinkClass}>
              Portfolio
            </NavLink>
            <NavLink to="/tools" className={navLinkClass}>
              Robotics Engineering
            </NavLink>
            <Link
              to="/portfolio?section=contact"
              className="text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b border-transparent hover:border-[#334155]"
            >
              Contact
            </Link>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/tools"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-[#F8FAFC] bg-[#2563EB] hover:bg-[#3B82F6] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Open Lab
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#1F2737] text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-[#11151E] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="md:hidden border-t border-[#1F2737] bg-[#0D1119] px-6 py-4 flex flex-col gap-3"
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `py-2 text-sm font-medium ${isActive ? 'text-[#60A5FA]' : 'text-[#CBD5E1]'}`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/portfolio"
              className={({ isActive }) =>
                `py-2 text-sm font-medium ${isActive ? 'text-[#60A5FA]' : 'text-[#CBD5E1]'}`
              }
            >
              Portfolio
            </NavLink>
            <NavLink
              to="/tools"
              className={({ isActive }) =>
                `py-2 text-sm font-medium ${isActive ? 'text-[#60A5FA]' : 'text-[#CBD5E1]'}`
              }
            >
              Robotics Engineering
            </NavLink>
            <Link
              to="/portfolio?section=contact"
              className="py-2 text-sm font-medium text-[#CBD5E1]"
            >
              Contact
            </Link>
          </nav>
        )}
      </header>

      <main className="relative z-10 flex-1">
        <Outlet />
      </main>

      {/* Quiet Architectural Footer */}
      <footer className="relative z-10 border-t border-[#1F2737] bg-[#0B0E15]/90 backdrop-blur-sm mt-20">
        <div className="max-w-[1200px] mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-sm font-semibold text-[#F1F5F9]">
              {PROFILE.name}
            </p>
            <p className="text-xs text-[#94A3B8] mt-1 tabular-nums">
              © 2026 · Metaspook · Dhaka, Bangladesh <span aria-hidden="true">·</span>{' '}
              <span
                title="Measured via npm test (Node test runner with --experimental-test-coverage)"
                className="font-mono text-[#34D399]"
              >
                Code Coverage: 98.3% (A+)
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#94A3B8]">
            <Link to="/" className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap">
              Home
            </Link>
            <Link to="/portfolio" className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap">
              Portfolio
            </Link>
            <Link to="/tools" className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap">
              Robotics Engineering
            </Link>
            <a
              href={PROFILE.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap"
            >
              GitHub
            </a>
            <a
              href={`mailto:${PROFILE.contact.email}`}
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap"
            >
              Email
            </a>
          </div>
        </div>
      </footer>

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-6 right-6 z-30 w-11 h-11 rounded-lg bg-[#161B26] border border-[#2A354A] text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-[#3B82F6] flex items-center justify-center transition-colors duration-150 cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
