import {FormEvent, useCallback, useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  Car,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  BookingStatus,
  ServiceItem,
  TripBooking,
  VehicleCategory,
  VehicleItem,
  VehicleSilhouette,
} from '../data/travelData';
import {EASE_OUT_EXPO} from './MotionPrimitives';

interface AdminPanelModalProps {
  open: boolean;
  onClose: () => void;
  vehicles: VehicleItem[];
  services: ServiceItem[];
  onVehiclesUpdated: (next: VehicleItem[]) => void;
  onServicesUpdated: (next: ServiceItem[]) => void;
}

type AdminTab = 'vehicles' | 'services' | 'bookings';

const SESSION_PIN_KEY = 'digiman_admin_pin';

export function AdminPanelModal({
  open,
  onClose,
  vehicles,
  services,
  onVehiclesUpdated,
  onServicesUpdated,
}: AdminPanelModalProps) {
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [verifiedPin, setVerifiedPin] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(SESSION_PIN_KEY);
    } catch {
      return null;
    }
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('vehicles');
  const [bookings, setBookings] = useState<TripBooking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Add vehicle form state
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newVehicle, setNewVehicle] = useState<{
    name: string;
    category: VehicleCategory;
    exampleModels: string;
    seats: string;
    luggage: string;
    comfort: string;
    idealFor: string;
    available: boolean;
    silhouette: VehicleSilhouette;
  }>({
    name: '',
    category: 'suv',
    exampleModels: '',
    seats: '6–7 passengers',
    luggage: '4 suitcases',
    comfort: 'AC',
    idealFor: '',
    available: true,
    silhouette: 'suv',
  });

  // Inline service editor state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceDraft, setServiceDraft] = useState<ServiceItem | null>(null);

  // Inline vehicle editor state
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [vehicleDraft, setVehicleDraft] = useState<VehicleItem | null>(null);

  const flashNotice = (msg: string) => {
    setActionError(null);
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 2600);
  };

  const fetchBookings = useCallback(async (pin: string) => {
    setLoadingBookings(true);
    try {
      const res = await fetch('/api/admin/bookings', {
        headers: {'x-admin-pin': pin},
      });
      if (res.status === 401) {
        setVerifiedPin(null);
        sessionStorage.removeItem(SESSION_PIN_KEY);
        return;
      }
      if (!res.ok) throw new Error('Failed to load bookings');
      const data = (await res.json()) as {bookings: TripBooking[]};
      setBookings(data.bookings || []);
    } catch {
      setActionError('Unable to load bookings right now.');
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    if (open && verifiedPin) {
      void fetchBookings(verifiedPin);
    }
  }, [open, verifiedPin, fetchBookings]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handlePinSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const candidate = pinInput.trim();
    if (!candidate) {
      setAuthError('Please enter your 6-digit admin PIN.');
      return;
    }

    setVerifying(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({pin: candidate}),
      });
      if (!res.ok) {
        setAuthError('Incorrect PIN code. Access denied.');
        return;
      }
      setVerifiedPin(candidate);
      setPinInput('');
      try {
        sessionStorage.setItem(SESSION_PIN_KEY, candidate);
      } catch {
        // Ignore storage errors
      }
      void fetchBookings(candidate);
    } catch {
      setAuthError('Unable to verify PIN right now. Please retry.');
    } finally {
      setVerifying(false);
    }
  };

  const handleLogout = () => {
    setVerifiedPin(null);
    setPinInput('');
    setAuthError(null);
    try {
      sessionStorage.removeItem(SESSION_PIN_KEY);
    } catch {
      // Ignore
    }
  };

  const persistVehicles = async (nextVehicles: VehicleItem[], message: string) => {
    if (!verifiedPin) return;
    setActionError(null);
    try {
      const res = await fetch('/api/admin/vehicles', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': verifiedPin,
        },
        body: JSON.stringify({vehicles: nextVehicles}),
      });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      if (!res.ok) throw new Error('Failed to update vehicles');
      const data = (await res.json()) as {vehicles: VehicleItem[]};
      onVehiclesUpdated(data.vehicles);
      flashNotice(message);
    } catch {
      setActionError('Failed to save vehicle changes.');
    }
  };

  const handleToggleVehicleAvailability = (vehicleId: string) => {
    const next = vehicles.map((v) => {
      if (v.id !== vehicleId) return v;
      const nextAvailable = !v.available;
      return {
        ...v,
        available: nextAvailable,
        availabilityNote: nextAvailable
          ? 'Ready for trip booking'
          : 'Currently unavailable for this trip',
      };
    });
    void persistVehicles(next, 'Vehicle availability updated.');
  };

  const handleSaveVehicleEdit = () => {
    if (!vehicleDraft || !vehicleDraft.name.trim()) return;
    const next = vehicles.map((v) => (v.id === vehicleDraft.id ? vehicleDraft : v));
    setEditingVehicleId(null);
    setVehicleDraft(null);
    void persistVehicles(next, 'Vehicle details saved.');
  };

  const handleAddVehicle = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newVehicle.name.trim()) return;
    const categoryLabel =
      newVehicle.category === 'car'
        ? 'Sedan / Car'
        : newVehicle.category === 'suv'
          ? 'Family SUV'
          : 'Group Travel';
    const created: VehicleItem = {
      id: `veh-${Date.now().toString(36)}`,
      name: newVehicle.name.trim(),
      category: newVehicle.category,
      categoryLabel,
      exampleModels: newVehicle.exampleModels.trim() || 'Standard fleet class',
      seats: newVehicle.seats.trim() || '4 passengers',
      luggage: newVehicle.luggage.trim() || 'Standard luggage',
      comfort: newVehicle.comfort.trim() || 'AC',
      idealFor: newVehicle.idealFor.trim() || 'Local & outstation travel from Coimbatore.',
      available: newVehicle.available,
      availabilityNote: newVehicle.available
        ? 'Ready for trip booking'
        : 'Currently unavailable for this trip',
      silhouette: newVehicle.silhouette,
    };
    const next = [...vehicles, created];
    setShowAddVehicle(false);
    setNewVehicle({
      name: '',
      category: 'suv',
      exampleModels: '',
      seats: '6–7 passengers',
      luggage: '4 suitcases',
      comfort: 'AC',
      idealFor: '',
      available: true,
      silhouette: 'suv',
    });
    void persistVehicles(next, 'New vehicle added to fleet.');
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    if (vehicles.length <= 1) {
      setActionError('At least one vehicle must remain in the fleet.');
      return;
    }
    const next = vehicles.filter((v) => v.id !== vehicleId);
    void persistVehicles(next, 'Vehicle removed from fleet.');
  };

  const persistServices = async (nextServices: ServiceItem[], message: string) => {
    if (!verifiedPin) return;
    setActionError(null);
    try {
      const res = await fetch('/api/admin/services', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': verifiedPin,
        },
        body: JSON.stringify({services: nextServices}),
      });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      if (!res.ok) throw new Error('Failed to update services');
      const data = (await res.json()) as {services: ServiceItem[]};
      onServicesUpdated(data.services);
      flashNotice(message);
    } catch {
      setActionError('Failed to save service changes.');
    }
  };

  const handleSaveServiceEdit = () => {
    if (!serviceDraft || !serviceDraft.title.trim()) return;
    const next = services.map((s) => (s.id === serviceDraft.id ? serviceDraft : s));
    setEditingServiceId(null);
    setServiceDraft(null);
    void persistServices(next, 'Service updated.');
  };

  const handleAddService = () => {
    const nextIndex = String(services.length + 1).padStart(2, '0');
    const created: ServiceItem = {
      id: `srv-${Date.now().toString(36)}`,
      index: nextIndex,
      title: 'New Travel Service',
      category: 'outstation',
      categoryLabel: 'Custom Offering',
      summary: 'Describe this travel service for Coimbatore customers.',
      highlights: ['Flexible pickup coordination'],
    };
    const next = [...services, created];
    setEditingServiceId(created.id);
    setServiceDraft(created);
    void persistServices(next, 'Service added. Edit details below.');
  };

  const handleDeleteService = (serviceId: string) => {
    if (services.length <= 1) {
      setActionError('At least one travel service is required.');
      return;
    }
    const next = services.filter((s) => s.id !== serviceId);
    if (editingServiceId === serviceId) {
      setEditingServiceId(null);
      setServiceDraft(null);
    }
    void persistServices(next, 'Service removed.');
  };

  const handleUpdateBookingStatus = async (bookingId: string, status: BookingStatus) => {
    if (!verifiedPin) return;
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(bookingId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': verifiedPin,
        },
        body: JSON.stringify({status}),
      });
      if (!res.ok) throw new Error('Failed');
      const data = (await res.json()) as {bookings: TripBooking[]};
      setBookings(data.bookings || []);
      flashNotice(`Booking marked ${status}.`);
    } catch {
      setActionError('Could not update booking status.');
    }
  };

  const handleDeleteBooking = async (bookingId: string) => {
    if (!verifiedPin) return;
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(bookingId)}`, {
        method: 'DELETE',
        headers: {'x-admin-pin': verifiedPin},
      });
      if (!res.ok) throw new Error('Failed');
      const data = (await res.json()) as {bookings: TripBooking[]};
      setBookings(data.bookings || []);
      flashNotice('Booking removed.');
    } catch {
      setActionError('Could not delete booking.');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={onClose}
            className="fixed inset-0 bg-[#0A1411]/70 backdrop-blur-xs"
          />

          {/* Modal Card */}
          <motion.div
            initial={{opacity: 0, scale: 0.97, y: 12}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={{opacity: 0, scale: 0.97, y: 12}}
            transition={{duration: 0.2, ease: EASE_OUT_EXPO}}
            className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#0F1B18]/15 bg-white shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#0F1B18]/10 bg-[#FAFBFB] px-6 py-4">
              <div>
                <p className="text-xs font-semibold text-[#0F6B52]">Digiman Travels Agency</p>
                <h2
                  id="admin-modal-title"
                  className="font-editorial text-xl font-semibold text-[#0F1B18]"
                >
                  Admin Panel
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {verifiedPin && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0F1B18]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#42524D] transition-colors hover:bg-[#F3F5F4] hover:text-[#0F1B18]"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Lock Panel</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin panel"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#0F1B18]/15 bg-white text-[#0F1B18] transition-colors hover:bg-[#F3F5F4]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {!verifiedPin ? (
                <form onSubmit={handlePinSubmit} className="mx-auto max-w-sm py-8">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EEF5F2] text-[#0F6B52]">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#0F1B18]">
                    Enter Admin PIN
                  </h3>
                  <p className="mt-1.5 text-sm text-[#42524D]">
                    Unlock to manage vehicle trip availability, edit travel services, and review
                    customer bookings.
                  </p>

                  <div className="mt-5">
                    <label htmlFor="admin-pin-input" className="block text-sm font-medium text-[#0F1B18]">
                      PIN Code
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="admin-pin-input"
                        type={showPin ? 'text' : 'password'}
                        inputMode="numeric"
                        autoFocus
                        maxLength={10}
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        placeholder="Enter 6-digit PIN"
                        className="block min-h-[44px] w-full rounded-lg border border-[#0F1B18]/20 bg-[#FAFBFB] px-3.5 py-2 pr-11 font-mono text-base tracking-widest tabular-nums text-[#0F1B18] focus:border-[#0F6B52] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin((prev) => !prev)}
                        aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-[#566862] hover:text-[#0F1B18]"
                      >
                        {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {authError && (
                      <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                        {authError}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={verifying}
                    className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0F6B52] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B533F] disabled:opacity-60"
                  >
                    {verifying ? 'Verifying...' : 'Unlock Admin Panel'}
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  {/* Navigation Tabs */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F1B18]/10 pb-4">
                    <div
                      role="tablist"
                      aria-label="Admin sections"
                      className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#0F1B18]/10 bg-[#F0F3F2] p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'vehicles'}
                        onClick={() => setActiveTab('vehicles')}
                        className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                          activeTab === 'vehicles'
                            ? 'bg-white text-[#0F1B18] shadow-xs'
                            : 'text-[#42524D] hover:text-[#0F1B18]'
                        }`}
                      >
                        Vehicles ({vehicles.length})
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'services'}
                        onClick={() => setActiveTab('services')}
                        className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                          activeTab === 'services'
                            ? 'bg-white text-[#0F1B18] shadow-xs'
                            : 'text-[#42524D] hover:text-[#0F1B18]'
                        }`}
                      >
                        Services ({services.length})
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'bookings'}
                        onClick={() => {
                          setActiveTab('bookings');
                          void fetchBookings(verifiedPin);
                        }}
                        className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                          activeTab === 'bookings'
                            ? 'bg-white text-[#0F1B18] shadow-xs'
                            : 'text-[#42524D] hover:text-[#0F1B18]'
                        }`}
                      >
                        Trip Bookings ({bookings.length})
                      </button>
                    </div>

                    {actionNotice && (
                      <p role="status" className="text-xs font-semibold text-[#0F6B52]">
                        {actionNotice}
                      </p>
                    )}
                    {actionError && (
                      <p role="alert" className="text-xs font-semibold text-red-700">
                        {actionError}
                      </p>
                    )}
                  </div>

                  {/* TAB 1: VEHICLES & AVAILABILITY */}
                  {activeTab === 'vehicles' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-[#42524D]">
                          Toggle vehicle availability for customer bookings or edit fleet details.
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowAddVehicle((prev) => !prev)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F6B52] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B533F]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{showAddVehicle ? 'Cancel' : 'Add Vehicle'}</span>
                        </button>
                      </div>

                      {showAddVehicle && (
                        <form
                          onSubmit={handleAddVehicle}
                          className="space-y-4 rounded-xl border border-[#0F6B52]/30 bg-[#FAFBFB] p-4"
                        >
                          <p className="text-sm font-semibold text-[#0F1B18]">New Fleet Vehicle</p>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <input
                              type="text"
                              required
                              placeholder="Vehicle name (e.g., Sedan)"
                              value={newVehicle.name}
                              onChange={(e) =>
                                setNewVehicle({...newVehicle, name: e.target.value})
                              }
                              className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 bg-white px-3 text-sm"
                            />
                            <select
                              value={newVehicle.category}
                              onChange={(e) => {
                                const cat = e.target.value as VehicleCategory;
                                const sil: VehicleSilhouette =
                                  cat === 'car' ? 'sedan' : cat === 'suv' ? 'suv' : 'tempo';
                                setNewVehicle({...newVehicle, category: cat, silhouette: sil});
                              }}
                              className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 bg-white px-3 text-sm"
                            >
                              <option value="car">Car / Sedan</option>
                              <option value="suv">SUV / MUV</option>
                              <option value="group">Group Van / Coach</option>
                            </select>
                            <input
                              type="text"
                              placeholder="Models (e.g., Dzire / Etios)"
                              value={newVehicle.exampleModels}
                              onChange={(e) =>
                                setNewVehicle({...newVehicle, exampleModels: e.target.value})
                              }
                              className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 bg-white px-3 text-sm"
                            />
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <input
                              type="text"
                              placeholder="Seats (e.g., Up to 4 passengers)"
                              value={newVehicle.seats}
                              onChange={(e) =>
                                setNewVehicle({...newVehicle, seats: e.target.value})
                              }
                              className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 bg-white px-3 text-sm"
                            />
                            <input
                              type="text"
                              placeholder="Luggage (e.g., 3 suitcases)"
                              value={newVehicle.luggage}
                              onChange={(e) =>
                                setNewVehicle({...newVehicle, luggage: e.target.value})
                              }
                              className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 bg-white px-3 text-sm"
                            />
                            <input
                              type="text"
                              placeholder="Comfort (e.g., AC · Dual Zone)"
                              value={newVehicle.comfort}
                              onChange={(e) =>
                                setNewVehicle({...newVehicle, comfort: e.target.value})
                              }
                              className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 bg-white px-3 text-sm"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Ideal for (e.g., Family hill-station holidays)"
                            value={newVehicle.idealFor}
                            onChange={(e) =>
                              setNewVehicle({...newVehicle, idealFor: e.target.value})
                            }
                            className="min-h-[40px] w-full rounded-lg border border-[#0F1B18]/15 bg-white px-3 text-sm"
                          />
                          <div className="flex items-center justify-between gap-3">
                            <label className="inline-flex items-center gap-2 text-sm text-[#0F1B18]">
                              <input
                                type="checkbox"
                                checked={newVehicle.available}
                                onChange={(e) =>
                                  setNewVehicle({...newVehicle, available: e.target.checked})
                                }
                                className="h-4 w-4 accent-[#0F6B52]"
                              />
                              <span>Available for trip right away</span>
                            </label>
                            <button
                              type="submit"
                              className="min-h-[38px] rounded-lg bg-[#0F6B52] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0B533F]"
                            >
                              Save Vehicle
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="divide-y divide-[#0F1B18]/10 rounded-xl border border-[#0F1B18]/10 bg-white">
                        {vehicles.map((vehicle) => {
                          const isEditing = editingVehicleId === vehicle.id && vehicleDraft;
                          return (
                            <div key={vehicle.id} className="p-4">
                              {isEditing && vehicleDraft ? (
                                <div className="space-y-3">
                                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <input
                                      type="text"
                                      value={vehicleDraft.name}
                                      onChange={(e) =>
                                        setVehicleDraft({...vehicleDraft, name: e.target.value})
                                      }
                                      className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 px-3 text-sm font-semibold"
                                    />
                                    <input
                                      type="text"
                                      value={vehicleDraft.exampleModels}
                                      onChange={(e) =>
                                        setVehicleDraft({
                                          ...vehicleDraft,
                                          exampleModels: e.target.value,
                                        })
                                      }
                                      className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 px-3 text-sm"
                                    />
                                  </div>
                                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <input
                                      type="text"
                                      value={vehicleDraft.seats}
                                      onChange={(e) =>
                                        setVehicleDraft({...vehicleDraft, seats: e.target.value})
                                      }
                                      className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 px-3 text-sm"
                                    />
                                    <input
                                      type="text"
                                      value={vehicleDraft.availabilityNote}
                                      onChange={(e) =>
                                        setVehicleDraft({
                                          ...vehicleDraft,
                                          availabilityNote: e.target.value,
                                        })
                                      }
                                      placeholder="Availability note"
                                      className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 px-3 text-sm"
                                    />
                                  </div>
                                  <div className="flex justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingVehicleId(null);
                                        setVehicleDraft(null);
                                      }}
                                      className="min-h-[36px] rounded-lg border border-[#0F1B18]/15 px-3 text-xs font-semibold text-[#42524D]"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={handleSaveVehicleEdit}
                                      className="min-h-[36px] rounded-lg bg-[#0F6B52] px-3.5 text-xs font-semibold text-white"
                                    >
                                      Save Details
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                      <Car
                                        className="h-4 w-4 shrink-0 text-[#0F6B52]"
                                        aria-hidden="true"
                                      />
                                      <span className="font-semibold text-[#0F1B18]">
                                        {vehicle.name}
                                      </span>
                                      <span className="text-xs text-[#566862]">
                                        · {vehicle.seats}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-xs text-[#566862]">
                                      {vehicle.exampleModels} · {vehicle.availabilityNote}
                                    </p>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleVehicleAvailability(vehicle.id)}
                                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                        vehicle.available
                                          ? 'border-[#0F6B52]/30 bg-[#EEF5F2] text-[#0F6B52] hover:bg-[#DCEBE4]'
                                          : 'border-[#9A4D18]/30 bg-[#FDF5EF] text-[#9A4D18] hover:bg-[#F9E7D8]'
                                      }`}
                                    >
                                      {vehicle.available ? (
                                        <>
                                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                          <span>Available</span>
                                        </>
                                      ) : (
                                        <>
                                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                          <span>Unavailable</span>
                                        </>
                                      )}
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingVehicleId(vehicle.id);
                                        setVehicleDraft({...vehicle});
                                      }}
                                      className="min-h-[38px] rounded-lg border border-[#0F1B18]/15 px-3 py-1.5 text-xs font-semibold text-[#42524D] hover:bg-[#F3F5F4] hover:text-[#0F1B18]"
                                    >
                                      Edit
                                    </button>

                                    <button
                                      type="button"
                                      aria-label={`Remove ${vehicle.name}`}
                                      onClick={() => handleDeleteVehicle(vehicle.id)}
                                      className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-[#0F1B18]/15 text-[#566862] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: EDITABLE SERVICES */}
                  {activeTab === 'services' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-[#42524D]">
                          Customize the suggested travel services to match your current offerings.
                        </p>
                        <button
                          type="button"
                          onClick={handleAddService}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F6B52] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B533F]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add Service</span>
                        </button>
                      </div>

                      <div className="divide-y divide-[#0F1B18]/10 rounded-xl border border-[#0F1B18]/10 bg-white">
                        {services.map((service) => {
                          const isEditing = editingServiceId === service.id && serviceDraft;
                          return (
                            <div key={service.id} className="p-4">
                              {isEditing && serviceDraft ? (
                                <div className="space-y-3">
                                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <input
                                      type="text"
                                      value={serviceDraft.title}
                                      onChange={(e) =>
                                        setServiceDraft({...serviceDraft, title: e.target.value})
                                      }
                                      placeholder="Service title"
                                      className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 px-3 text-sm font-semibold"
                                    />
                                    <select
                                      value={serviceDraft.category}
                                      onChange={(e) =>
                                        setServiceDraft({
                                          ...serviceDraft,
                                          category: e.target.value as 'local' | 'outstation',
                                        })
                                      }
                                      className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 px-3 text-sm"
                                    >
                                      <option value="local">Local &amp; Transfers</option>
                                      <option value="outstation">Outstation &amp; Tours</option>
                                    </select>
                                    <input
                                      type="text"
                                      value={serviceDraft.categoryLabel}
                                      onChange={(e) =>
                                        setServiceDraft({
                                          ...serviceDraft,
                                          categoryLabel: e.target.value,
                                        })
                                      }
                                      placeholder="Subtitle / label"
                                      className="min-h-[40px] rounded-lg border border-[#0F1B18]/15 px-3 text-sm"
                                    />
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={serviceDraft.summary}
                                    onChange={(e) =>
                                      setServiceDraft({...serviceDraft, summary: e.target.value})
                                    }
                                    className="w-full rounded-lg border border-[#0F1B18]/15 p-3 text-sm"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingServiceId(null);
                                        setServiceDraft(null);
                                      }}
                                      className="min-h-[36px] rounded-lg border border-[#0F1B18]/15 px-3 text-xs font-semibold text-[#42524D]"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={handleSaveServiceEdit}
                                      className="min-h-[36px] rounded-lg bg-[#0F6B52] px-3.5 text-xs font-semibold text-white"
                                    >
                                      Save Service
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                  <div>
                                    <p className="font-semibold text-[#0F1B18]">
                                      {service.index}. {service.title}
                                    </p>
                                    <p className="mt-0.5 text-xs text-[#566862]">
                                      {service.categoryLabel} · {service.summary}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingServiceId(service.id);
                                        setServiceDraft({...service});
                                      }}
                                      className="min-h-[36px] rounded-lg border border-[#0F1B18]/15 px-3 text-xs font-semibold text-[#42524D] hover:bg-[#F3F5F4] hover:text-[#0F1B18]"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Delete ${service.title}`}
                                      onClick={() => handleDeleteService(service.id)}
                                      className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg border border-[#0F1B18]/15 text-[#566862] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: TRIP BOOKINGS */}
                  {activeTab === 'bookings' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm text-[#42524D]">
                          Submitted customer requests from the Book Your Trip form.
                        </p>
                        <button
                          type="button"
                          onClick={() => void fetchBookings(verifiedPin)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#0F1B18]/15 bg-white px-3 text-xs font-semibold text-[#0F1B18] hover:bg-[#F3F5F4]"
                        >
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Refresh</span>
                        </button>
                      </div>

                      {loadingBookings ? (
                        <div className="rounded-xl border border-[#0F1B18]/10 bg-[#FAFBFB] p-8 text-center text-sm text-[#566862]">
                          Loading trip bookings...
                        </div>
                      ) : bookings.length === 0 ? (
                        <div className="rounded-xl border border-[#0F1B18]/10 bg-[#FAFBFB] p-8 text-center">
                          <p className="text-sm font-semibold text-[#0F1B18]">
                            No trip bookings yet
                          </p>
                          <p className="mt-1 text-xs text-[#566862]">
                            New requests submitted from the Book Your Trip form will appear here.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {bookings.map((booking) => (
                            <div
                              key={booking.id}
                              className="rounded-xl border border-[#0F1B18]/10 bg-white p-4"
                            >
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                  <p className="font-mono text-xs text-[#566862]">
                                    {booking.id} · {booking.tripType} · {booking.vehicleName}
                                  </p>
                                  <p className="mt-1 text-base font-semibold text-[#0F1B18]">
                                    {booking.name}{' '}
                                    <a
                                      href={`tel:${booking.phone}`}
                                      className="ml-2 font-mono text-sm font-medium text-[#0F6B52] underline"
                                    >
                                      {booking.phone}
                                    </a>
                                  </p>
                                  <p className="mt-1 text-sm text-[#42524D]">
                                    {booking.pickupLocation} → {booking.destination}
                                  </p>
                                  <p className="mt-1 font-mono text-xs tabular-nums text-[#566862]">
                                    Date: {booking.travelDate || 'Flexible'}
                                    {booking.returnDate ? ` to ${booking.returnDate}` : ''} ·{' '}
                                    {booking.passengers} traveler(s) · {booking.service}
                                  </p>
                                  {booking.notes && (
                                    <p className="mt-2 text-xs text-[#42524D]">
                                      Notes: {booking.notes}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <select
                                    aria-label={`Status for ${booking.name}`}
                                    value={booking.status}
                                    onChange={(e) =>
                                      void handleUpdateBookingStatus(
                                        booking.id,
                                        e.target.value as BookingStatus
                                      )
                                    }
                                    className="min-h-[36px] rounded-lg border border-[#0F1B18]/15 bg-[#FAFBFB] px-2.5 text-xs font-semibold text-[#0F1B18]"
                                  >
                                    <option value="New">New</option>
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Completed">Completed</option>
                                  </select>
                                  <button
                                    type="button"
                                    aria-label={`Delete booking ${booking.id}`}
                                    onClick={() => void handleDeleteBooking(booking.id)}
                                    className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg border border-[#0F1B18]/15 text-[#566862] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
