import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, Compass} from 'lucide-react';
import {DESTINATIONS, DestinationItem} from '../data/travelData';
import {EASE_OUT_EXPO, RevealBlock} from './MotionPrimitives';

interface DestinationsSectionProps {
  onSelectDestination: (destinationName: string) => void;
}

type DestinationFilter = 'all' | 'hill-stations' | 'heritage-coastal';

function DestinationCard({
  destination,
  index,
  onSelectDestination,
}: {
  destination: DestinationItem;
  index: number;
  onSelectDestination: (destinationName: string) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.article
      layout
      initial={{opacity: 0, y: 20, scale: 0.98}}
      whileInView={{opacity: 1, y: 0, scale: 1}}
      exit={{opacity: 0, scale: 0.96, transition: {duration: 0.16}}}
      viewport={{once: true, amount: 0.1}}
      whileHover={{y: -4}}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.05, 0.25),
        ease: EASE_OUT_EXPO,
      }}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#0F1B18]/10 bg-white transition-colors duration-150 hover:border-[#0F6B52]/40 hover:shadow-sm"
    >
      {destination.imageSrc ? (
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E8EEEC]">
          {!imgFailed ? (
            <img
              src={destination.imageSrc}
              alt={destination.imageAlt || destination.name}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#DCE8E4] to-[#C5D8D2] p-6 text-center text-[#0F1B18]">
              <Compass className="h-8 w-8 text-[#0F6B52]" aria-hidden="true" />
              <p className="mt-2 font-editorial text-lg font-semibold">{destination.name}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex aspect-[4/3] w-full flex-col justify-between bg-[#F0F4F2] p-6">
          <div className="flex items-center justify-between text-xs text-[#566862]">
            <span>Suggested Route</span>
            <Compass className="h-4 w-4 text-[#0F6B52] transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#0F6B52]">{destination.regionLabel}</p>
            <p className="mt-1 font-editorial text-2xl font-semibold text-[#0F1B18]">
              {destination.name}
            </p>
          </div>
          <p className="text-xs text-[#42524D]">{destination.travelContext}</p>
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="text-xs font-medium text-[#566862]">
            {destination.regionLabel} <span aria-hidden="true">·</span> {destination.travelContext}
          </p>

          <h3 className="mt-2 font-editorial text-xl font-semibold text-[#0F1B18]">
            {destination.name}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-[#42524D]">
            {destination.description}
          </p>

          <p className="mt-4 border-t border-[#0F1B18]/8 pt-3 text-xs text-[#566862]">
            {destination.highlights.join(' · ')}
          </p>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => onSelectDestination(destination.name)}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#0F6B52] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0B533F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B52]"
          >
            <span>Plan This Route</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function DestinationsSection({onSelectDestination}: DestinationsSectionProps) {
  const [regionFilter, setRegionFilter] = useState<DestinationFilter>('all');

  const filteredDestinations =
    regionFilter === 'all'
      ? DESTINATIONS
      : DESTINATIONS.filter((item) => item.category === regionFilter);

  const tabs: {id: DestinationFilter; label: string}[] = [
    {id: 'all', label: 'All Regions'},
    {id: 'hill-stations', label: 'Hill Stations'},
    {id: 'heritage-coastal', label: 'Heritage & Local'},
  ];

  return (
    <section id="destinations" className="border-b border-[#0F1B18]/10 bg-[#F3F5F4] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <RevealBlock className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#0F6B52] uppercase">
              Popular Destinations
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#0F1B18] sm:text-4xl">
              Explore Tamil Nadu &amp; South India from Coimbatore
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#42524D]">
              Discover misty Western Ghats hill stations, heritage temple circuits, and scenic
              weekend escapes departing directly from Coimbatore.
            </p>
          </RevealBlock>

          <div
            role="group"
            aria-label="Filter destination regions"
            className="inline-flex w-fit items-center gap-1 rounded-lg border border-[#0F1B18]/10 bg-white p-1"
          >
            {tabs.map((tab) => {
              const active = regionFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRegionFilter(tab.id)}
                  className={`relative min-h-[40px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F6B52] ${
                    active ? 'text-white' : 'text-[#42524D] hover:text-[#0F1B18]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="regionFilterPill"
                      transition={{type: 'spring', stiffness: 420, damping: 34}}
                      className="absolute inset-0 rounded-md bg-[#0F6B52]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div layout className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredDestinations.map((destination, idx) => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                index={idx}
                onSelectDestination={onSelectDestination}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
