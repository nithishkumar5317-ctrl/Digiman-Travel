import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ShieldCheck} from 'lucide-react';
import {ABOUT_COMMITMENTS, AGENCY_INFO} from '../data/travelData';
import {EASE_OUT_EXPO, RevealBlock, StaggerContainer, StaggerItem} from './MotionPrimitives';

interface AboutSectionProps {
  onBookClick: () => void;
}

const EXPECTATION_GUIDES = {
  family: {
    label: 'Family & Leisure Travel',
    points: [
      'Unhurried itineraries designed around meal breaks, elder comfort, and scenic stops',
      'Clean, climate-controlled vehicles checked prior to every outstation departure',
      'Flexible sightseeing adjustments coordinated directly with our Coimbatore desk',
    ],
  },
  business: {
    label: 'Airport & Business Transfers',
    points: [
      'Timely pickups aligned with Coimbatore airport arrivals and railway schedules',
      'Direct point-to-point routes across industrial hubs, campuses, and neighboring cities',
      'Single point of contact by call or WhatsApp on +91 6369127323',
    ],
  },
};

export function AboutSection({onBookClick}: AboutSectionProps) {
  const [aboutImgFailed, setAboutImgFailed] = useState(false);
  const [activeGuide, setActiveGuide] = useState<'family' | 'business'>('family');

  const currentGuide = EXPECTATION_GUIDES[activeGuide];

  return (
    <section id="about" className="border-b border-[#0F1B18]/10 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial story column */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <RevealBlock>
                <p className="text-xs font-semibold tracking-wider text-[#0F6B52] uppercase">
                  About Us
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#0F1B18] sm:text-4xl">
                  Dependable travel assistance rooted in Coimbatore
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#42524D]">
                  {AGENCY_INFO.name} focuses on making road travel across Coimbatore, Tamil Nadu, and
                  South India straightforward, comfortable, and stress-free. Whether you are planning a
                  short airport transfer or a multi-day hill-station retreat, our priority is
                  attentive communication and a smooth journey from pickup to return.
                </p>
              </RevealBlock>

              {/* 4 Honest Commitments */}
              <StaggerContainer className="mt-8 grid grid-cols-1 gap-x-6 gap-y-5 border-t border-[#0F1B18]/10 pt-6 sm:grid-cols-2">
                {ABOUT_COMMITMENTS.map((item) => (
                  <StaggerItem key={item.title}>
                    <h3 className="text-sm font-semibold text-[#0F1B18]">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#42524D]">{item.detail}</p>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>

            {/* Interactive Journey Expectations Switcher */}
            <RevealBlock delay={0.1} className="mt-8 rounded-xl border border-[#0F1B18]/10 bg-[#FAFBFB] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold tracking-wider text-[#566862] uppercase">
                  What to Expect
                </span>
                <div
                  role="group"
                  aria-label="Traveler experience guide"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#0F1B18]/10 bg-[#F0F3F2] p-1"
                >
                  <button
                    type="button"
                    onClick={() => setActiveGuide('family')}
                    className={`relative min-h-[36px] rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      activeGuide === 'family' ? 'text-[#0F1B18]' : 'text-[#42524D] hover:text-[#0F1B18]'
                    }`}
                  >
                    {activeGuide === 'family' && (
                      <motion.span
                        layoutId="guideTabPill"
                        transition={{type: 'spring', stiffness: 420, damping: 34}}
                        className="absolute inset-0 rounded-md bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">Family &amp; Leisure</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveGuide('business')}
                    className={`relative min-h-[36px] rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      activeGuide === 'business' ? 'text-[#0F1B18]' : 'text-[#42524D] hover:text-[#0F1B18]'
                    }`}
                  >
                    {activeGuide === 'business' && (
                      <motion.span
                        layoutId="guideTabPill"
                        transition={{type: 'spring', stiffness: 420, damping: 34}}
                        className="absolute inset-0 rounded-md bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">Business &amp; Transfers</span>
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeGuide}
                  initial={{opacity: 0, y: 8}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -8}}
                  transition={{duration: 0.2, ease: EASE_OUT_EXPO}}
                >
                  <p className="mt-3 text-sm font-semibold text-[#0F1B18]">{currentGuide.label}</p>
                  <ul className="mt-2.5 space-y-2 text-sm text-[#42524D]">
                    {currentGuide.points.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span className="text-[#0F6B52]" aria-hidden="true">
                          ·
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <div className="mt-5">
                <motion.button
                  type="button"
                  onClick={onBookClick}
                  whileHover={{y: -1}}
                  whileTap={{scale: 0.98}}
                  transition={{duration: 0.15, ease: EASE_OUT_EXPO}}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0F6B52] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0B533F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B52]"
                >
                  Discuss Your Travel Plan
                </motion.button>
              </div>
            </RevealBlock>
          </div>

          {/* Balanced full-height visual column */}
          <RevealBlock delay={0.12} className="lg:col-span-6">
            <div className="group relative h-full min-h-[340px] overflow-hidden rounded-xl border border-[#0F1B18]/10 bg-[#E8EEEC]">
              {!aboutImgFailed ? (
                <img
                  src="/src/assets/images/about_travel_journey_1796965664237.jpg"
                  alt="Comfortable touring SUV overlooking misty Western Ghats hills near Coimbatore"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setAboutImgFailed(true)}
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full min-h-[340px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#DCE8E4] to-[#C5D8D2] p-8 text-center text-[#0F1B18]">
                  <ShieldCheck className="h-10 w-10 text-[#0F6B52]" aria-hidden="true" />
                  <p className="mt-3 font-editorial text-xl font-semibold">
                    {AGENCY_INFO.name}
                  </p>
                  <p className="mt-1 text-sm text-[#42524D]">{AGENCY_INFO.location}</p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A1411]/85 via-[#0A1411]/45 to-transparent p-6 text-white">
                <p className="text-xs font-medium tracking-wide text-[#B9DFD2]">
                  {AGENCY_INFO.location}
                </p>
                <p className="mt-1 font-editorial text-lg font-medium text-white">
                  Comfortable journeys built around safety, clarity, and local route expertise.
                </p>
              </div>
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
