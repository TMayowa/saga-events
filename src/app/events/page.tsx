/* eslint-disable @next/next/no-img-element */
import { prisma } from '@/lib/db';
import BottomNav from '@/components/BottomNav';

// Demo user until NextAuth is configured
const DEMO_USER_EMAIL = 'demo@saga.app';

export const dynamic = 'force-dynamic';

export default async function MyEventsPage() {
  try {
    const user = await prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL } });
    if (!user) {
      return (
        <main className="mx-auto max-w-6xl p-4 space-y-4">
          <header className="space-y-2">
            <h1 className="text-2xl font-bold">My Events</h1>
            <p className="text-sm text-zinc-400">Events you marked Going or Interested.</p>
          </header>
          <p className="text-sm text-zinc-400">Please sign in to see your events.</p>
          <BottomNav active="events" />
        </main>
      );
    }
    const rsvps = await prisma.rSVP.findMany({ where: { userId: user.id }, include: { event: { include: { venue: true } } }, orderBy: { event: { startTs: 'asc' } } });
    return (
      <main className="mx-auto max-w-6xl p-4 space-y-4">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold">My Events</h1>
          <p className="text-sm text-zinc-400">Events you marked Going or Interested.</p>
        </header>
        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rsvps.length === 0 && <p className="text-sm text-zinc-400">No RSVPs yet — explore what's happening this week.</p>}
          {rsvps.map((r) => {
            const imageUrl = typeof r.event.imageUrls === 'string' ? r.event.imageUrls.split(',')[0] : r.event.imageUrls[0];
            return (
              <article key={r.id} className="rounded-2xl border border-zinc-800 overflow-hidden">
                <img src={imageUrl} alt={r.event.title} className="h-40 w-full object-cover" />
                <div className="p-4">
                  <h3 className="font-semibold"><a href={`/event/${r.event.id}`}>{r.event.title}</a></h3>
                  <p className="text-xs text-zinc-400">{r.state.toUpperCase()} · {r.event.venue.name} · {new Date(r.event.startTs).toLocaleString()}</p>
                </div>
              </article>
            );
          })}
        </section>
        <BottomNav active="events" />
      </main>
    );
  } catch (error) {
    console.error('Error loading events:', error);
    return (
      <main className="mx-auto max-w-6xl p-4 space-y-4">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold">My Events</h1>
          <p className="text-sm text-zinc-400">Events you marked Going or Interested.</p>
        </header>
        <p className="text-sm text-red-400">Error loading events. Please try again later.</p>
        <BottomNav active="events" />
      </main>
    );
  }
}
