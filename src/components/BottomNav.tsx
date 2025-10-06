import Link from 'next/link';
import { Map, Compass, CalendarCheck2, Bookmark, User } from 'lucide-react';
import { ReactNode } from 'react';

export default function BottomNav({ active }: { active: 'map'|'explore'|'events'|'saved'|'profile' }) {
  const item = (href: string, label: string, icon: ReactNode, id: typeof active) => (
    <Link href={href} className={`flex flex-col items-center gap-1 text-xs ${active===id?'text-white':'text-zinc-400'}`}>
      {icon}
      <span>{label}</span>
    </Link>
  );
  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-zinc-800 bg-black/80 backdrop-blur supports-[backdrop-filter]:bg-black/60">
      <div className="mx-auto max-w-6xl grid grid-cols-5 py-2">
        {item('/map','Map', <Map className="h-5 w-5" />, 'map')}
        {item('/explore','Explore', <Compass className="h-5 w-5" />, 'explore')}
        {item('/events','My Events', <CalendarCheck2 className="h-5 w-5" />, 'events')}
        {item('/saved','Saved', <Bookmark className="h-5 w-5" />, 'saved')}
        {item('/profile','Profile', <User className="h-5 w-5" />, 'profile')}
      </div>
    </nav>
  );
}
