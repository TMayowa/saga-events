import EventList from '@/components/EventList';
import FiltersBar from '@/components/FiltersBar';
import BottomNav from '@/components/BottomNav';
import Link from 'next/link';

export default function Explore() {
  return (
    <>
      <main className="mx-auto max-w-6xl p-4 space-y-4 min-h-screen">
        <header className="space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Explore</h1>
              <p className="text-sm text-zinc-400">Choose a city, use filters, and discover.</p>
            </div>
            <Link href="/map" className="rounded-xl border border-zinc-800 px-4 py-2 text-sm hover:bg-white/5 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Map View
            </Link>
          </div>
        </header>
        <FiltersBar />
        <section className="space-y-3 pb-20">
          <h2 className="text-lg font-semibold">Events</h2>
          <EventList />
        </section>
      </main>
      <BottomNav active="explore" />
    </>
  );
}
