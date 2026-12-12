import {useRef, useState} from 'react';
import {motion, useScroll, useTransform} from 'motion/react';
import {ArrowRight, MessageCircle, Phone} from 'lucide-react';
import {AGENCY_INFO, buildWhatsAppUrl} from '../data/travelData';
import {EASE_OUT_EXPO} from './MotionPrimitives';

interface HeroSectionProps {
  onBookClick: () => void;
  onContactClick: () => void;
}

const COMMITMENT_STRIP = [
  {
    label: 'Coimbatore Base',
    detail: 'Serving city pickups, airport transfers & regional hubs',
  },
  {
    label: 'Outstation & Hills',
    detail: 'Nilgiris, Kodaikanal, Valparai, Kerala & Tamil Nadu',
  },
  {
    label: 'Tailored Travel',
    detail: 'Solo cabs, family holidays, and group tour packages',
  },
  {
    label: 'Direct Assistance',
    detail: 'Prompt booking support by phone or WhatsApp',
  },
];

export function HeroSection({onBookClick, onContactClick}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  const {scrollYProgress} = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);

  return (
    <section ref={heroRef} id="top" className="relative bg-[#0A1411] text-white">
      <div className="relative overflow-hidden">
        {/* Background photography with smooth initial settle and subtle scroll parallax */}
        <motion.div
          style={{y: parallaxY}}
          initial={{scale: 1.07}}
          animate={{scale: 1}}
          transition={{duration: 1.35, ease: EASE_OUT_EXPO}}
          className="absolute inset-0 will-change-transform"
        >
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/hero_nilgiri_journey_1796965664355.jpg"
              alt="Winding scenic mountain highway through lush green tea estates in the Nilgiri hills near Coimbatore"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div
              aria-hidden="true"
              className="h-full w-full bg-gradient-to-br from-[#0F2A22] via-[#13352B] to-[#0A1411]"
            />
          )}
        </motion.div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#07110E]/90 via-[#0A1713]/72 to-[#0A1713]/35"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <motion.p
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.45, ease: EASE_OUT_EXPO}}
              className="text-sm font-medium tracking-wide text-[#B9DFD2]"
            >
              {AGENCY_INFO.location} <span aria-hidden="true">·</span> {AGENCY_INFO.name}
            </motion.p>

            <motion.h1
              initial={{opacity: 0, y: 18}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.55, delay: 0.06, ease: EASE_OUT_EXPO}}
              className="mt-4 font-editorial text-[clamp(2.25rem,4.4vw,3.85rem)] font-semibold leading-[1.08] tracking-tight text-white"
            >
              Thoughtful journeys across Tamil Nadu &amp; South India
            </motion.h1>

            <motion.p
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.55, delay: 0.14, ease: EASE_OUT_EXPO}}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#E2ECE8] sm:text-lg"
            >
              From punctual Coimbatore airport pickups and local sightseeing to misty hill-station
              getaways and customized family tours, travel comfortably with attentive local support.
            </motion.p>

            {/* Primary & Secondary Actions */}
            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.5, delay: 0.22, ease: EASE_OUT_EXPO}}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <motion.button
                type="button"
                onClick={onBookClick}
                whileHover={{y: -2}}
                whileTap={{scale: 0.98}}
                transition={{duration: 0.16, ease: EASE_OUT_EXPO}}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0F6B52] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#138264] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Book Your Trip</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                onClick={onContactClick}
                whileHover={{y: -2}}
                whileTap={{scale: 0.98}}
                transition={{duration: 0.16, ease: EASE_OUT_EXPO}}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Contact Us
              </motion.button>
            </motion.div>

            {/* Direct Phone & WhatsApp quick access */}
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              transition={{duration: 0.5, delay: 0.3, ease: EASE_OUT_EXPO}}
              className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-sm text-[#D6E4DF]"
            >
              <a
                href={AGENCY_INFO.phoneHref}
                className="inline-flex min-h-[40px] items-center gap-2 font-mono tabular-nums text-white transition-colors hover:text-[#9CE0C9]"
              >
                <Phone className="h-4 w-4 text-[#63C7A6]" aria-hidden="true" />
                <span>{AGENCY_INFO.phoneDisplay}</span>
              </a>
              <span className="hidden text-white/35 sm:inline" aria-hidden="true">
                /
              </span>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 text-white transition-colors hover:text-[#9CE0C9]"
              >
                <MessageCircle className="h-4 w-4 text-[#63C7A6]" aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
              </a>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column commitment strip anchored below hero */}
      <div className="border-t border-white/10 bg-[#0D1A16]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-white/10 px-4 sm:grid-cols-2 sm:divide-y-0 sm:divide-x sm:px-6 lg:grid-cols-4 lg:px-8">
          {COMMITMENT_STRIP.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.45, delay: 0.25 + idx * 0.06, ease: EASE_OUT_EXPO}}
              className="py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0"
            >
              <p className="text-sm font-semibold text-white">{item.label}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#B9C9C3]">{item.detail}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
