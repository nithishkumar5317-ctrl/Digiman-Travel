import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, CheckCircle2, MessageCircle, XCircle} from 'lucide-react';
import {VehicleItem, VehicleSilhouette, buildWhatsAppUrl} from '../data/travelData';
import {EASE_OUT_EXPO, RevealBlock} from './MotionPrimitives';

interface VehicleFleetSectionProps {
  vehicles: VehicleItem[];
  onSelectVehicle: (vehicle: VehicleItem) => void;
}

type FleetFilter = 'all' | 'available' | 'car' | 'suv-group';

function VehicleIllustration({
  silhouette,
  available,
}: {
  silhouette: VehicleSilhouette;
  available: boolean;
}) {
  const strokeColor = available ? '#0F6B52' : '#6D7A76';
  const fillAccent = available ? '#DCEEE8' : '#E3E7E6';

  switch (silhouette) {
    case 'hatchback':
      return (
        <svg viewBox="0 0 220 90" className="h-20 w-auto" aria-hidden="true">
          <path
            d="M32 58 L38 40 Q48 24 78 24 L126 24 Q148 24 166 40 L184 44 Q192 46 192 56 L192 62 L28 62 Z"
            fill={fillAccent}
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M74 28 L124 28 Q142 28 156 42 L62 42 Q66 28 74 28 Z"
            fill="#FAFBFB"
            stroke={strokeColor}
            strokeWidth="1.6"
          />
          <line x1="106" y1="28" x2="106" y2="42" stroke={strokeColor} strokeWidth="1.5" />
          <circle cx="64" cy="64" r="12" fill="#0F1B18" />
          <circle cx="64" cy="64" r="5.5" fill="#FAFBFB" />
          <circle cx="158" cy="64" r="12" fill="#0F1B18" />
          <circle cx="158" cy="64" r="5.5" fill="#FAFBFB" />
        </svg>
      );
    case 'sedan':
      return (
        <svg viewBox="0 0 220 90" className="h-20 w-auto" aria-hidden="true">
          <path
            d="M22 58 L26 44 L52 38 Q70 22 98 22 L134 22 Q156 22 174 39 L198 44 Q202 47 202 58 L202 62 L20 62 Z"
            fill={fillAccent}
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M66 39 L84 26 L132 26 Q150 26 164 39 Z"
            fill="#FAFBFB"
            stroke={strokeColor}
            strokeWidth="1.6"
          />
          <line x1="110" y1="26" x2="110" y2="39" stroke={strokeColor} strokeWidth="1.5" />
          <circle cx="58" cy="64" r="12" fill="#0F1B18" />
          <circle cx="58" cy="64" r="5.5" fill="#FAFBFB" />
          <circle cx="164" cy="64" r="12" fill="#0F1B18" />
          <circle cx="164" cy="64" r="5.5" fill="#FAFBFB" />
        </svg>
      );
    case 'suv':
    case 'premium-suv':
      return (
        <svg viewBox="0 0 220 90" className="h-20 w-auto" aria-hidden="true">
          <path
            d="M24 58 L28 36 Q32 20 56 20 L142 20 Q164 20 180 38 L198 43 Q202 46 202 58 L202 62 L22 62 Z"
            fill={fillAccent}
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M42 38 L52 25 L140 25 Q156 25 168 38 Z"
            fill="#FAFBFB"
            stroke={strokeColor}
            strokeWidth="1.6"
          />
          <line x1="88" y1="25" x2="88" y2="38" stroke={strokeColor} strokeWidth="1.5" />
          <line x1="130" y1="25" x2="130" y2="38" stroke={strokeColor} strokeWidth="1.5" />
          <circle cx="58" cy="64" r="13" fill="#0F1B18" />
          <circle cx="58" cy="64" r="6" fill="#FAFBFB" />
          <circle cx="164" cy="64" r="13" fill="#0F1B18" />
          <circle cx="164" cy="64" r="6" fill="#FAFBFB" />
        </svg>
      );
    case 'tempo':
      return (
        <svg viewBox="0 0 220 90" className="h-20 w-auto" aria-hidden="true">
          <path
            d="M22 60 L24 22 Q26 16 36 16 L154 16 Q172 16 184 36 L196 42 Q200 45 200 58 L200 62 L22 62 Z"
            fill={fillAccent}
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect
            x="34"
            y="24"
            width="108"
            height="16"
            rx="2"
            fill="#FAFBFB"
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <path
            d="M150 24 L164 24 L176 40 L150 40 Z"
            fill="#FAFBFB"
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <line x1="68" y1="24" x2="68" y2="40" stroke={strokeColor} strokeWidth="1.4" />
          <line x1="104" y1="24" x2="104" y2="40" stroke={strokeColor} strokeWidth="1.4" />
          <circle cx="56" cy="64" r="12" fill="#0F1B18" />
          <circle cx="56" cy="64" r="5.5" fill="#FAFBFB" />
          <circle cx="166" cy="64" r="12" fill="#0F1B18" />
          <circle cx="166" cy="64" r="5.5" fill="#FAFBFB" />
        </svg>
      );
    case 'coach':
      return (
        <svg viewBox="0 0 220 90" className="h-20 w-auto" aria-hidden="true">
          <rect
            x="18"
            y="14"
            width="182"
            height="48"
            rx="7"
            fill={fillAccent}
            stroke={strokeColor}
            strokeWidth="2.2"
          />
          <rect
            x="28"
            y="22"
            width="134"
            height="17"
            rx="2"
            fill="#FAFBFB"
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <path
            d="M170 22 L190 22 L192 42 L170 42 Z"
            fill="#FAFBFB"
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <line x1="60" y1="22" x2="60" y2="39" stroke={strokeColor} strokeWidth="1.4" />
          <line x1="94" y1="22" x2="94" y2="39" stroke={strokeColor} strokeWidth="1.4" />
          <line x1="128" y1="22" x2="128" y2="39" stroke={strokeColor} strokeWidth="1.4" />
          <circle cx="54" cy="64" r="12" fill="#0F1B18" />
          <circle cx="54" cy="64" r="5.5" fill="#FAFBFB" />
          <circle cx="164" cy="64" r="12" fill="#0F1B18" />
          <circle cx="164" cy="64" r="5.5" fill="#FAFBFB" />
        </svg>
      );
  }
}

