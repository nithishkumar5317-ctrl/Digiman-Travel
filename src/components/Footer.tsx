import {Lock} from 'lucide-react';
import {AGENCY_INFO, buildWhatsAppUrl} from '../data/travelData';
import {RevealBlock} from './MotionPrimitives';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({onOpenAdmin}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#0F1B18]/10 bg-[#0A1411] text-[#D6E4DF]">
      <RevealBlock className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="font-editorial text-xl font-semibold text-white">{AGENCY_INFO.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#B9C9C3]">
              {AGENCY_INFO.location} · Cab booking, airport transfers, local sightseeing, and
              customized Tamil Nadu &amp; South India tour planning.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-10 gap-y-6 text-sm">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#9CE0C9] uppercase">
                Explore
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a href="#services" className="transition-colors hover:text-white">
                    Services
                  </a>
                </li>
                <li>
                  <a href="#vehicles" className="transition-colors hover:text-white">
                    Vehicle Fleet
                  </a>
                </li>
                <li>
                  <a href="#destinations" className="transition-colors hover:text-white">
                    Destinations
                  </a>
                </li>
                <li>
                  <a href="#about" className="transition-colors hover:text-white">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#contact" className="transition-colors hover:text-white">
                    Contact &amp; Booking
                  </a>
                </li>
                <li>
                  <a href="#book-trip" className="transition-colors hover:text-white">
                    Book Your Trip
                  </a>
                </li>
                <li>
                  <a href="#security-policy" className="transition-colors hover:text-white">
                    Security &amp; Policy
                  </a>
                </li>
                <li className="pt-1">
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex items-center gap-1.5 py-0.5 text-xs text-[#9AB0A8] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CE0C9]"
                  >
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    <span>Admin Panel</span>
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold tracking-wider text-[#9CE0C9] uppercase">
                Contact
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href={AGENCY_INFO.phoneHref}
                    className="font-mono tabular-nums text-white transition-colors hover:text-[#9CE0C9]"
                  >
                    {AGENCY_INFO.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    WhatsApp Enquiry
                  </a>
                </li>
                <li className="text-[#B9C9C3]">{AGENCY_INFO.location}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-[#9AB0A8] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {AGENCY_INFO.name}. All rights reserved.
          </p>
          <p>Coimbatore, Tamil Nadu, India</p>
        </div>
      </RevealBlock>
    </footer>
  );
}
