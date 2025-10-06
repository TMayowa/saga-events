import { prisma } from '@/lib/db';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function OrganizerDashboard() {
  const orgs = await prisma.organizer.findMany({ include: { events: true } });
  return (
    <main className="mx-auto max-w-5xl p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Organizer Dashboard</h1>
        <Link href="/profile" className="rounded-xl border border-zinc-800 px-4 py-2 text-sm hover:bg-white/5">
          Profile
        </Link>
      </div>
      <Link className="inline-block rounded-xl bg-white/10 px-4 py-2 hover:bg-white/20" href="/organizer/new">Create Event</Link>
      {orgs.map((o) => (
        <section key={o.id} className="space-y-2">
          <h2 className="text-lg font-semibold">{o.name}</h2>
          <ul className="space-y-1">
            {o.events.map((e) => (<li key={e.id}><a className="underline" href={`/event/${e.id}`}>{e.title}</a> — {new Date(e.startTs).toLocaleString()}</li>))}
          </ul>
        </section>
      ))}
    </main>
  );
}
