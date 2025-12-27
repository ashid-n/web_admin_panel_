import { useState, useEffect, useCallback } from 'react';
import { Bus, MapPin, Phone, AlertTriangle, Loader2 } from 'lucide-react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import api from '../lib/api';

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const center = {
  lat: 12.9716,
  lng: 77.5946
};

const mapStyles = [
  {
    "featureType": "administrative",
    "elementType": "geometry",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "poi",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "road",
    "elementType": "labels.icon",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "transit",
    "stylers": [{ "visibility": "off" }]
  }
];

const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const Transport = () => {
  const [buses, setBuses] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: googleMapsApiKey
  });

  const fetchBuses = async () => {
    try {
      const response = await api.get('/transport');
      setBuses(response.data);
      setFetchError(null);
    } catch (error) {
      console.error('Error fetching bus data:', error);
      setFetchError(error.response?.data?.error || error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const [fetchError, setFetchError] = useState(null);
  const isKeyPlaceholder = !googleMapsApiKey || googleMapsApiKey === "YOUR_GOOGLE_MAPS_API_KEY_HERE";

  useEffect(() => {
    fetchBuses();
    const interval = setInterval(fetchBuses, 30000); 
    return () => clearInterval(interval);
  }, []);

  const [map, setMap] = useState(null);

  const onLoad = useCallback(function callback(map) {
    if (buses.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      buses.forEach(bus => {
        if (bus.lat && bus.lng) bounds.extend({ lat: bus.lat, lng: bus.lng });
      });
      map.fitBounds(bounds);
    }
    setMap(map);
  }, [buses]);

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transport Management</h1>
          <p className="text-gray-500 text-sm mt-1">Live tracking and fleet management</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-lg shadow-red-500/30">
          <AlertTriangle className="w-4 h-4" />
          <span>Emergency Alert</span>
        </button>
      </div>

      {isKeyPlaceholder && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3 text-amber-800">
           <AlertTriangle className="w-5 h-5 flex-shrink-0" />
           <p className="text-sm">
             <strong>API Key Missing:</strong> Please add your Google Maps API Key to <code>client/.env</code> to enable live tracking.
           </p>
        </div>
      )}

      {fetchError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-800">
           <AlertTriangle className="w-5 h-5 flex-shrink-0" />
           <p className="text-sm">
             <strong>Database Error:</strong> {fetchError}. Make sure you've run the SQL script in Supabase.
           </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl h-[500px] shadow-sm border border-gray-100 overflow-hidden relative">
          {isKeyPlaceholder ? (
             <div className="absolute inset-0 bg-gray-50 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                  <MapPin className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Map Configuration Required</h3>
                <p className="text-sm text-gray-500 max-w-xs mb-6">
                  Live tracking requires a Google Maps API Key. Please update your environment variables.
                </p>
             </div>
          ) : isLoaded ? (
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={center}
              zoom={12}
              onLoad={onLoad}
              onUnmount={onUnmount}
              options={{
                styles: mapStyles,
                disableDefaultUI: false,
                zoomControl: true,
              }}
            >
              {buses.map((bus) => (
                <Marker
                  key={bus.id}
                  position={{ lat: bus.lat, lng: bus.lng }}
                  onClick={() => setSelectedBus(bus)}
                  icon={window.google ? {
                    url: 'https://maps.google.com/mapfiles/kml/shapes/bus.png',
                    scaledSize: new window.google.maps.Size(32, 32)
                  } : null}
                />
              ))}

              {selectedBus && (
                <InfoWindow
                  position={{ lat: selectedBus.lat, lng: selectedBus.lng }}
                  onCloseClick={() => setSelectedBus(null)}
                >
                  <div className="p-2 min-w-[200px]">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-1.5 bg-yellow-50 rounded text-yellow-600">
                        <Bus className="w-4 h-4" />
                      </div>
                      <h4 className="font-bold text-gray-900">Bus {selectedBus.bus_number}</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-1"><strong>Route:</strong> {selectedBus.route_name}</p>
                    <p className="text-sm text-gray-600 mb-1"><strong>Driver:</strong> {selectedBus.driver_name}</p>
                    <div className="flex items-center gap-2 mt-2">
                       <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                         selectedBus.status === 'On Time' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                       }`}>
                         {selectedBus.status}
                       </span>
                    </div>
                  </div>
                </InfoWindow>
              )}
            </GoogleMap>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50 gap-4">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <p className="text-gray-500 font-medium">Loading Live Map...</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="font-bold text-gray-900">Active Fleet</h3>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
              {buses.length} Active
            </span>
          </div>
          
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-4 overflow-y-auto max-h-[420px] pr-1 custom-scrollbar">
              {buses.map((bus) => (
                <div 
                  key={bus.id} 
                  onClick={() => setSelectedBus(bus)}
                  className={`bg-white p-4 rounded-xl border transition-all cursor-pointer hover:shadow-md ${
                    selectedBus?.id === bus.id ? 'border-blue-500 ring-4 ring-blue-500/10' : 'border-gray-100'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      bus.status === 'On Time' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                    }`}>
                      <Bus className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-gray-900">Bus {bus.bus_number}</h4>
                          <p className="text-xs text-gray-500 mt-0.5">{bus.route_name}</p>
                        </div>
                        <span className={`w-2 h-2 rounded-full mt-2 ${
                          bus.status === 'On Time' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500'
                        }`} />
                      </div>
                      <div className="mt-3 flex items-center gap-4 text-[11px] text-gray-500 font-medium">
                        <span className="flex items-center gap-1.5">
                          <Phone className="w-3 h-3" /> {bus.driver_name}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3 h-3" /> Tracking Live
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {buses.length === 0 && (
                <div className="text-center py-8">
                   <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                     <Bus className="w-6 h-6 text-gray-400" />
                   </div>
                   <p className="text-sm text-gray-500">No active buses found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const mapStyles_redundant = []; // Removed old definition below


export default Transport;