export function VehicleFleetSection({vehicles, onSelectVehicle}: VehicleFleetSectionProps) {
  const [filter, setFilter] = useState<FleetFilter>('all');

  const availableCount = vehicles.filter((v) => v.available).length;
  const unavailableCount = vehicles.length - availableCount;

  const filteredVehicles = vehicles.filter((vehicle) => {
    if (filter === 'all') return true;
    if (filter === 'available') return vehicle.available;
    if (filter === 'car') return vehicle.category === 'car';
    return vehicle.category === 'suv' || vehicle.category === 'group';
  });

  const filterTabs: {id: FleetFilter; label: string}[] = [
    {id: 'all', label: 'All Vehicles'},
    {id: 'available', label: 'Available Now'},
    {id: 'car', label: 'Hatchbacks & Sedans'},
    {id: 'suv-group', label: 'SUVs & Group Vans'},
  ];

  return (
    <section id="vehicles" className="border-b border-[#0F1B18]/10 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <RevealBlock className="max-w-2xl">
            <p className="text-sm font-semibold text-[#0F6B52]">Vehicle Fleet &amp; Availability</p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#0F1B18] sm:text-4xl">
              Check which vehicles are ready for your trip
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#42524D]">
              View current vehicle types and live trip availability across compact city cars,
              family SUVs, and group travellers departing from Coimbatore.
            </p>
            <p className="mt-2 font-mono text-xs tabular-nums text-[#566862]">
              {availableCount} available for trip <span aria-hidden="true">·</span>{' '}
              {unavailableCount} currently unavailable
            </p>
          </RevealBlock>

          <div
            role="group"
            aria-label="Filter vehicle fleet"
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-[#0F1B18]/10 bg-[#F0F3F2] p-1"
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
                      layoutId="fleetFilterTab"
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

        {filteredVehicles.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#0F1B18]/10 bg-[#FAFBFB] p-8 text-center">
            <p className="text-base font-semibold text-[#0F1B18]">
              No vehicles match this filter right now.
            </p>
            <p className="mt-1 text-sm text-[#42524D]">
              Switch back to All Vehicles or call +91 6369127323 for upcoming dispatch slots.
            </p>
          </div>
        ) : (
          <motion.div layout className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredVehicles.map((vehicle, idx) => (
                <motion.article
                  key={vehicle.id}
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
                  className={`flex flex-col justify-between overflow-hidden rounded-xl border transition-colors duration-150 ${
                    vehicle.available
                      ? 'border-[#0F1B18]/10 bg-white hover:border-[#0F6B52]/40 hover:shadow-sm'
                      : 'border-[#0F1B18]/10 bg-[#FAFBFB]'
                  }`}
                >
                  <div>
                    {/* Architectural Vehicle Silhouette Panel */}
                    <div
                      className={`flex items-center justify-center border-b border-[#0F1B18]/8 px-6 py-6 ${
                        vehicle.available ? 'bg-[#F4F8F6]' : 'bg-[#F1F3F2]'
                      }`}
                    >
                      <VehicleIllustration
                        silhouette={vehicle.silhouette}
                        available={vehicle.available}
                      />
                    </div>

                    <div className="p-6">
                      {/* Availability Indicator with explicit icon + text (not hue-only, no pill) */}
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#566862]">{vehicle.categoryLabel}</span>
                        {vehicle.available ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F6B52]">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Available</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#9A4D18]">
                            <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Unavailable</span>
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-editorial text-xl font-semibold text-[#0F1B18]">
                        {vehicle.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#566862]">
                        {vehicle.exampleModels}
                      </p>

                      {/* Clean unboxed specs with tabular figures */}
                      <p className="mt-3 border-t border-[#0F1B18]/8 pt-3 font-mono text-xs tabular-nums text-[#42524D]">
                        {vehicle.seats} <span aria-hidden="true">·</span> {vehicle.luggage}{' '}
                        <span aria-hidden="true">·</span> {vehicle.comfort}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-[#42524D]">
                        {vehicle.idealFor}
                      </p>

                      <p
                        className={`mt-3 text-xs leading-relaxed ${
                          vehicle.available ? 'text-[#0F6B52]' : 'text-[#7C441D]'
                        }`}
                      >
                        {vehicle.availabilityNote}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-[#0F1B18]/8 px-6 py-4">
                    {vehicle.available ? (
                      <button
                        type="button"
                        onClick={() => onSelectVehicle(vehicle)}
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F6B52] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0B533F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B52]"
                      >
                        <span>Book This Vehicle</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <a
                        href={buildWhatsAppUrl(
                          `Hello Digiman Travels Agency, I see "${vehicle.name}" is listed as unavailable right now. Could you let me know the next available slot or an alternative vehicle?`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#0F1B18]/15 bg-white px-4 py-2 text-sm font-semibold text-[#42524D] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F3F5F4] hover:text-[#0F1B18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B52]"
                      >
                        <MessageCircle className="h-4 w-4 text-[#0F6B52]" aria-hidden="true" />
                        <span>Enquire Next Slot</span>
                      </a>
                    )}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
