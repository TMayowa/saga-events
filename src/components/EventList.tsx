'use client';
import useSWR from 'swr';
import { useFilters } from '@/store/useFilters';
import { Skeleton } from '@/components/ui/skeleton';
import EventCard from '@/components/EventCard';
import EmptyState from '@/components/ui/empty-state';
import { toast } from 'sonner';
import { PartyPopper } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useState } from 'react';

const fetcher = (u: string) => fetch(u).then((r) => r.json());

export default function EventList() {
  const { filters } = useFilters();
  const { data: session } = useSession();
  const [savedEvents, setSavedEvents] = useState<Set<string>>(new Set());
  const [rsvpEvents, setRsvpEvents] = useState<Set<string>>(new Set());
  
  const qp = new URLSearchParams();
  if (filters.city) qp.set('city', filters.city);
  if (filters.category) qp.set('category', filters.category as string);
  if (filters.freeOnly) qp.set('free', 'true');
  if (filters.q) qp.set('q', filters.q);
  const { data, isLoading } = useSWR(`/api/events?${qp.toString()}`, fetcher);

  const handleSave = async (e: any) => {
    console.log('[EventList] handleSave called:', { eventId: e.id, eventTitle: e.title });
    console.log('[EventList] Session:', { userId: session?.user?.id, userEmail: session?.user?.email });
    
    if (!session?.user?.id) {
      console.warn('[EventList] No session or user ID');
      toast.error('Please sign in to save events');
      return;
    }

    try {
      const payload = {
        userId: session.user.id,
        eventId: e.id,
        saved: true
      };
      console.log('[EventList] Sending save request:', payload);
      
      const response = await fetch('/api/saves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      console.log('[EventList] Save response:', { status: response.status, data });

      if (response.ok) {
        setSavedEvents(prev => new Set(prev).add(e.id));
        toast.success(`Saved: ${e.title}`);
      } else {
        throw new Error(data.error || 'Failed to save event');
      }
    } catch (error: any) {
      console.error('[EventList] Save error:', error);
      toast.error(error.message || 'Failed to save event');
    }
  };

  const handleRSVP = async (e: any) => {
    console.log('[EventList] handleRSVP called:', { eventId: e.id, eventTitle: e.title });
    console.log('[EventList] Session:', { userId: session?.user?.id, userEmail: session?.user?.email });
    
    if (!session?.user?.id) {
      console.warn('[EventList] No session or user ID');
      toast.error('Please sign in to RSVP');
      return;
    }

    try {
      const payload = {
        userId: session.user.id,
        eventId: e.id,
        state: 'going'
      };
      console.log('[EventList] Sending RSVP request:', payload);
      
      const response = await fetch('/api/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      console.log('[EventList] RSVP response:', { status: response.status, data });

      if (response.ok) {
        setRsvpEvents(prev => new Set(prev).add(e.id));
        toast.success(`RSVP'd to: ${e.title}`);
      } else {
        throw new Error(data.error || 'Failed to RSVP');
      }
    } catch (error: any) {
      console.error('[EventList] RSVP error:', error);
      toast.error(error.message || 'Failed to RSVP');
    }
  };

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 9 }).map((_, i) => (
          <Skeleton key={i} className="h-96 rounded-xl" />
        ))}
      </div>
    );
  }

  const events = data?.events || [];
  
  if (!events.length) {
    return (
      <EmptyState
        icon={PartyPopper}
        title="No events found"
        description="Try adjusting your filters to discover more events"
      />
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {events.map((e: any) => (
        <EventCard 
          key={e.id} 
          event={e} 
          onSave={handleSave} 
          onRSVP={handleRSVP}
          isSaved={savedEvents.has(e.id)}
          isRSVPed={rsvpEvents.has(e.id)}
        />
      ))}
    </div>
  );
}
