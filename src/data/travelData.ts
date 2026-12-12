export const AGENCY_INFO = {
  name: 'Digiman Travels Agency',
  shortName: 'Digiman Travels',
  phoneDisplay: '+91 6369127323',
  phoneHref: 'tel:+916369127323',
  whatsappNumber: '916369127323',
  location: 'Coimbatore, Tamil Nadu, India',
};

export function buildWhatsAppUrl(customMessage?: string): string {
  const defaultMsg =
    'Hello Digiman Travels Agency, I would like to enquire about booking a trip from Coimbatore.';
  const text = encodeURIComponent(customMessage || defaultMsg);
  return `https://wa.me/${AGENCY_INFO.whatsappNumber}?text=${text}`;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  category: 'local' | 'outstation';
  categoryLabel: string;
  summary: string;
  highlights: string[];
  featured?: boolean;
}

export const SUGGESTED_SERVICES: ServiceItem[] = [
  {
    id: 'cab-booking',
    index: '01',
    title: 'Cab Booking',
    category: 'local',
    categoryLabel: 'Point-to-Point & Hourly',
    summary:
      'Clean, well-maintained sedans and spacious SUVs for city errands, business visits, and scheduled daily pickups across Coimbatore.',
    highlights: ['Flexible hourly or point-to-point scheduling', 'Courteous, route-familiar drivers'],
    featured: true,
  },
  {
    id: 'airport-transfers',
    index: '02',
    title: 'Airport Transfers',
    category: 'local',
    categoryLabel: 'Timely Arrivals & Departures',
    summary:
      'Punctual pickups and drop-offs connecting Coimbatore International Airport (CJB) with hotels, homes, and surrounding towns.',
    highlights: ['Flight-aligned pickup coordination', 'Comfortable luggage-ready vehicles'],
  },
  {
    id: 'local-sightseeing',
    index: '03',
    title: 'Local Sightseeing',
    category: 'local',
    categoryLabel: 'Coimbatore Day Circuits',
    summary:
      'Curated half-day and full-day drives covering Marudhamalai, Kovai Kondattam, VOC Park, Siruvani surroundings, and Adiyogi foothills.',
    highlights: ['Custom stopovers at your pace', 'Local route guidance'],
  },
  {
    id: 'outstation-trips',
    index: '04',
    title: 'Outstation Trips',
    category: 'outstation',
    categoryLabel: 'Intercity & Ghat Drives',
    summary:
      'One-way and round-trip intercity journeys across Tamil Nadu, Kerala, and Karnataka with experienced highway and hill-road drivers.',
    highlights: ['Multi-day or weekend schedules', 'Direct doorstep-to-destination comfort'],
    featured: true,
  },
  {
    id: 'family-trips',
    index: '05',
    title: 'Family Trips',
    category: 'outstation',
    categoryLabel: 'Relaxed Multi-Day Travel',
    summary:
      'Thoughtfully paced itineraries designed for elders, children, and multi-generational families seeking unhurried sightseeing and rest stops.',
    highlights: ['Spacious seating & smooth rides', 'Flexible rest and meal breaks'],
  },
  {
    id: 'group-travel',
    index: '06',
    title: 'Group Travel',
    category: 'outstation',
    categoryLabel: 'Friends, Teams & Pilgrimage',
    summary:
      'Coordinated group transport solutions suitable for college outings, corporate offsites, wedding guest shuttles, and temple circuits.',
    highlights: ['Single-vehicle or multi-cab coordination', 'Centralized pickup planning'],
  },
  {
    id: 'customized-tour-packages',
    index: '07',
    title: 'Customized Tour Packages',
    category: 'outstation',
    categoryLabel: 'Tailored Itineraries',
    summary:
      'Bespoke Tamil Nadu and South India routes shaped around your preferred dates, stops, accommodation style, and travel pace.',
    highlights: ['Personalized route & stop planning', 'Dedicated enquiry support via phone or WhatsApp'],
  },
];

export type VehicleCategory = 'car' | 'suv' | 'group';
export type VehicleSilhouette =
  | 'hatchback'
  | 'sedan'
  | 'suv'
  | 'premium-suv'
  | 'tempo'
  | 'coach';

export interface VehicleItem {
  id: string;
  name: string;
  category: VehicleCategory;
  categoryLabel: string;
  exampleModels: string;
  seats: string;
  luggage: string;
  comfort: string;
  idealFor: string;
  available: boolean;
  availabilityNote: string;
  silhouette: VehicleSilhouette;
}

