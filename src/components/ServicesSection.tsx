import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight} from 'lucide-react';
import {ServiceItem} from '../data/travelData';
import {EASE_OUT_EXPO, RevealBlock} from './MotionPrimitives';

interface ServicesSectionProps {
  services: ServiceItem[];
  onSelectService: (serviceTitle: string) => void;
}

type FilterOption = 'all' | 'local' | 'outstation';

export function ServicesSection({services, onSelectService}: ServicesSectionProps) {
  const [filter, setFilter] = useState<FilterOption>('all');

  const filteredServices =
    filter === 'all' ? services : services.filter((service) => service.category === filter);

  const filterTabs: {id: FilterOption; label: string}[] = [
    {id: 'all', label: 'All Services'},
    {id: 'local', label: 'Local & Transfers'},
    {id: 'outstation', label: 'Outstation & Tours'},
  ];

  return (
    <section id="services" className="border-b border-[#0F1B18]/10 bg-[#FAFBFB] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <RevealBlock className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#0F6B52] uppercase">
              Travel Services
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#0F1B18] sm:text-4xl">
              Suggested travel offerings tailored around your itinerary
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#42524D]">
              The travel services below represent suggested offerings that can be customized or
              adjusted to match your exact route, vehicle preference, and agency schedule.
            </p>
          </RevealBlock>

          {/* Interactive segmented filter control with sliding layoutId indicator */}
          <div
            role="group"
            aria-label="Filter travel services"
            className="inline-flex w-fit items-center gap-1 rounded-lg border border-[#0F1B18]/10 bg-[#F0F3F2] p-1"
          >
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`relative min-h-[40px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F6B52] ${
                    active ? 'text-[#0F1B18]' : 'text-[#42524D] hover:text-[#0F1B18]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="serviceFilterPill"
                      transition={{type: 'spring', stiffness: 420, damping: 34}}
                      className="absolute inset-0 rounded-md bg-white shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Bento Grid with animated filter reflow */}
        <motion.div layout className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredServices.map((service: ServiceItem, idx: number) => {
              const spanClass =
                filter === 'all' && service.featured ? 'lg:col-span-2' : 'lg:col-span-1';
              return (
                <motion.article
                  key={service.id}
                  layout
                  initial={{opacity: 0, y: 18, scale: 0.98}}
                  whileInView={{opacity: 1, y: 0, scale: 1}}
                  exit={{opacity: 0, scale: 0.96, transition: {duration: 0.16}}}
                  viewport={{once: true, amount: 0.1}}
                  whileHover={{y: -4}}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(idx * 0.04, 0.24),
                    ease: EASE_OUT_EXPO,
                  }}
                  className={`group flex flex-col justify-between rounded-xl border border-[#0F1B18]/10 bg-white p-6 transition-colors duration-150 hover:border-[#0F6B52]/40 hover:shadow-sm ${spanClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs text-[#42524D]">
                      <span className="font-mono tabular-nums font-medium text-[#0F6B52]">
                        {service.index}
                      </span>
                      <span className="text-[#566862]">{service.categoryLabel}</span>
                    </div>

                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#0F1B18]">
                      {service.index}. {service.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#42524D]">
                      {service.summary}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-[#0F1B18]/8 pt-4 text-xs text-[#42524D]">
                      {service.highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span className="text-[#0F6B52]" aria-hidden="true">
                            ·
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#0F6B52] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0B533F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B52]"
                    >
                      <span>Enquire About This</span>
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
