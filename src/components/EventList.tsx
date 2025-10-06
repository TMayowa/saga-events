'use client';
import useSWR from 'swr';
import { useFilters } from '@/store/useFilters';
import Skeleton from '@/components/ui/Skeleton';
import EventCardPro from '@/components/cards/EventCardPro';
import { toast } from 'sonner';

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

  if (isLoading)
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    );

  const events = data?.events || [];
  if (!events.length) return <p className="text-sm text-token-muted">No events match your filters.</p>;

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {events.map((e: any) => (
        <EventCardPro key={e.id} e={e} onSave={handleSave} onRSVP={handleRSVP} />
      ))}
    </div>
  );
}