export const DEFAULT_VEHICLES: VehicleItem[] = [
  {
    id: 'compact-hatchback',
    name: 'Compact Hatchback',
    category: 'car',
    categoryLabel: 'City & Short Transfer',
    exampleModels: 'Swift / Tiago or similar',
    seats: 'Up to 4 passengers',
    luggage: '2 cabin bags',
    comfort: 'AC · Nimble City Handling',
    idealFor: 'Solo rides, local errands, and quick Coimbatore airport drop-offs.',
    available: true,
    availabilityNote: 'Ready for local and short-distance trips',
    silhouette: 'hatchback',
  },
  {
    id: 'comfort-sedan',
    name: 'Comfort Sedan',
    category: 'car',
    categoryLabel: 'Executive Sedan',
    exampleModels: 'Dzire / Etios or similar',
    seats: 'Up to 4 passengers',
    luggage: '3 medium suitcases',
    comfort: 'AC · Spacious Boot',
    idealFor: 'Airport transfers, business visits, and couple escapes to Ooty or Pollachi.',
    available: true,
    availabilityNote: 'Ready for Coimbatore & outstation dispatch',
    silhouette: 'sedan',
  },
  {
    id: 'executive-suv',
    name: '7-Seater Family SUV',
    category: 'suv',
    categoryLabel: 'Family MUV / SUV',
    exampleModels: 'Innova Crysta / Ertiga or similar',
    seats: '6–7 passengers',
    luggage: '4–5 suitcases',
    comfort: 'Dual AC · Reclining Rows',
    idealFor: 'Family holidays, Nilgiri ghat drives, and multi-day Tamil Nadu tours.',
    available: true,
    availabilityNote: 'Ready for hill-station & multi-day routes',
    silhouette: 'suv',
  },
  {
    id: 'premium-touring-suv',
    name: 'Premium Touring SUV',
    category: 'suv',
    categoryLabel: 'Chauffeur Touring SUV',
    exampleModels: 'Innova Hycross / Touring Class',
    seats: '6–7 passengers',
    luggage: '5 suitcases',
    comfort: 'Climate Control · Captain Seats',
    idealFor: 'Executive travel, VIP airport receptions, and long-haul South India routes.',
    available: false,
    availabilityNote: 'Currently booked on an outstation tour — call for next slot',
    silhouette: 'premium-suv',
  },
  {
    id: 'tempo-traveller-12',
    name: '12-Seater Tempo Traveller',
    category: 'group',
    categoryLabel: 'Group Van',
    exampleModels: 'Force Tempo Traveller (Pushback)',
    seats: 'Up to 12 passengers',
    luggage: 'Dedicated rear & carrier storage',
    comfort: 'AC · High-Roof Cabin',
    idealFor: 'Extended family reunions, temple circuits, and weekend team outings.',
    available: true,
    availabilityNote: 'Available for weekend & multi-day group bookings',
    silhouette: 'tempo',
  },
  {
    id: 'mini-coach-17',
    name: '17–20 Seater Mini Coach',
    category: 'group',
    categoryLabel: 'Group Coach',
    exampleModels: 'Force Urbania / Executive Mini Bus',
    seats: '17–20 passengers',
    luggage: 'Full luggage bay',
    comfort: 'AC · Wide Aisle Seating',
    idealFor: 'College excursions, wedding guest shuttles, and corporate offsites.',
    available: false,
    availabilityNote: 'Currently assigned — enquire to reserve upcoming dates',
    silhouette: 'coach',
  },
];

export type BookingStatus = 'New' | 'Confirmed' | 'Completed';

export interface TripBooking {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email?: string;
  service: string;
  vehicleId: string;
  vehicleName: string;
  tripType: 'One-Way' | 'Round Trip' | 'Local Sightseeing' | 'Multi-Day Tour';
  pickupLocation: string;
  destination: string;
  travelDate: string;
  returnDate?: string;
  passengers: string;
  notes?: string;
  status: BookingStatus;
}

export interface DestinationItem {
  id: string;
  name: string;
  regionLabel: string;
  category: 'hill-stations' | 'heritage-coastal';
  travelContext: string;
  description: string;
  highlights: string[];
  imageSrc?: string;
  imageAlt?: string;
}

