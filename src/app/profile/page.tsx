import BottomNav from '@/components/BottomNav';
import Link from 'next/link';

export default function ProfilePage() {
  return (
    <main className="mx-auto max-w-4xl p-4 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-sm text-zinc-400">Manage your identity, organizer tools, and settings.</p>
      </header>
      <section className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-4">
          <div className="rounded-2xl border border-zinc-800 p-4">
            <h2 className="font-semibold mb-2">Organizer</h2>
            <p className="text-sm text-zinc-400">Create and manage events.</p>
            <div className="mt-3 flex gap-3 text-sm">
              <Link className="underline" href="/organizer/new">Create Event</Link>
              <Link className="underline" href="/organizer">Organizer Dashboard</Link>
            </div>
          </div>
          <div className="rounded-2xl border border-zinc-800 p-4">
            <h2 className="font-semibold mb-2">Settings</h2>
            <div className="grid gap-2 text-sm">
              <label className="flex items-center justify-between gap-4"><span>Location permission</span><input type="checkbox" defaultChecked /></label>
              <label className="flex items-center justify-between gap-4"><span>Email notifications</span><input type="checkbox" /></label>
              <label className="flex items-center justify-between gap-4"><span>Language</span><select className="rounded-xl border border-zinc-800 px-3 py-2 bg-transparent"><option>English</option><option>Norwegian</option></select></label>
            </div>
          </div>
        </div>
        <aside className="space-y-4">
          <div className="rounded-2xl border border-zinc-800 p-4">
            <h2 className="font-semibold mb-2">Account</h2>
            <p className="text-sm text-zinc-400">Signed in as demo@saga.app</p>
            <div className="mt-3 flex gap-3 text-sm">
              <a className="underline" href="/api/auth/signin">Sign in</a>
              <a className="underline" href="/api/auth/signout">Sign out</a>
            </div>
          </div>
        </aside>
      </section>
      <BottomNav active="profile" />
    </main>
  );
}
