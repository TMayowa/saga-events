'use client';
import { useEffect, useState } from 'react';
import EventCardPro from '@/components/cards/EventCardPro';

export default function CarouselBottomSheet() {
  const [open, setOpen] = useState(true);
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/events?city=Oslo')
      .then((r) => r.json())
      .then((j) => setEvents(j.events || []));
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 transition-transform md:hidden ${
        open ? 'translate-y-0' : 'translate-y-[70%]'
      }`}
    >
      <div className="mx-auto max-w-6xl rounded-t-2xl border border-token-border bg-token-bg p-3 shadow-xl">
        <div className="h-1.5 w-10 mx-auto rounded-full bg-white/20 mb-3 cursor-pointer" onClick={() => setOpen(!open)} />
        <div className="flex gap-3 overflow-x-auto pb-3 snap-x">
          <div className="shrink-0 w-3" />
          {events.map((e: any) => (
            <div key={e.id} className="shrink-0 snap-start w-72">
              <EventCardPro e={e} />
            </div>
          ))}
          <div className="shrink-0 w-3" />
        </div>
      </div>
    </div>
  );
}