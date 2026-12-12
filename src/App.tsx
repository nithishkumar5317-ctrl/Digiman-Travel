import {useEffect, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {AboutSection} from './components/AboutSection';
import {AdminPanelModal} from './components/AdminPanelModal';
import {BookTripSection} from './components/BookTripSection';
import {ContactBookingSection} from './components/ContactBookingSection';
import {DestinationsSection} from './components/DestinationsSection';
import {Footer} from './components/Footer';
import {HeroSection} from './components/HeroSection';
import {Navbar} from './components/Navbar';
import {ServicesSection} from './components/ServicesSection';
import {VehicleFleetSection} from './components/VehicleFleetSection';
import {
  DEFAULT_VEHICLES,
  SUGGESTED_SERVICES,
  ServiceItem,
  VehicleItem,
} from './data/travelData';

export default function App() {
  const [vehicles, setVehicles] = useState<VehicleItem[]>(DEFAULT_VEHICLES);
  const [services, setServices] = useState<ServiceItem[]>(SUGGESTED_SERVICES);
  const [selectedService, setSelectedService] = useState<string | undefined>(undefined);
  const [selectedDestination, setSelectedDestination] = useState<string | undefined>(undefined);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | undefined>(undefined);
  const [adminOpen, setAdminOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/agency-data')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: {vehicles?: VehicleItem[]; services?: ServiceItem[]} | null) => {
        if (!active || !data) return;
        if (Array.isArray(data.vehicles) && data.vehicles.length > 0) {
          setVehicles(data.vehicles);
        }
        if (Array.isArray(data.services) && data.services.length > 0) {
          setServices(data.services);
        }
      })
      .catch(() => {
        // Retain static defaults cleanly on transient network error
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollToBooking = () => {
    const el = document.getElementById('book-trip');
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  };

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  };

  const handleSelectService = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    scrollToBooking();
  };

  const handleSelectDestination = (destinationName: string) => {
    setSelectedDestination(destinationName);
    scrollToBooking();
  };

  const handleSelectVehicle = (vehicle: VehicleItem) => {
    setSelectedVehicleId(vehicle.id);
    scrollToBooking();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FAFBFB] text-[#0F1B18]">
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <Navbar onBookClick={scrollToBooking} />

        <main>
          <HeroSection onBookClick={scrollToBooking} onContactClick={scrollToContact} />
          <ServicesSection services={services} onSelectService={handleSelectService} />
          <VehicleFleetSection vehicles={vehicles} onSelectVehicle={handleSelectVehicle} />
          <DestinationsSection onSelectDestination={handleSelectDestination} />
          <AboutSection onBookClick={scrollToBooking} />
          <ContactBookingSection services={services} onGoToBooking={scrollToBooking} />
          <BookTripSection
            services={services}
            vehicles={vehicles}
            preselectedService={selectedService}
            preselectedDestination={selectedDestination}
            preselectedVehicleId={selectedVehicleId}
          />
        </main>

        <Footer onOpenAdmin={() => setAdminOpen(true)} />

        <AdminPanelModal
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
          vehicles={vehicles}
          services={services}
          onVehiclesUpdated={setVehicles}
          onServicesUpdated={setServices}
        />
      </div>
    </MotionConfig>
  );
}
