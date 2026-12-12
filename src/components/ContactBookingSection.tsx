import {FormEvent, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {CheckCircle2, Copy, MapPin, MessageCircle, Phone, Send} from 'lucide-react';
import {AGENCY_INFO, ServiceItem, buildWhatsAppUrl} from '../data/travelData';
import {CoimbatoreMap} from './CoimbatoreMap';
import {EASE_OUT_EXPO, RevealBlock} from './MotionPrimitives';

interface ContactBookingSectionProps {
  services: ServiceItem[];
  onGoToBooking?: () => void;
}

interface ContactFormState {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}

interface ContactFormErrors {
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
}

export function ContactBookingSection({services, onGoToBooking}: ContactBookingSectionProps) {
  const [form, setForm] = useState<ContactFormState>({
    name: '',
    phone: '',
    email: '',
    subject: services[0]?.title || 'General Travel Enquiry',
    message: '',
  });

  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState<ContactFormState | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const validate = (): ContactFormErrors => {
    const nextErrors: ContactFormErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    const digitsOnly = form.phone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      nextErrors.phone = 'Please enter a valid 10-digit phone or WhatsApp number.';
    }
    if (form.email.trim()) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
      if (!emailOk) {
        nextErrors.email = 'Please enter a valid email address or leave it blank.';
      }
    }
    if (!form.message.trim() || form.message.trim().length < 5) {
      nextErrors.message = 'Please share a brief question or travel enquiry.';
    }
    return nextErrors;
  };

  const formatContactMessage = (data: ContactFormState) => {
    const lines = [
      `Hello ${AGENCY_INFO.name}, I have a travel enquiry:`,
      `• Name: ${data.name.trim()}`,
      `• Phone: ${data.phone.trim()}`,
      data.email.trim() ? `• Email: ${data.email.trim()}` : null,
      `• Topic: ${data.subject}`,
      `• Message: ${data.message.trim()}`,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitted({...form});
    setCopiedSummary(false);
  };

  const handleCopySummary = async () => {
    if (!submitted) return;
    try {
      await navigator.clipboard.writeText(formatContactMessage(submitted));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-[#FAFBFB] py-16 sm:py-24"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <RevealBlock className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#0F6B52] uppercase">
              Contact &amp; Booking Desk
            </p>
            <h2
              id="contact-heading"
              className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#0F1B18] sm:text-4xl"
            >
              Connect with Digiman Travels Agency in Coimbatore
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#42524D]">
              Call directly, message on WhatsApp, or send a quick enquiry below. Ready to confirm
              dates and choose a vehicle? Continue to the Book Your Trip form right below.
            </p>
          </RevealBlock>

          {onGoToBooking && (
            <button
              type="button"
              onClick={onGoToBooking}
              className="inline-flex min-h-[42px] w-fit items-center justify-center rounded-lg border border-[#0F6B52]/30 bg-white px-4 py-2 text-sm font-semibold text-[#0F6B52] whitespace-nowrap shrink-0 transition-colors hover:bg-[#0F6B52] hover:text-white"
            >
              Go to Book Your Trip Form
            </button>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Direct Contact Card + Contact Enquiry Form */}
          <RevealBlock delay={0.06} className="space-y-6 lg:col-span-6">
            <div className="rounded-xl border border-[#0F1B18]/10 bg-[#0D1A16] p-6 text-white">
              <p className="text-xs font-semibold tracking-wider text-[#9CE0C9] uppercase">
                Direct Contact
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-white">
                {AGENCY_INFO.name}
              </h3>

              <div className="mt-5 grid grid-cols-1 gap-4 border-t border-white/10 pt-5 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#63C7A6]" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#B9C9C3]">Phone (Click to Call)</p>
                    <a
                      href={AGENCY_INFO.phoneHref}
                      className="mt-0.5 inline-block font-mono text-base font-semibold tabular-nums text-white hover:text-[#9CE0C9]"
                    >
                      {AGENCY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#63C7A6]" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#B9C9C3]">Location</p>
                    <p className="mt-0.5 font-medium text-white">{AGENCY_INFO.location}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <motion.a
                  whileHover={{y: -1}}
                  whileTap={{scale: 0.98}}
                  href={AGENCY_INFO.phoneHref}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#0F1B18] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E8EEEC]"
                >
                  <Phone className="h-4 w-4 text-[#0F6B52]" aria-hidden="true" />
                  <span>Call Now</span>
                </motion.a>

                <motion.a
                  whileHover={{y: -1}}
                  whileTap={{scale: 0.98}}
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0F6B52] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#138264]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp Us</span>
                </motion.a>
              </div>
            </div>

            <div className="rounded-xl border border-[#0F1B18]/10 bg-white p-6">
              <h3 className="font-editorial text-xl font-semibold text-[#0F1B18]">
                Contact Enquiry Form
              </h3>
              <p className="mt-1 text-sm text-[#42524D]">
                Have a question about routes, custom packages, or airport coordination?
              </p>

              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="submitted"
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -10}}
                    transition={{duration: 0.25, ease: EASE_OUT_EXPO}}
                    role="status"
                    className="mt-5 space-y-5"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#0F6B52]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-base font-semibold text-[#0F1B18]">
                          Enquiry ready for {submitted.name}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#42524D]">
                          Send your message directly to our WhatsApp desk or call{' '}
                          <a
                            href={AGENCY_INFO.phoneHref}
                            className="font-mono font-semibold text-[#0F6B52] underline"
                          >
                            {AGENCY_INFO.phoneDisplay}
                          </a>
                          .
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#0F1B18]/10 bg-[#FAFBFB] p-4 text-xs text-[#0F1B18]">
                      <p className="font-semibold">{submitted.subject}</p>
                      <p className="mt-1 leading-relaxed text-[#42524D]">{submitted.message}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={buildWhatsAppUrl(formatContactMessage(submitted))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#0F6B52] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0B533F]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Send via WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#0F1B18]/15 bg-white px-4 py-2 text-sm font-semibold text-[#0F1B18] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F3F5F4]"
                      >
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>{copiedSummary ? 'Copied' : 'Copy'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubmitted(null)}
                        className="inline-flex min-h-[42px] items-center justify-center px-3 py-2 text-sm font-medium text-[#42524D] hover:text-[#0F1B18]"
                      >
                        New Enquiry
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    initial={{opacity: 0, y: 8}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -8}}
                    transition={{duration: 0.2, ease: EASE_OUT_EXPO}}
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-5 space-y-4"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Full Name <span className="text-[#0F6B52]">*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm({...form, name: e.target.value})}
                          placeholder="Your name"
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 text-sm text-[#0F1B18] placeholder:text-[#788882] focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        />
                        {errors.name && (
                          <p className="mt-1 text-xs font-medium text-red-700">{errors.name}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Phone / WhatsApp <span className="text-[#0F6B52]">*</span>
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          required
                          value={form.phone}
                          onChange={(e) => setForm({...form, phone: e.target.value})}
                          placeholder="+91 98XXXXXXXX"
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 font-mono text-sm tabular-nums text-[#0F1B18] placeholder:font-sans placeholder:text-[#788882] focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs font-medium text-red-700">{errors.phone}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-subject"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Enquiry Topic
                        </label>
                        <select
                          id="contact-subject"
                          value={form.subject}
                          onChange={(e) => setForm({...form, subject: e.target.value})}
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 text-sm text-[#0F1B18] focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        >
                          {services.map((service) => (
                            <option key={service.id} value={service.title}>
                              {service.title}
                            </option>
                          ))}
                          <option value="General Travel Enquiry">General Travel Enquiry</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-medium text-[#0F1B18]"
                        >
                          Email (Optional)
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({...form, email: e.target.value})}
                          placeholder="you@example.com"
                          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2 text-sm text-[#0F1B18] placeholder:text-[#788882] focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs font-medium text-red-700">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-medium text-[#0F1B18]"
                      >
                        Your Enquiry <span className="text-[#0F6B52]">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        rows={3}
                        required
                        value={form.message}
                        onChange={(e) => setForm({...form, message: e.target.value})}
                        placeholder="Ask about availability, custom sightseeing routes, or airport pickup coordination..."
                        className="mt-1.5 block w-full rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-3.5 py-2.5 text-sm text-[#0F1B18] placeholder:text-[#788882] focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                      />
                      {errors.message && (
                        <p className="mt-1 text-xs font-medium text-red-700">{errors.message}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0F6B52] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0B533F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B52]"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send Contact Enquiry</span>
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </RevealBlock>

          {/* Right Column: Coimbatore Google Maps Location Section */}
          <RevealBlock delay={0.12} className="lg:col-span-6">
            <CoimbatoreMap />
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
