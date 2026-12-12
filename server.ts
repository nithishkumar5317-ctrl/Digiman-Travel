import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  BookingStatus,
  DEFAULT_VEHICLES,
  SUGGESTED_SERVICES,
  ServiceItem,
  TripBooking,
  VehicleItem,
} from './src/data/travelData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_FILE = path.join(DATA_DIR, 'agency-store.json');
const ADMIN_PIN = process.env.ADMIN_PIN || '137649';

interface AgencyStore {
  vehicles: VehicleItem[];
  services: ServiceItem[];
  bookings: TripBooking[];
}

function readStore(): AgencyStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    if (!fs.existsSync(STORE_FILE)) {
      const initial: AgencyStore = {
        vehicles: DEFAULT_VEHICLES,
        services: SUGGESTED_SERVICES,
        bookings: [],
      };
      fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<AgencyStore>;
    return {
      vehicles:
        Array.isArray(parsed.vehicles) && parsed.vehicles.length > 0
          ? parsed.vehicles
          : DEFAULT_VEHICLES,
      services:
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services
          : SUGGESTED_SERVICES,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
  } catch {
    return {
      vehicles: DEFAULT_VEHICLES,
      services: SUGGESTED_SERVICES,
      bookings: [],
    };
  }
}

function writeStore(next: AgencyStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(next, null, 2), 'utf-8');
}

