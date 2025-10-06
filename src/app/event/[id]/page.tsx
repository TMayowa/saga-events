/* eslint-disable @next/next/no-img-element */
import { prisma } from '@/lib/db';
import Link from 'next/link';

export default async function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await prisma.event.findUnique({ where: { id }, include: { venue: true, organizer: true } });
  if (!e) return <div className="p-8">Not found</div>;
  
  const imageUrl = typeof e.imageUrls === 'string' ? e.imageUrls.split(',')[0] : e.imageUrls[0];
  
  return (
    <main className="mx-auto max-w-3xl p-4 space-y-4">
      <img className="rounded-2xl w-full h-64 object-cover" src={imageUrl} alt={e.title} />
      <h1 className="text-2xl font-bold">{e.title}</h1>
      <p className="text-sm text-zinc-400">{new Date(e.startTs).toLocaleString()} — {e.venue.name}, {e.venue.city}</p>
      <div className="flex gap-2 text-sm">
        <a className="underline" href={`/api/ics/${e.id}`}>Add to Calendar (.ics)</a>
        {e.ticketsUrl && <a className="underline" href={e.ticketsUrl} target="_blank" rel="noreferrer">Tickets</a>}
        <Link className="underline" href={`/?city=${e.venue.city}`}>Back to Explore</Link>
      </div>
      <p className="leading-relaxed whitespace-pre-wrap">{e.description}</p>
      <div id="map" className="h-64 w-full rounded-2xl border border-zinc-800" />
      <script dangerouslySetInnerHTML={{ __html: `
        (function(){
          const s=document.createElement('script');
          s.src='https://maps.googleapis.com/maps/api/js?key=${process.env.GOOGLE_MAPS_API_KEY}&libraries=places';
          s.onload=function(){
            const map=new google.maps.Map(document.getElementById('map'),{center:{lat:${e.venue.lat},lng:${e.venue.lng}},zoom:14});
            new google.maps.Marker({position:{lat:${e.venue.lat},lng:${e.venue.lng}},map});
          };
          document.head.appendChild(s);
        })();
      ` }} />
    </main>
  );
}
