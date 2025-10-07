/* eslint-disable @next/next/no-img-element */
'use client';
import { useEffect, useRef } from 'react';

export type PlaceResult = {
  name: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
};

export default function PlacesAutocomplete({ onSelect, initial }: { onSelect: (p: PlaceResult) => void; initial?: string; }) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const apiKey = 'AIzaSyDKuOCLi9M41B_ZDwcafOHHLzZFiDP6woE'; // Hardcoded for now since NEXT_PUBLIC_ vars need rebuild
    
    const start = () => init();
    
    // Check if Google Maps is already loaded
    if (typeof window !== 'undefined' && (window as any).google?.maps) {
      start();
      return;
    }
    
    // Check if script is already being loaded
    const existingScript = document.getElementById('gmaps-loader');
    if (existingScript) {
      // Wait for it to load
      existingScript.addEventListener('load', start);
      return;
    }
    
    // Load the script
    const s = document.createElement('script');
    s.id = 'gmaps-loader';
    s.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    s.async = true; 
    s.defer = true;
    s.onload = start;
    s.onerror = () => {
      console.error('Failed to load Google Maps API');
      if (inputRef.current) {
        inputRef.current.placeholder = 'Google Maps failed to load. Please enter venue details manually.';
        inputRef.current.disabled = true;
      }
    };
    document.head.appendChild(s);

    function init() {
      const google = (window as any).google;
      if (!google?.maps || !inputRef.current) return;
      
      const ac = new google.maps.places.Autocomplete(inputRef.current!, { fields: ['name', 'formatted_address', 'geometry', 'address_components'] });
      ac.addListener('place_changed', () => {
        const place = ac.getPlace();
        const loc = place.geometry?.location;
        if (!place || !loc) return;
        const cityComp = (place.address_components || []).find((c: any) => c.types.includes('locality') || c.types.includes('postal_town'));
        const city = (cityComp?.long_name) || '';
        // Round to 6 decimal places for database compatibility
        const roundTo6 = (num: number) => Math.round(num * 1000000) / 1000000;
        onSelect({
          name: place.name || inputRef.current!.value,
          address: place.formatted_address || '',
          city,
          lat: roundTo6(loc.lat()),
          lng: roundTo6(loc.lng())
        });
      });
    }
  }, [onSelect]);

  return (
    <input 
      ref={inputRef} 
      defaultValue={initial} 
      placeholder="Search for a venue (e.g., Oslo Concert Hall)" 
      className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    />
  );
}
