import {FormEvent, useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  Calendar,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  AGENCY_INFO,
  ServiceItem,
  TripBooking,
  VehicleItem,
  buildWhatsAppUrl,
} from '../data/travelData';
import {EASE_OUT_EXPO, RevealBlock} from './MotionPrimitives';

interface BookTripSectionProps {
  services: ServiceItem[];
  vehicles: VehicleItem[];
  preselectedService?: string;
  preselectedDestination?: string;
  preselectedVehicleId?: string;
  onBookingCreated?: () => void;
}

type TripType = TripBooking['tripType'];

interface BookingFormState {
  name: string;
  phone: string;
  email: string;
  service: string;
  vehicleId: string;
  tripType: TripType;
  pickupLocation: string;
  destination: string;
  travelDate: string;
  returnDate: string;
  passengers: string;
  notes: string;
}

interface BookingFormErrors {
  name?: string;
  phone?: string;
  email?: string;
  pickupLocation?: string;
  destination?: string;
  travelDate?: string;
  vehicleId?: string;
  policy?: string;
}

const SECURITY_POLICY_CONDITIONS = [
  {
    index: '01',
    title: 'Official Desk Coordination',
    detail:
      'Pickup confirmations, driver details, and route updates are shared directly from our Coimbatore desk (+91 6369127323).',
  },
  {
    index: '02',
    title: 'Customer Data Privacy',
    detail:
      'Your contact information and itinerary notes are used solely to arrange your trip and are never shared with third parties.',
  },
  {
    index: '03',
    title: 'Schedule & Cancellation Notice',
    detail:
      'Please notify us promptly by phone or WhatsApp for pickup rescheduling, route changes, or trip cancellations.',
  },
  {
    index: '04',
    title: 'Safe Travel & Vehicle Care',
    detail:
      'Vehicles undergo routine inspection and cleaning before departure; seatbelts and safe ghat-driving limits apply on every trip.',
  },
  {
    index: '05',
    title: 'Capacity & Luggage Guidelines',
    detail:
      'Please mention oversized baggage or extra sightseeing stops beforehand so passenger comfort and safety limits are maintained.',
  },
];

const PICKUP_SHORTCUTS = [
  'Coimbatore Airport (CJB)',
  'Coimbatore Railway Junction',
  'Gandhipuram / RS Puram',
];

const TRIP_TYPES: TripType[] = ['One-Way', 'Round Trip', 'Local Sightseeing', 'Multi-Day Tour'];

