/* eslint-disable @next/next/no-img-element */
import { prisma } from '@/lib/db';
import BottomNav from '@/components/BottomNav';
const DEMO_USER_EMAIL = 'demo@saga.app';

export const dynamic = 'force-dynamic';

export default async function SavedPage() {
  const user = await prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL } });
  if (!user) {
    return (
      <main className="mx-auto max-w-6xl p-4 space-y-4">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold">Saved</h1>
          <p className="text-sm text-zinc-400">Your bookmarked events.</p>
        </header>
        <p className="text-sm text-zinc-400">Please sign in to see your saved events.</p>
        <BottomNav active="saved" />
      </main>
    );
  }
  const saved = await prisma.save.findMany({ where: { userId: user.id }, include: { event: { include: { venue: true } } } });
  return (
    <main className="mx-auto max-w-6xl p-4 space-y-4">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Saved</h1>
        <p className="text-sm text-zinc-400">Your bookmarked events.</p>
      </header>
      <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {saved.length === 0 && <p className="text-sm text-zinc-400">You haven't saved any events yet. Tap the bookmark on events you like.</p>}
        {saved.map((s) => {
          const imageUrl = typeof s.event.imageUrls === 'string' ? s.event.imageUrls.split(',')[0] : s.event.imageUrls[0];
          return (
            <article key={s.id} className="rounded-2xl border border-zinc-800 overflow-hidden">
              <img src={imageUrl} alt={s.event.title} className="h-40 w-full object-cover" />
              <div className="p-4">
                <h3 className="font-semibold"><a href={`/event/${s.event.id}`}>{s.event.title}</a></h3>
                <p className="text-xs text-zinc-400">{s.event.venue.name} · {new Date(s.event.startTs).toLocaleString()}</p>
              </div>
            </article>
          );
        })}
      </section>
      <BottomNav active="saved" />
    </main>
  );
}