export const DESTINATIONS: DestinationItem[] = [
  {
    id: 'ooty-coonoor',
    name: 'Ooty & Coonoor',
    regionLabel: 'The Nilgiris · Hill Station',
    category: 'hill-stations',
    travelContext: 'Approx. 85 km via Mettupalayam',
    description:
      'Ascend scenic hairpin bends from Coimbatore into cool mountain air, misty tea estates, botanical gardens, and heritage viewpoints.',
    highlights: ['Doddabetta Peak', 'Sim’s Park Coonoor', 'Pykara Falls'],
    imageSrc: '/src/assets/images/dest_ooty_hills_1796965664144.jpg',
    imageAlt: 'Misty terraced tea estates and mountain railway viaduct in Ooty and Coonoor, Nilgiris',
  },
  {
    id: 'valparai-pollachi',
    name: 'Valparai & Pollachi',
    regionLabel: 'Anamalai Hills · Rainforest Trail',
    category: 'hill-stations',
    travelContext: 'Approx. 105 km via Pollachi',
    description:
      'Drive through coconut groves and forty serene hairpin curves into quiet tea plantations, dams, and mist-wrapped Western Ghats ridges.',
    highlights: ['Aliyar Dam', 'Nallamudi Viewpoint', 'Sholayar Estates'],
    imageSrc: '/src/assets/images/dest_valparai_ghats_1796965664630.jpg',
    imageAlt: 'Scenic winding mountain road bordered by lush green tea estates in Valparai',
  },
  {
    id: 'kodaikanal',
    name: 'Kodaikanal',
    regionLabel: 'Palani Hills · Lake & Pine Forests',
    category: 'hill-stations',
    travelContext: 'Approx. 175 km via Palani',
    description:
      'Escape to tranquil pine forests, valley cliffs, and calm lakeside walks nestled high in the Palani mountain range.',
    highlights: ['Kodai Lake', 'Coaker’s Walk', 'Pine Forest & Pillar Rocks'],
    imageSrc: '/src/assets/images/dest_kodaikanal_lake_1796965662786.jpg',
    imageAlt: 'Calm misty mountain lake surrounded by pine forests in Kodaikanal at sunrise',
  },
  {
    id: 'madurai-rameswaram',
    name: 'Madurai & Rameswaram',
    regionLabel: 'Southern Tamil Nadu · Heritage & Coast',
    category: 'heritage-coastal',
    travelContext: 'Multi-day temple & coastal circuit',
    description:
      'Experience centuries-old Dravidian temple architecture in Madurai followed by the coastal pilgrimage bridges and shores of Rameswaram.',
    highlights: ['Meenakshi Amman Temple', 'Pamban Bridge', 'Dhanushkodi Coast'],
    imageSrc: '/src/assets/images/dest_madurai_temple_1796965663800.jpg',
    imageAlt: 'Illuminated Dravidian temple gopuram tower in Madurai at twilight dusk',
  },
  {
    id: 'munnar-thekkady',
    name: 'Munnar & Thekkady',
    regionLabel: 'Kerala High Ranges · Cross-Border Escape',
    category: 'hill-stations',
    travelContext: 'Approx. 160 km via Udumalpet',
    description:
      'Cross from Tamil Nadu’s plains into rolling cardamom hills, spice gardens, and emerald tea valleys across the Western Ghats.',
    highlights: ['Chinnar Wildlife Corridor', 'Eravikulam Hills', 'Periyar Spice Trails'],
  },
  {
    id: 'coimbatore-local',
    name: 'Coimbatore & Isha Foothills',
    regionLabel: 'Local Sightseeing · Velliangiri Range',
    category: 'heritage-coastal',
    travelContext: 'Half-day & full-day local circuits',
    description:
      'Explore Coimbatore’s hillside shrines, peaceful meditation foothills, local textile hubs, and nearby forested waterfalls at your own schedule.',
    highlights: ['Marudhamalai Temple', 'Adiyogi Foothills', 'Kovai Kuttralam'],
  },
];

export const ABOUT_COMMITMENTS = [
  {
    title: 'Customer Satisfaction First',
    detail:
      'Every enquiry receives attentive, personal coordination from initial route planning through final drop-off.',
  },
  {
    title: 'Reliable Local & Outstation Dispatch',
    detail:
      'Clear communication, confirmed pickup timings, and route-aware planning tailored around Coimbatore and regional highways.',
  },
  {
    title: 'Comfortable, Well-Kept Journeys',
    detail:
      'Clean interiors, steady highway and ghat driving, and flexible stopovers so families and solo travelers ride at ease.',
  },
  {
    title: 'Responsive Travel Assistance',
    detail:
      'Direct access by phone call or WhatsApp on +91 6369127323 whenever schedule adjustments or trip support are needed.',
  },
];
