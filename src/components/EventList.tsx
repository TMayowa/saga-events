/* eslint-disable @next/next/no-img-element */
'use client';
import useSWR from 'swr';
import { useFilters } from '@/store/useFilters';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function EventList() {
  const { filters } = useFilters();
  const qp = new URLSearchParams();
  if (filters.city) qp.set('city', filters.city);
  if (filters.category) qp.set('category', filters.category);
  if (filters.freeOnly) qp.set('free', 'true');
  if (filters.q) qp.set('q', filters.q);
  const { data } = useSWR(`/api/events?${qp.toString()}`, fetcher);
  const events = data?.events ?? [];

  if (events.length === 0) return <p className="text-sm text-zinc-400">No events match your filters.</p>;

  return (
    <div className="space-y-4">
      {events.map((e: any) => {
        const imageUrl = typeof e.imageUrls === 'string' ? e.imageUrls.split(',')[0] : e.imageUrls[0];
        const ticketUrl = e.ticketsUrl || '#';
        return (
          <article key={e.id} className="rounded-2xl border border-zinc-800 overflow-hidden flex flex-col sm:flex-row hover:border-zinc-700 transition-colors">
            <div className="w-full sm:w-48 h-48 sm:h-auto flex-shrink-0">
              <img src={imageUrl} alt={e.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-lg mb-2">
                  <a href={`/event/${e.id}`} className="hover:text-zinc-300">{e.title}</a>
                </h3>
                <p className="text-sm text-zinc-400 mb-1">
                  <span className="inline-block mr-2">📍 {e.venue.name}</span>
                </p>
                <p className="text-sm text-zinc-400 mb-2">
                  <span className="inline-block">🗓️ {new Date(e.startTs).toLocaleString()}</span>
                </p>
                {e.description && (
                  <p className="text-sm text-zinc-500 line-clamp-2">{e.description}</p>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm rounded-full px-3 py-1 border border-zinc-800 bg-zinc-900/50">
                  {e.isFree ? '🎉 Free' : `💰 ${e.priceNok} NOK`}
                </span>
                <a className="text-sm px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors" href={ticketUrl} target="_blank" rel="noreferrer">
                  Get Tickets →
                </a>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
