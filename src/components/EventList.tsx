'use client';
import useSWR from 'swr';
import { useFilters } from '@/store/useFilters';
import { Skeleton } from '@/components/ui/skeleton';
import EventCard from '@/components/EventCard';
import EmptyState from '@/components/ui/empty-state';
import { toast } from 'sonner';
import { PartyPopper } from 'lucide-react';

const fetcher = (u: string) => fetch(u).then((r) => r.json());

export default function EventList() {
  const { filters } = useFilters();
  const qp = new URLSearchParams();
  if (filters.city) qp.set('city', filters.city);
  if (filters.category) qp.set('category', filters.category as string);
  if (filters.freeOnly) qp.set('free', 'true');
  if (filters.q) qp.set('q', filters.q);
  const { data, isLoading } = useSWR(`/api/events?${qp.toString()}`, fetcher);

  const handleSave = (e: any) => {
    toast.success(`Saved: ${e.title}`);
    // TODO: Implement save API call
  };

  const handleRSVP = (e: any) => {
    toast.success(`RSVP'd to: ${e.title}`);
    // TODO: Implement RSVP API call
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
        <EventCard key={e.id} event={e} onSave={handleSave} onRSVP={handleRSVP} />
      ))}
    </div>
  );
}