export function BookTripSection({
  services,
  vehicles,
  preselectedService,
  preselectedDestination,
  preselectedVehicleId,
  onBookingCreated,
}: BookTripSectionProps) {
  const firstAvailableVehicle = vehicles.find((v) => v.available);

  const [form, setForm] = useState<BookingFormState>({
    name: '',
    phone: '',
    email: '',
    service: preselectedService || services[0]?.title || 'Cab Booking',
    vehicleId: preselectedVehicleId || firstAvailableVehicle?.id || '',
    tripType: 'Round Trip',
    pickupLocation: '',
    destination: preselectedDestination || '',
    travelDate: '',
    returnDate: '',
    passengers: '2',
    notes: '',
  });

  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<TripBooking | null>(null);
  const [copiedBooking, setCopiedBooking] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setForm((prev) => ({...prev, service: preselectedService}));
      setConfirmedBooking(null);
    }
  }, [preselectedService]);

  useEffect(() => {
    if (preselectedDestination) {
      setForm((prev) => ({
        ...prev,
        destination: preselectedDestination,
        service:
          prev.service === 'Cab Booking' && services.some((s) => s.title === 'Outstation Trips')
            ? 'Outstation Trips'
            : prev.service,
      }));
      setConfirmedBooking(null);
    }
  }, [preselectedDestination, services]);

  useEffect(() => {
    if (preselectedVehicleId) {
      const target = vehicles.find((v) => v.id === preselectedVehicleId);
      if (target && target.available) {
        setForm((prev) => ({...prev, vehicleId: target.id}));
        setConfirmedBooking(null);
      }
    }
  }, [preselectedVehicleId, vehicles]);

  // Keep selected vehicle valid if admin toggles availability
  useEffect(() => {
    const current = vehicles.find((v) => v.id === form.vehicleId);
    if (!current || !current.available) {
      const fallback = vehicles.find((v) => v.available);
      setForm((prev) => ({...prev, vehicleId: fallback?.id || ''}));
    }
  }, [vehicles, form.vehicleId]);

  const selectedVehicle = vehicles.find((v) => v.id === form.vehicleId) || null;
  const availableVehicles = vehicles.filter((v) => v.available);
  const unavailableVehicles = vehicles.filter((v) => !v.available);

  const validate = (): BookingFormErrors => {
    const next: BookingFormErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      next.phone = 'Please enter a valid 10-digit phone or WhatsApp number.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address or leave it blank.';
    }
    if (!form.pickupLocation.trim()) {
      next.pickupLocation = 'Please enter your Coimbatore pickup point.';
    }
    if (!form.destination.trim()) {
      next.destination = 'Please enter your destination or sightseeing route.';
    }
    if (!form.travelDate) {
      next.travelDate = 'Please select your preferred travel date.';
    }
    if (availableVehicles.length > 0 && (!selectedVehicle || !selectedVehicle.available)) {
      next.vehicleId = 'Please select an available vehicle for your trip.';
    }
    if (!policyAccepted) {
      next.policy = 'Please confirm that you have reviewed the Security & Policy conditions.';
    }
    return next;
  };

  const formatBookingMessage = (booking: TripBooking) => {
    const lines = [
      `Hello ${AGENCY_INFO.name}, I have submitted a trip booking (${booking.id}):`,
      `• Name: ${booking.name}`,
      `• Phone: ${booking.phone}`,
      `• Service: ${booking.service}`,
      `• Trip Type: ${booking.tripType}`,
      `• Vehicle: ${booking.vehicleName}`,
      `• Pickup: ${booking.pickupLocation}`,
      `• Destination: ${booking.destination}`,
      `• Travel Date: ${booking.travelDate || 'Flexible'}`,
      booking.returnDate ? `• Return Date: ${booking.returnDate}` : null,
      `• Travelers: ${booking.passengers}`,
      booking.notes ? `• Notes: ${booking.notes}` : null,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      service: form.service,
      vehicleId: selectedVehicle?.id || '',
      vehicleName: selectedVehicle?.name || 'Any Available Vehicle',
      tripType: form.tripType,
      pickupLocation: form.pickupLocation.trim(),
      destination: form.destination.trim(),
      travelDate: form.travelDate,
      returnDate:
        form.tripType === 'Round Trip' || form.tripType === 'Multi-Day Tour'
          ? form.returnDate || undefined
          : undefined,
      passengers: form.passengers || '2',
      notes: form.notes.trim() || undefined,
    };

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as {error?: string};
        throw new Error(errData.error || 'Could not save booking right now.');
      }

      const data = (await response.json()) as {booking: TripBooking};
      setConfirmedBooking(data.booking);
      setCopiedBooking(false);
      onBookingCreated?.();
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit booking right now. Please try WhatsApp or call +91 6369127323.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyBooking = async () => {
    if (!confirmedBooking) return;
    try {
      await navigator.clipboard.writeText(formatBookingMessage(confirmedBooking));
      setCopiedBooking(true);
      setTimeout(() => setCopiedBooking(false), 2500);
    } catch {
      setCopiedBooking(false);
    }
  };

  const todayMin = new Date().toISOString().split('T')[0];
  const needsReturnDate = form.tripType === 'Round Trip' || form.tripType === 'Multi-Day Tour';

  return (
    <section
      id="book-trip"
      className="border-t border-[#0F1B18]/10 bg-[#F3F5F4] py-16 sm:py-24"
      aria-labelledby="book-trip-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="max-w-2xl">
          <p className="text-sm font-semibold text-[#0F6B52]">Book Your Trip</p>
          <h2
            id="book-trip-heading"
            className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#0F1B18] sm:text-4xl"
          >
            Reserve your vehicle &amp; travel schedule
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#42524D]">
            Select an available vehicle, choose your Coimbatore pickup point and destination, and
            submit your trip booking directly to Digiman Travels Agency.
          </p>
        </RevealBlock>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Booking Form */}
          <RevealBlock delay={0.05} className="lg:col-span-8">
            <div className="rounded-xl border border-[#0F1B18]/10 bg-white p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {confirmedBooking ? (
                  <motion.div
                    key="booking-confirmed"
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -10}}
                    transition={{duration: 0.25, ease: EASE_OUT_EXPO}}
                    role="status"
                    className="space-y-6 py-2"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-6 w-6 shrink-0 text-[#0F6B52]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-xs font-medium text-[#0F6B52]">
                          Booking Reference · {confirmedBooking.id}
                        </p>
                        <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#0F1B18]">
                          Trip request received for {confirmedBooking.name}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#42524D]">
                          Your booking request has been logged with our Coimbatore desk. Send a
                          quick WhatsApp confirmation or call{' '}
                          <a
                            href={AGENCY_INFO.phoneHref}
                            className="font-mono font-semibold text-[#0F6B52] underline"
                          >
                            {AGENCY_INFO.phoneDisplay}
                          </a>{' '}
                          to finalize pickup timing.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#0F1B18]/10 bg-[#FAFBFB] p-5 text-sm text-[#0F1B18]">
                      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <dt className="text-xs text-[#566862]">Service &amp; Trip Type</dt>
                          <dd className="mt-0.5 font-medium">
                            {confirmedBooking.service} · {confirmedBooking.tripType}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#566862]">Selected Vehicle</dt>
                          <dd className="mt-0.5 font-medium">{confirmedBooking.vehicleName}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#566862]">Pickup Point</dt>
                          <dd className="mt-0.5 font-medium">{confirmedBooking.pickupLocation}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#566862]">Destination</dt>
                          <dd className="mt-0.5 font-medium">{confirmedBooking.destination}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#566862]">Travel Dates</dt>
                          <dd className="mt-0.5 font-mono text-xs tabular-nums font-medium">
                            {confirmedBooking.travelDate || 'Flexible'}
                            {confirmedBooking.returnDate ? ` → ${confirmedBooking.returnDate}` : ''}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#566862]">Contact &amp; Travelers</dt>
                          <dd className="mt-0.5 font-mono text-xs tabular-nums font-medium">
                            {confirmedBooking.phone} · {confirmedBooking.passengers} traveler(s)
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <motion.a
                        whileHover={{y: -1}}
                        whileTap={{scale: 0.98}}
                        href={buildWhatsAppUrl(formatBookingMessage(confirmedBooking))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0F6B52] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0B533F]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Send via WhatsApp</span>
                      </motion.a>

                      <button
                        type="button"
                        onClick={handleCopyBooking}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#0F1B18]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F1B18] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F3F5F4]"
                      >
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>{copiedBooking ? 'Copied Summary' : 'Copy Details'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmedBooking(null)}
                        className="inline-flex min-h-[44px] items-center justify-center px-3 py-2 text-sm font-medium text-[#42524D] hover:text-[#0F1B18]"
                      >
                        Book Another Trip
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="booking-form"
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -10}}
                    transition={{duration: 0.25, ease: EASE_OUT_EXPO}}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-6"
                  >
                    {/* Step 1: Trip Type & Service */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="book-service"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Travel Service
                        </label>
                        <select
                          id="book-service"
                          value={form.service}
                          onChange={(e) => setForm({...form, service: e.target.value})}
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 text-sm text-[#0F1B18] transition-colors focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        >
                          {services.map((service) => (
                            <option key={service.id} value={service.title}>
                              {service.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <span className="block text-sm font-medium text-[#0F1B18]">Trip Format</span>
                        <div
                          role="group"
                          aria-label="Trip format"
                          className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-lg border border-[#0F1B18]/10 bg-[#F0F3F2] p-1"
                        >
                          {TRIP_TYPES.map((type) => {
                            const active = form.tripType === type;
                            return (
                              <button
                                key={type}
                                type="button"
                                onClick={() => setForm({...form, tripType: type})}
                                className={`min-h-[36px] rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                                  active
                                    ? 'bg-white text-[#0F1B18] shadow-xs'
                                    : 'text-[#42524D] hover:text-[#0F1B18]'
                                }`}
                              >
                                {type}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Step 2: Vehicle Selector with live Available / Unavailable states */}
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="block text-sm font-medium text-[#0F1B18]">
                          Choose Vehicle <span className="text-[#0F6B52]">*</span>
                        </label>
                        <span className="font-mono text-xs tabular-nums text-[#566862]">
                          {availableVehicles.length} available · {unavailableVehicles.length}{' '}
                          unavailable
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {vehicles.map((vehicle) => {
                          const isSelected = form.vehicleId === vehicle.id && vehicle.available;
                          return (
                            <button
                              key={vehicle.id}
                              type="button"
                              disabled={!vehicle.available}
                              onClick={() => {
                                if (vehicle.available) {
                                  setForm({...form, vehicleId: vehicle.id});
                                  setErrors((prev) => ({...prev, vehicleId: undefined}));
                                }
                              }}
                              className={`flex flex-col justify-between rounded-lg border p-3.5 text-left transition-colors ${
                                !vehicle.available
                                  ? 'cursor-not-allowed border-[#0F1B18]/10 bg-[#FAFBFB] opacity-70'
                                  : isSelected
                                    ? 'border-[#0F6B52] bg-[#F2F8F5]'
                                    : 'border-[#0F1B18]/15 bg-white hover:border-[#0F6B52]/50'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-sm font-semibold text-[#0F1B18]">
                                  {vehicle.name}
                                </span>
                                {vehicle.available ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F6B52] whitespace-nowrap shrink-0">
                                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Available</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A4D18] whitespace-nowrap shrink-0">
                                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Unavailable</span>
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 font-mono text-xs tabular-nums text-[#566862]">
                                {vehicle.seats} · {vehicle.luggage}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                      {errors.vehicleId && (
                        <p className="mt-1.5 text-xs font-medium text-red-700">{errors.vehicleId}</p>
                      )}
                    </div>

                    {/* Step 3: Route */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="book-pickup"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Pickup Location <span className="text-[#0F6B52]">*</span>
                        </label>
                        <input
                          id="book-pickup"
                          type="text"
                          required
                          value={form.pickupLocation}
                          onChange={(e) => setForm({...form, pickupLocation: e.target.value})}
                          placeholder="e.g., Coimbatore Airport or RS Puram"
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 text-sm text-[#0F1B18] placeholder:text-[#788882] transition-colors focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        />
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {PICKUP_SHORTCUTS.map((spot) => (
                            <button
                              key={spot}
                              type="button"
                              onClick={() => setForm({...form, pickupLocation: spot})}
                              className="rounded-md border border-[#0F1B18]/12 bg-[#FAFBFB] px-2.5 py-1 text-xs text-[#42524D] transition-colors hover:border-[#0F6B52]/40 hover:text-[#0F1B18]"
                            >
                              {spot}
                            </button>
                          ))}
                        </div>
                        {errors.pickupLocation && (
                          <p className="mt-1 text-xs font-medium text-red-700">
                            {errors.pickupLocation}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="book-destination"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Destination / Drop Route <span className="text-[#0F6B52]">*</span>
                        </label>
                        <input
                          id="book-destination"
                          type="text"
                          required
                          value={form.destination}
                          onChange={(e) => setForm({...form, destination: e.target.value})}
                          placeholder="e.g., Ooty & Coonoor, Kodaikanal, Madurai"
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 text-sm text-[#0F1B18] placeholder:text-[#788882] transition-colors focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        />
                        {errors.destination && (
                          <p className="mt-1 text-xs font-medium text-red-700">
                            {errors.destination}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Step 4: Dates & Travelers */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="book-date"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Travel Date <span className="text-[#0F6B52]">*</span>
                        </label>
                        <input
                          id="book-date"
                          type="date"
                          min={todayMin}
                          required
                          value={form.travelDate}
                          onChange={(e) => setForm({...form, travelDate: e.target.value})}
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 text-sm tabular-nums text-[#0F1B18] transition-colors focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        />
                        {errors.travelDate && (
                          <p className="mt-1 text-xs font-medium text-red-700">
                            {errors.travelDate}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="book-return-date"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Return Date {needsReturnDate ? '(Optional)' : '(N/A)'}
                        </label>
                        <input
                          id="book-return-date"
                          type="date"
                          disabled={!needsReturnDate}
                          min={form.travelDate || todayMin}
                          value={needsReturnDate ? form.returnDate : ''}
                          onChange={(e) => setForm({...form, returnDate: e.target.value})}
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 text-sm tabular-nums text-[#0F1B18] transition-colors focus:border-[#0F6B52] focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="book-passengers"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Passengers
                        </label>
                        <input
                          id="book-passengers"
                          type="number"
                          min={1}
                          max={60}
                          value={form.passengers}
                          onChange={(e) => setForm({...form, passengers: e.target.value})}
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 font-mono text-sm tabular-nums text-[#0F1B18] transition-colors focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Step 5: Traveler Contact */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="book-name"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Full Name <span className="text-[#0F6B52]">*</span>
                        </label>
                        <input
                          id="book-name"
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm({...form, name: e.target.value})}
                          placeholder="Your full name"
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 text-sm text-[#0F1B18] placeholder:text-[#788882] transition-colors focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        />
                        {errors.name && (
                          <p className="mt-1 text-xs font-medium text-red-700">{errors.name}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="book-phone"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Phone / WhatsApp <span className="text-[#0F6B52]">*</span>
                        </label>
                        <input
                          id="book-phone"
                          type="tel"
                          required
                          value={form.phone}
                          onChange={(e) => setForm({...form, phone: e.target.value})}
                          placeholder="+91 98XXXXXXXX"
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 font-mono text-sm tabular-nums text-[#0F1B18] placeholder:font-sans placeholder:text-[#788882] transition-colors focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs font-medium text-red-700">{errors.phone}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="book-email"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Email (Optional)
                        </label>
                        <input
                          id="book-email"
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({...form, email: e.target.value})}
                          placeholder="you@example.com"
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 text-sm text-[#0F1B18] placeholder:text-[#788882] transition-colors focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs font-medium text-red-700">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="book-notes"
                        className="block text-sm font-medium text-[#0F1B18]"
                      >
                        Pickup Time &amp; Special Instructions
                      </label>
                      <textarea
                        id="book-notes"
                        rows={2}
                        value={form.notes}
                        onChange={(e) => setForm({...form, notes: e.target.value})}
                        placeholder="Share preferred pickup time, flight number, child/elder comfort needs, or intermediate stops..."
                        className="mt-1.5 block w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2.5 text-sm text-[#0F1B18] placeholder:text-[#788882] transition-colors focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="rounded-lg border border-[#0F1B18]/10 bg-[#FAFBFB] p-4">
                      <label className="flex cursor-pointer items-start gap-3 text-sm text-[#0F1B18]">
                        <input
                          type="checkbox"
                          checked={policyAccepted}
                          onChange={(e) => {
                            setPolicyAccepted(e.target.checked);
                            if (e.target.checked) {
                              setErrors((prev) => ({...prev, policy: undefined}));
                            }
                          }}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[#0F6B52]"
                        />
                        <span className="leading-relaxed">
                          I agree to the{' '}
                          <a
                            href="#security-policy"
                            className="font-semibold text-[#0F6B52] underline underline-offset-2 hover:text-[#0B533F]"
                          >
                            Security &amp; Policy conditions
                          </a>{' '}
                          for safe travel, data privacy, and trip scheduling with Digiman Travels
                          Agency.
                        </span>
                      </label>
                      {errors.policy && (
                        <p className="mt-2 text-xs font-medium text-red-700">{errors.policy}</p>
                      )}
                    </div>

                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
                      >
                        {submitError}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <motion.button
                        type="submit"
                        disabled={submitting}
                        whileHover={{y: -1}}
                        whileTap={{scale: 0.98}}
                        transition={{duration: 0.15, ease: EASE_OUT_EXPO}}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0F6B52] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0B533F] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B52]"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>{submitting ? 'Submitting Booking...' : 'Confirm Trip Booking'}</span>
                      </motion.button>

                      <a
                        href={buildWhatsAppUrl(
                          `Hello ${AGENCY_INFO.name}, I would like to book ${selectedVehicle?.name || 'a vehicle'} for ${form.destination || 'a trip'} from ${form.pickupLocation || 'Coimbatore'}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#0F1B18]/15 bg-white px-5 py-3 text-sm font-semibold text-[#0F1B18] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F3F5F4]"
                      >
                        <MessageCircle className="h-4 w-4 text-[#0F6B52]" aria-hidden="true" />
                        <span>Book via WhatsApp</span>
                      </a>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </RevealBlock>

          {/* Right Summary Sidebar: Security & Policy Conditions before Trip Summary */}
          <RevealBlock delay={0.12} className="space-y-6 lg:col-span-4">
            <div
              id="security-policy"
              className="scroll-mt-24 rounded-xl border border-[#0F1B18]/10 bg-white p-6"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F6B52]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Security &amp; Policy</span>
              </div>
              <h3 className="mt-1 font-editorial text-xl font-semibold text-[#0F1B18]">
                Travel &amp; Booking Conditions
              </h3>
              <ul className="mt-4 space-y-3 border-t border-[#0F1B18]/10 pt-4 text-xs leading-relaxed text-[#42524D]">
                {SECURITY_POLICY_CONDITIONS.map((item) => (
                  <li key={item.index}>
                    <p className="font-semibold text-[#0F1B18]">
                      <span className="mr-1.5 font-mono text-[#0F6B52]">{item.index}.</span>
                      {item.title}
                    </p>
                    <p className="mt-0.5">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#0F1B18]/10 bg-white p-6">
              <p className="text-sm font-semibold text-[#0F6B52]">Trip Summary</p>
              <h3 className="mt-1 font-editorial text-xl font-semibold text-[#0F1B18]">
                {selectedVehicle ? selectedVehicle.name : 'Select an available vehicle'}
              </h3>

              {selectedVehicle ? (
                <div className="mt-4 space-y-3 border-t border-[#0F1B18]/10 pt-4 text-sm text-[#42524D]">
                  <p className="font-medium text-[#0F1B18]">{selectedVehicle.exampleModels}</p>
                  <p className="font-mono text-xs tabular-nums">
                    {selectedVehicle.seats} · {selectedVehicle.luggage}
                  </p>
                  <p className="text-xs leading-relaxed">{selectedVehicle.idealFor}</p>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F6B52]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Available for booking</span>
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-[#42524D]">
                  All fleet vehicles are currently marked unavailable. Please call or WhatsApp{' '}
                  {AGENCY_INFO.phoneDisplay} for immediate dispatch options.
                </p>
              )}

              <dl className="mt-5 space-y-3 border-t border-[#0F1B18]/10 pt-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F6B52]" aria-hidden="true" />
                  <div>
                    <dt className="text-[#566862]">Route</dt>
                    <dd className="font-medium text-[#0F1B18]">
                      {form.pickupLocation || 'Coimbatore'} → {form.destination || 'Destination'}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F6B52]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[#566862]">Schedule</dt>
                    <dd className="font-mono tabular-nums font-medium text-[#0F1B18]">
                      {form.travelDate || 'Select date'} ({form.tripType})
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F6B52]" aria-hidden="true" />
                  <div>
                    <dt className="text-[#566862]">Travelers</dt>
                    <dd className="font-mono tabular-nums font-medium text-[#0F1B18]">
                      {form.passengers || '2'} passenger(s)
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-[#0F1B18]/10 bg-[#0D1A16] p-6 text-white">
              <p className="text-sm font-semibold text-[#9CE0C9]">Need Immediate Dispatch?</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#D6E4DF]">
                Speak directly with Digiman Travels Agency for urgent airport pickups or custom
                multi-day quotes.
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                <a
                  href={AGENCY_INFO.phoneHref}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 font-mono text-sm font-semibold tabular-nums text-[#0F1B18] transition-colors hover:bg-[#E8EEEC]"
                >
                  <Phone className="h-4 w-4 text-[#0F6B52]" aria-hidden="true" />
                  <span>{AGENCY_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#0F6B52] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#138264]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
