import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const gate = await requireRole('admin');
  
  if (!gate.ok) {
    return (
      <main className="mx-auto max-w-6xl p-6 min-h-screen">
        <div className="rounded-2xl border border-red-800 bg-red-900/10 p-6">
          <h1 className="text-2xl font-bold text-red-400">Access Denied</h1>
          <p className="text-sm text-zinc-400 mt-2">
            You need admin privileges to access this page.
          </p>
          <Link href="/explore" className="text-sm underline mt-4 inline-block">
            Go to Explore
          </Link>
        </div>
      </main>
    );
  }

  const pending = await prisma.event.findMany({
    where: { status: 'draft' },
    include: { organizer: true, venue: true },
    orderBy: { createdAt: 'desc' },
  });

  const flags = await prisma.flag.findMany({
    where: { status: 'open' },
    include: { event: true, user: true },
    orderBy: { createdAt: 'desc' },
  });

  const stats = {
    totalEvents: await prisma.event.count(),
    publishedEvents: await prisma.event.count({ where: { status: 'published' } }),
    totalUsers: await prisma.user.count(),
    totalOrganizers: await prisma.organizer.count(),
  };

  return (
    <main className="mx-auto max-w-6xl p-6 space-y-8">
      <section>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-sm text-zinc-400 mt-2">
          Moderate events, review flags, and manage the platform.
        </p>
      </section>

      {/* Stats */}
      <section className="grid md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-zinc-800 p-4">
          <p className="text-sm text-zinc-400">Total Events</p>
          <p className="text-2xl font-bold">{stats.totalEvents}</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 p-4">
          <p className="text-sm text-zinc-400">Published</p>
          <p className="text-2xl font-bold text-green-400">{stats.publishedEvents}</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 p-4">
          <p className="text-sm text-zinc-400">Users</p>
          <p className="text-2xl font-bold">{stats.totalUsers}</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 p-4">
          <p className="text-sm text-zinc-400">Organizers</p>
          <p className="text-2xl font-bold">{stats.totalOrganizers}</p>
        </div>
      </section>

      {/* Pending Events */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Pending Events</h2>
          <span className="text-sm text-zinc-400">{pending.length} pending</span>
        </div>
        
        {pending.length === 0 ? (
          <p className="text-sm text-zinc-400 p-4 rounded-2xl border border-zinc-800">
            No pending events. All events are approved!
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {pending.map((e) => {
              const imageUrl = typeof e.imageUrls === 'string' ? e.imageUrls.split(',')[0] : e.imageUrls[0] || '';
              return (
                <div
                  key={e.id}
                  className="rounded-2xl border border-yellow-800 bg-yellow-900/5 overflow-hidden"
                >
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt={e.title}
                      className="w-full h-32 object-cover"
                    />
                  )}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold">{e.title}</h3>
                      <p className="text-xs text-zinc-400">
                        {e.organizer.name} · {e.venue.city} · {new Date(e.startTs).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="text-sm text-zinc-300 line-clamp-2">{e.description}</p>
                    <div className="flex gap-2">
                      <form action={`/api/admin/events/${e.id}/approve`} method="POST">
                        <button
                          type="submit"
                          className="text-sm px-3 py-1 rounded-xl bg-green-600 hover:bg-green-700 transition-colors"
                        >
                          Approve
                        </button>
                      </form>
                      <form action={`/api/admin/events/${e.id}/reject`} method="POST">
                        <button
                          type="submit"
                          className="text-sm px-3 py-1 rounded-xl bg-red-600 hover:bg-red-700 transition-colors"
                        >
                          Reject
                        </button>
                      </form>
                      <Link
                        href={`/event/${e.id}`}
                        className="text-sm px-3 py-1 rounded-xl border border-zinc-800 hover:bg-zinc-800 transition-colors"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Open Flags */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Open Flags</h2>
          <span className="text-sm text-zinc-400">{flags.length} open</span>
        </div>

        {flags.length === 0 ? (
          <p className="text-sm text-zinc-400 p-4 rounded-2xl border border-zinc-800">
            No open flags. Great community!
          </p>
        ) : (
          <div className="space-y-3">
            {flags.map((f) => (
              <div
                key={f.id}
                className="rounded-2xl border border-red-800 bg-red-900/5 p-4 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-red-400">{f.reason.toUpperCase()}</p>
                    <p className="text-sm text-zinc-300 mt-1">{f.detail || 'No details provided'}</p>
                    <p className="text-xs text-zinc-500 mt-2">
                      Event: <Link href={`/event/${f.eventId}`} className="underline">{f.event.title}</Link>
                      {f.user && ` · Reported by: ${f.user.email || 'User'}`}
                      {!f.user && ' · Reported anonymously'}
                      {' · '}
                      {new Date(f.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <form action={`/api/admin/flags/${f.id}/resolve`} method="POST">
                    <button
                      type="submit"
                      className="text-sm px-3 py-1 rounded-xl border border-zinc-700 hover:bg-zinc-800 transition-colors"
                    >
                      Mark Resolved
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
