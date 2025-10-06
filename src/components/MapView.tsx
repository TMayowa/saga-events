/* eslint-disable @next/next/no-img-element */
'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MarkerClusterer } from '@googlemaps/markerclusterer';
import { DEFAULT_CENTER } from '@/lib/maps';
import { useFilters } from '@/store/useFilters';

const CITY_CENTERS: Record<string, { lat: number; lng: number }> = {
  Oslo: { lat: 59.9139, lng: 10.7522 },
  Bergen: { lat: 60.39299, lng: 5.32415 },
  Stavanger: { lat: 58.969975, lng: 5.733107 },
  Trondheim: { lat: 63.4305, lng: 10.3951 }
};

export default function MapView() {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [events, setEvents] = useState<any[]>([]);
  const { filters } = useFilters();

  useEffect(() => {
    const qp = new URLSearchParams();
    if (filters.city) qp.set('city', filters.city);
    if (filters.category) qp.set('category', filters.category);
    if (filters.freeOnly) qp.set('free', 'true');
    if (filters.q) qp.set('q', filters.q);
    fetch(`/api/events?${qp.toString()}`).then((r) => r.json()).then((d) => setEvents(d.events || []));
  }, [filters]);

  useEffect(() => {
    if (!mapRef.current) return;
    const load = () => initMap();
    
    // Check if Google Maps is already loaded
    if (typeof window !== 'undefined' && (window as any).google?.maps) {
      load();
      return;
    }
    
    // Check if script is already being loaded
    const existingScript = document.getElementById('gmaps-loader');
    if (existingScript) {
      existingScript.addEventListener('load', load);
      return;
    }
    
    // Load the script
    const s = document.createElement('script');
    s.id = 'gmaps-loader';
    s.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GMAPS_KEY || process.env.GOOGLE_MAPS_API_KEY}&libraries=places`;
    s.async = true; 
    s.onload = load; 
    document.head.appendChild(s);

    function initMap() {
      const google = (window as any).google;
      if (!google?.maps) return;
      
      // Use filtered city center, fallback to first event's venue, then default
      const cityCenter = filters.city ? CITY_CENTERS[filters.city] : null;
      const center = cityCenter || events[0]?.venue || DEFAULT_CENTER;
      const map = new google.maps.Map(mapRef.current as HTMLDivElement, { center, zoom: 12, mapId: 'DEMO_MAP_ID' });
      
      // Keep track of currently open InfoWindow
      let currentInfoWindow: any = null;
      
      const markers = events.map((e) => {
        const m = new google.maps.Marker({ position: { lat: e.venue.lat, lng: e.venue.lng }, title: e.title });
        const html = `<div style=\"max-width:240px\"><strong>${e.title}</strong><br/><small>${e.venue.name}</small><br/><em>${new Date(e.startTs).toLocaleString()}</em><br/><a href='/event/${e.id}'>Open</a></div>`;
        const iw = new google.maps.InfoWindow({ content: html });
        m.addListener('click', () => {
          // Close previously open InfoWindow
          if (currentInfoWindow) {
            currentInfoWindow.close();
          }
          iw.open({ anchor: m, map });
          currentInfoWindow = iw;
        });
        return m;
      });
      new MarkerClusterer({ markers, map });
    }
  }, [events]);

  return <div className="h-[60vh] w-full rounded-2xl" ref={mapRef} />;
}
