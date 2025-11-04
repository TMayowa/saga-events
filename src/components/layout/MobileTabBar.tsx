'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MapPin, Compass, Calendar, Heart, User, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const tabs = [
  { href: '/map', label: 'Map', icon: MapPin },
  { href: '/ai', label: 'AI', icon: Sparkles },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/saved', label: 'Saved', icon: Heart },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function MobileTabBar() {
  const pathname = usePathname();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0a0e1f]/95 backdrop-blur-xl border-t border-white/10">
      <nav className="flex items-center justify-around px-2 py-2 safe-area-inset-bottom">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all min-w-[60px]",
                isActive
                  ? "text-white"
                  : "text-white/50 hover:text-white/80"
              )}
            >
              <div className={cn(
                "relative p-2 rounded-xl transition-all",
                isActive && "bg-white/10"
              )}>
                <Icon className="w-5 h-5" />
                {isActive && (
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-500" />
                )}
              </div>
              <span className="text-xs font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
