import {useCallback, useEffect, useRef, useState} from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {ExternalLink, MapPin, RefreshCw} from 'lucide-react';
import {AGENCY_INFO} from '../data/travelData';

const COIMBATORE_HUBS = [
  {
    id: 'city',
    label: 'Coimbatore City',
    query: 'Coimbatore, Tamil Nadu, India',
  },
  {
    id: 'airport',
    label: 'Airport (CJB)',
    query: 'Coimbatore International Airport, Tamil Nadu, India',
  },
  {
    id: 'railway',
    label: 'Railway Junction',
    query: 'Coimbatore Junction Railway Station, Tamil Nadu, India',
  },
] as const;

type HubId = (typeof COIMBATORE_HUBS)[number]['id'];

interface ResolvedPlace {
  name: string;
  address: string;
  lat: number;
  lng: number;
}

const DEFAULT_COIMBATORE_VIEW = {
  lat: 11.0168,
  lng: 76.9558,
};

function CoimbatorePlaceLayer({selectedHubId}: {selectedHubId: HubId}) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedPlace | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lastFetchedKeyRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);

  const activeHub =
    COIMBATORE_HUBS.find((hub) => hub.id === selectedHubId) ?? COIMBATORE_HUBS[0];
  const hubQuery = activeHub.query;

  const fetchHubPlace = useCallback(
    async (query: string, force = false) => {
      if (!placesLib) return;
      if (!force && lastFetchedKeyRef.current === query) return;
      lastFetchedKeyRef.current = query;
      const currentRequestId = ++requestIdRef.current;

      setIsLoading(true);
      setError(null);

      try {
        const {places} = await placesLib.Place.searchByText({
          textQuery: query,
          fields: ['displayName', 'formattedAddress', 'location'],
          maxResultCount: 1,
          language: 'en',
          region: 'IN',
        });

        if (currentRequestId !== requestIdRef.current) return;

        const firstPlace = places?.[0];
        if (firstPlace?.location) {
          const lat = firstPlace.location.lat();
          const lng = firstPlace.location.lng();
          const nextPlace: ResolvedPlace = {
            name: firstPlace.displayName || activeHub.label,
            address: firstPlace.formattedAddress || AGENCY_INFO.location,
            lat,
            lng,
          };
          setResolvedPlace(nextPlace);
          setInfoOpen(true);

          if (map) {
            map.panTo({lat, lng});
            map.setZoom(selectedHubId === 'city' ? 12 : 14);
          }
        } else {
          setError('Location details could not be resolved right now.');
        }
      } catch (err: unknown) {
        if (currentRequestId !== requestIdRef.current) return;
        const message = err instanceof Error ? err.message : String(err);
        if (
          message.includes('RESOURCE_EXHAUSTED') ||
          message.includes('429') ||
          message.includes('OVER_QUERY_LIMIT')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setError('Unable to load place marker. You can still pan the map or open Google Maps.');
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [placesLib, map, activeHub.label, selectedHubId]
  );

  useEffect(() => {
    void fetchHubPlace(hubQuery);
  }, [hubQuery, fetchHubPlace]);

  return (
    <>
      {resolvedPlace && (
        <AdvancedMarker
          ref={markerRef}
          position={{lat: resolvedPlace.lat, lng: resolvedPlace.lng}}
          title={resolvedPlace.name}
          onClick={() => setInfoOpen(true)}
        >
          <Pin background="#0F6B52" borderColor="#0A4B39" glyphColor="#FFFFFF" />
        </AdvancedMarker>
      )}

      {resolvedPlace && infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={240}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-0.5 text-[#0F1B18]">
            <p className="text-xs font-semibold text-[#0F6B52]">{AGENCY_INFO.name}</p>
            <p className="mt-0.5 text-sm font-semibold">{resolvedPlace.name}</p>
            <p className="mt-0.5 text-xs leading-snug text-[#42524D]">{resolvedPlace.address}</p>
          </div>
        </InfoWindow>
      )}

      {(isLoading || error) && (
        <div className="pointer-events-auto absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-lg border border-[#0F1B18]/15 bg-white/95 px-3 py-2 text-xs text-[#0F1B18] shadow-sm backdrop-blur-sm">
          <span>{isLoading ? `Locating ${activeHub.label}...` : error}</span>
          {error && (
            <button
              type="button"
              onClick={() => {
                lastFetchedKeyRef.current = null;
                void fetchHubPlace(hubQuery, true);
              }}
              className="inline-flex items-center gap-1 font-semibold text-[#0F6B52] whitespace-nowrap shrink-0 hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}
    </>
  );
}

export function CoimbatoreMap() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [selectedHubId, setSelectedHubId] = useState<HubId>('city');

  const activeHub =
    COIMBATORE_HUBS.find((hub) => hub.id === selectedHubId) ?? COIMBATORE_HUBS[0];
  const openMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    activeHub.query
  )}`;

  return (
    <div className="overflow-hidden rounded-xl border border-[#0F1B18]/10 bg-white">
      <div className="flex flex-col gap-3 border-b border-[#0F1B18]/10 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#0F6B52] uppercase">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Service Location</span>
          </p>
          <h3 className="mt-1 font-editorial text-lg font-semibold text-[#0F1B18]">
            {AGENCY_INFO.location}
          </h3>
        </div>

        {/* Interactive Coimbatore Hub Selector */}
        <div
          role="group"
          aria-label="Coimbatore pickup landmarks"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[#0F1B18]/10 bg-[#F0F3F2] p-1"
        >
          {COIMBATORE_HUBS.map((hub) => {
            const active = hub.id === selectedHubId;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => setSelectedHubId(hub.id)}
                className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white text-[#0F1B18] shadow-xs'
                    : 'text-[#42524D] hover:text-[#0F1B18]'
                }`}
              >
                {hub.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Map Viewport with explicit height (CF2) */}
      <div className="relative h-[380px] w-full bg-[#E8EEEC]">
        {apiKey ? (
          <APIProvider apiKey={apiKey} language="en" region="IN">
            <GoogleMap
              defaultCenter={DEFAULT_COIMBATORE_VIEW}
              defaultZoom={12}
              mapId="DEMO_MAP_ID"
              gestureHandling="cooperative"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              className="h-full w-full"
            >
              <CoimbatorePlaceLayer selectedHubId={selectedHubId} />
            </GoogleMap>
          </APIProvider>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#42524D]">
            <MapPin className="h-8 w-8 text-[#0F6B52]" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold text-[#0F1B18]">{AGENCY_INFO.location}</p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed">
              Interactive map preview requires a Google Maps API key. You can view Coimbatore
              directly in Google Maps below.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#0F1B18]/10 bg-[#FAFBFB] px-5 py-3 text-xs text-[#42524D]">
        <span>Pickups across Coimbatore city, airport &amp; railway junction</span>
        <a
          href={openMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-[#0F6B52] whitespace-nowrap shrink-0 hover:underline"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
