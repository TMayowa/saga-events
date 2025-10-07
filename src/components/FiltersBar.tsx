'use client';
import { useFilters } from '@/store/useFilters';
import { categories } from '@/lib/uiData';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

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
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
        <Input
          placeholder="Search events, venues, organizers..."
          className="pl-10"
          value={filters.q}
          onChange={(e) => set({ q: e.target.value })}
        />
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap items-center">
        {/* City Select */}
        <div className="flex gap-2">
          <Select value={filters.city} onValueChange={(value) => set({ city: value })}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Select city" />
            </SelectTrigger>
            <SelectContent>
              {['Oslo','Bergen','Stavanger','Trondheim'].map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Near Me Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={detectLocation}
            disabled={locationStatus === 'loading'}
            className="gap-2"
          >
            {locationStatus === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="hidden sm:inline">Detecting...</span>
              </>
            ) : (
              <>
                <MapPin className="h-4 w-4" />
                <span className="hidden sm:inline">Near Me</span>
              </>
            )}
          </Button>
        </div>

        {/* Category Select */}
        <Select value={filters.category ?? 'all'} onValueChange={(value) => set({ category: value === 'all' ? null : value })}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Free Only Toggle */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10">
          <Switch
            id="free-only"
            checked={filters.freeOnly}
            onCheckedChange={(checked) => set({ freeOnly: checked })}
          />
          <Label htmlFor="free-only" className="text-sm cursor-pointer">
            Free only
          </Label>
        </div>
      </div>
    </div>
  );
}
