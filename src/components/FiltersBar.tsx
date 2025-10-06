'use client';
import { useFilters } from '@/store/useFilters';
import { categories } from '@/lib/uiData';
import { Search } from 'lucide-react';
import { useState } from 'react';

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  Oslo: { lat: 59.9139, lng: 10.7522 },
  Bergen: { lat: 60.3913, lng: 5.3221 },
  Stavanger: { lat: 58.9700, lng: 5.7331 },
  Trondheim: { lat: 63.4305, lng: 10.3951 }
};

export default function FiltersBar() {
  const { filters, set } = useFilters();
  const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  // Calculate distance between two coordinates using Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Find nearest city based on user's location
  const findNearestCity = (lat: number, lng: number): string => {
    let nearestCity = 'Oslo';
    let minDistance = Infinity;
    
    for (const [city, coords] of Object.entries(CITY_COORDS)) {
      const distance = calculateDistance(lat, lng, coords.lat, coords.lng);
      if (distance < minDistance) {
        minDistance = distance;
        nearestCity = city;
      }
    }
    
    return nearestCity;
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setLocationStatus('loading');
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const nearestCity = findNearestCity(latitude, longitude);
        set({ city: nearestCity });
        setLocationStatus('idle');
      },
      (error) => {
        console.error('Error getting location:', error);
        setLocationStatus('error');
        setTimeout(() => setLocationStatus('idle'), 3000);
        
        let errorMessage = 'Unable to get your location';
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage = 'Location permission denied. Please enable location access in your browser settings.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage = 'Location information is unavailable.';
        } else if (error.code === error.TIMEOUT) {
          errorMessage = 'Location request timed out.';
        }
        alert(errorMessage);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-2 rounded-xl border border-zinc-800 px-3 py-2">
        <Search className="h-4 w-4" />
        <input
          placeholder="Search events, venues, organizers"
          className="bg-transparent outline-none w-64"
          value={filters.q}
          onChange={(e) => set({ q: e.target.value })}
        />
      </div>
      <div className="flex gap-2 flex-wrap">
        <div className="flex gap-2">
          <select className="rounded-xl border border-zinc-800 px-3 py-2" value={filters.city} onChange={(e) => set({ city: e.target.value })}>
            {['Oslo','Bergen','Stavanger','Trondheim'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button
            onClick={detectLocation}
            disabled={locationStatus === 'loading'}
            className="rounded-xl border border-zinc-800 px-3 py-2 hover:bg-white/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            title="Detect my location"
          >
            {locationStatus === 'loading' ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-sm">Detecting...</span>
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-sm hidden sm:inline">Near Me</span>
              </>
            )}
          </button>
        </div>
        <select className="rounded-xl border border-zinc-800 px-3 py-2" value={filters.category ?? ''} onChange={(e) => set({ category: e.target.value || null })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <label className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 px-3 py-2">
          <input type="checkbox" checked={filters.freeOnly} onChange={(e) => set({ freeOnly: e.target.checked })} />
          Free only
        </label>
      </div>
    </div>
  );
}