function isAdminAuthorized(req: express.Request): boolean {
  const pin = req.header('x-admin-pin')?.trim();
  return Boolean(pin && pin === ADMIN_PIN);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({limit: '1mb'}));

  // Public read: live vehicles (availability) and editable services
  app.get('/api/agency-data', (_req, res) => {
    const store = readStore();
    res.json({
      vehicles: store.vehicles,
      services: store.services,
    });
  });

  // Public create: submit a new trip booking from Book Your Trip form
  app.post('/api/bookings', (req, res) => {
    const body = req.body as Partial<TripBooking>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const pickupLocation =
      typeof body.pickupLocation === 'string' ? body.pickupLocation.trim() : '';
    const destination =
      typeof body.destination === 'string' ? body.destination.trim() : '';

    if (name.length < 2 || phone.replace(/\D/g, '').length < 10 || !pickupLocation || !destination) {
      res.status(400).json({error: 'Please complete all required booking details.'});
      return;
    }

    const store = readStore();
    const booking: TripBooking = {
      id: `DT-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      name: name.slice(0, 120),
      phone: phone.slice(0, 30),
      email: typeof body.email === 'string' ? body.email.trim().slice(0, 120) : undefined,
      service:
        typeof body.service === 'string' && body.service.trim()
          ? body.service.trim().slice(0, 120)
          : store.services[0]?.title || 'Cab Booking',
      vehicleId:
        typeof body.vehicleId === 'string' ? body.vehicleId.trim().slice(0, 80) : '',
      vehicleName:
        typeof body.vehicleName === 'string' && body.vehicleName.trim()
          ? body.vehicleName.trim().slice(0, 120)
          : 'Any Available Vehicle',
      tripType:
        body.tripType === 'One-Way' ||
        body.tripType === 'Round Trip' ||
        body.tripType === 'Local Sightseeing' ||
        body.tripType === 'Multi-Day Tour'
          ? body.tripType
          : 'Round Trip',
      pickupLocation: pickupLocation.slice(0, 160),
      destination: destination.slice(0, 160),
      travelDate:
        typeof body.travelDate === 'string' ? body.travelDate.trim().slice(0, 30) : '',
      returnDate:
        typeof body.returnDate === 'string' ? body.returnDate.trim().slice(0, 30) : undefined,
      passengers:
        typeof body.passengers === 'string' ? body.passengers.trim().slice(0, 10) : '2',
      notes: typeof body.notes === 'string' ? body.notes.trim().slice(0, 600) : undefined,
      status: 'New',
    };

    const nextStore: AgencyStore = {
      ...store,
      bookings: [booking, ...store.bookings].slice(0, 200),
    };
    writeStore(nextStore);
    res.status(201).json({ok: true, booking});
  });

  // Admin PIN verification
  app.post('/api/admin/verify', (req, res) => {
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (pin !== ADMIN_PIN) {
      res.status(401).json({error: 'Incorrect PIN code. Please try again.'});
      return;
    }
    res.json({ok: true});
  });

  // Admin: read bookings
  app.get('/api/admin/bookings', (req, res) => {
    if (!isAdminAuthorized(req)) {
      res.status(401).json({error: 'Unauthorized'});
      return;
    }
    const store = readStore();
    res.json({bookings: store.bookings});
  });

  // Admin: update booking status
  app.patch('/api/admin/bookings/:id', (req, res) => {
    if (!isAdminAuthorized(req)) {
      res.status(401).json({error: 'Unauthorized'});
      return;
    }
    const {id} = req.params;
    const status = req.body?.status as BookingStatus | undefined;
    if (status !== 'New' && status !== 'Confirmed' && status !== 'Completed') {
      res.status(400).json({error: 'Invalid booking status'});
      return;
    }
    const store = readStore();
    const updatedBookings = store.bookings.map((b) =>
      b.id === id ? {...b, status} : b
    );
    writeStore({...store, bookings: updatedBookings});
    res.json({ok: true, bookings: updatedBookings});
  });

  // Admin: delete booking
  app.delete('/api/admin/bookings/:id', (req, res) => {
    if (!isAdminAuthorized(req)) {
      res.status(401).json({error: 'Unauthorized'});
      return;
    }
    const {id} = req.params;
    const store = readStore();
    const updatedBookings = store.bookings.filter((b) => b.id !== id);
    writeStore({...store, bookings: updatedBookings});
    res.json({ok: true, bookings: updatedBookings});
  });

  // Admin: update vehicles & availability
  app.put('/api/admin/vehicles', (req, res) => {
    if (!isAdminAuthorized(req)) {
      res.status(401).json({error: 'Unauthorized'});
      return;
    }
    const vehicles = req.body?.vehicles;
    if (!Array.isArray(vehicles) || vehicles.length === 0) {
      res.status(400).json({error: 'At least one vehicle is required.'});
      return;
    }
    const sanitized: VehicleItem[] = vehicles.map((v: VehicleItem, idx: number) => ({
      id: typeof v.id === 'string' && v.id.trim() ? v.id.trim() : `vehicle-${idx + 1}`,
      name: String(v.name || 'Vehicle').trim().slice(0, 80),
      category: v.category === 'car' || v.category === 'suv' || v.category === 'group' ? v.category : 'car',
      categoryLabel: String(v.categoryLabel || 'Travel Vehicle').trim().slice(0, 60),
      exampleModels: String(v.exampleModels || '').trim().slice(0, 100),
      seats: String(v.seats || '4 passengers').trim().slice(0, 50),
      luggage: String(v.luggage || 'Standard luggage').trim().slice(0, 60),
      comfort: String(v.comfort || 'AC').trim().slice(0, 60),
      idealFor: String(v.idealFor || '').trim().slice(0, 220),
      available: Boolean(v.available),
      availabilityNote: String(
        v.availabilityNote ||
          (v.available ? 'Ready for trip booking' : 'Currently unavailable for this trip')
      )
        .trim()
        .slice(0, 140),
      silhouette:
        v.silhouette === 'hatchback' ||
        v.silhouette === 'sedan' ||
        v.silhouette === 'suv' ||
        v.silhouette === 'premium-suv' ||
        v.silhouette === 'tempo' ||
        v.silhouette === 'coach'
          ? v.silhouette
          : 'sedan',
    }));

    const store = readStore();
    writeStore({...store, vehicles: sanitized});
    res.json({ok: true, vehicles: sanitized});
  });

  // Admin: update suggested services
  app.put('/api/admin/services', (req, res) => {
    if (!isAdminAuthorized(req)) {
      res.status(401).json({error: 'Unauthorized'});
      return;
    }
    const services = req.body?.services;
    if (!Array.isArray(services) || services.length === 0) {
      res.status(400).json({error: 'At least one service is required.'});
      return;
    }
    const sanitized: ServiceItem[] = services.map((s: ServiceItem, idx: number) => ({
      id: typeof s.id === 'string' && s.id.trim() ? s.id.trim() : `service-${idx + 1}`,
      index: String(idx + 1).padStart(2, '0'),
      title: String(s.title || 'Travel Service').trim().slice(0, 80),
      category: s.category === 'local' || s.category === 'outstation' ? s.category : 'outstation',
      categoryLabel: String(s.categoryLabel || 'Travel Service').trim().slice(0, 60),
      summary: String(s.summary || '').trim().slice(0, 320),
      highlights: Array.isArray(s.highlights)
        ? s.highlights.map((h) => String(h).trim().slice(0, 100)).filter(Boolean).slice(0, 4)
        : [],
      featured: Boolean(s.featured),
    }));

    const store = readStore();
    writeStore({...store, services: sanitized});
    res.json({ok: true, services: sanitized});
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Digiman Travels server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
