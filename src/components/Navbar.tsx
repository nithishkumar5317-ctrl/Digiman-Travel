import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Menu, X} from 'lucide-react';
import {AGENCY_INFO} from '../data/travelData';
import {EASE_OUT_EXPO, ScrollProgressBar} from './MotionPrimitives';

interface NavbarProps {
  onBookClick: () => void;
}

export function Navbar({onBookClick}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    {label: 'Services', href: '#services'},
    {label: 'Vehicles', href: '#vehicles'},
    {label: 'Destinations', href: '#destinations'},
    {label: 'About', href: '#about'},
    {label: 'Contact', href: '#contact'},
  ];

  const handleMobileNav = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#0F1B18]/10 bg-[#FAFBFB]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-editorial text-lg font-semibold tracking-tight text-[#0F1B18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F6B52]"
        >
          {AGENCY_INFO.shortName}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#42524D]"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0F1B18] after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#0F6B52] after:transition-all after:duration-150 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F6B52]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.button
            type="button"
            onClick={onBookClick}
            whileHover={{y: -1}}
            whileTap={{scale: 0.98}}
            transition={{duration: 0.15, ease: EASE_OUT_EXPO}}
            className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0F6B52] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0B533F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B52]"
          >
            Book Your Trip
          </motion.button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#0F1B18]/15 text-[#0F1B18] md:hidden hover:bg-[#0F1B18]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B52]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Hairline scroll progress indicator */}
      <ScrollProgressBar />

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{opacity: 0, y: -8}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -8}}
            transition={{duration: 0.2, ease: EASE_OUT_EXPO}}
            className="border-t border-[#0F1B18]/10 bg-[#FAFBFB] px-4 py-4 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleMobileNav(item.href);
                  }}
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#0F1B18] hover:bg-[#0F1B18]/5"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onBookClick();
                }}
                className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0F6B52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B533F]"
              >
                Book Your Trip
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
