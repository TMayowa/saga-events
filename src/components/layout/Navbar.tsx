'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { MapPin, Compass, Calendar, Heart, User, LogOut, Plus, Shield, Users, Settings } from 'lucide-react';
import Container from './Container';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

import { Sparkles } from 'lucide-react';

const navItems = [
  { href: '/map', label: 'Map', icon: MapPin },
  { href: '/ai', label: 'AI Assistant', icon: Sparkles },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/events', label: 'My Events', icon: Calendar },
  { href: '/saved', label: 'Saved', icon: Heart },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const isLoading = status === 'loading';
  
  // Get user role
  const userRole = (session?.user as any)?.role as 'attendee' | 'organizer' | 'admin' | undefined;
  const isAdmin = userRole === 'admin';
  const isOrganizerOrAdmin = userRole === 'organizer' || userRole === 'admin';

  return (
    <header className="sticky top-0 z-40 bg-[#0a0e1f]/80 backdrop-blur-xl border-b border-white/10">
      <Container className="h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/explore" className="flex items-center gap-2 group">
          <div className="relative w-8 h-8">
            <Image 
              src="/logo.svg" 
              alt="Saga" 
              width={32} 
              height={32}
              className="group-hover:scale-110 transition-transform"
            />
          </div>
          <span className="font-bold text-xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Saga
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Section */}
        <div className="flex items-center gap-3">
          {!isLoading && (
            <>
              {session ? (
                <>
                  {/* Create Event Button - Desktop */}
                  <Link href="/organizer/new" className="hidden md:block">
                    <Button size="sm" className="gap-2">
                      <Plus className="w-4 h-4" />
                      Create Event
                    </Button>
                  </Link>

                  {/* User Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                          {session.user?.image ? (
                            <Image
                              src={session.user.image}
                              alt={session.user.name || 'User'}
                              width={32}
                              height={32}
                              className="rounded-full"
                            />
                          ) : (
                            <User className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <span className="hidden md:block text-sm text-white/90">
                          {session.user?.name || 'Account'}
                        </span>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem asChild>
                        <Link href="/profile" className="cursor-pointer">
                          <User className="w-4 h-4 mr-2" />
                          Profile
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/settings" className="cursor-pointer">
                          <Settings className="w-4 h-4 mr-2" />
                          Settings
                        </Link>
                      </DropdownMenuItem>
                      
                      {/* Admin Links */}
                      {isAdmin && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                            <Link href="/admin/users" className="cursor-pointer">
                              <Shield className="w-4 h-4 mr-2" />
                              Admin Panel
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/admin/audit" className="cursor-pointer">
                              <Calendar className="w-4 h-4 mr-2" />
                              Audit Logs
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/admin/events" className="cursor-pointer">
                              <Calendar className="w-4 h-4 mr-2" />
                              Event Moderation
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/admin/health" className="cursor-pointer">
                              <Shield className="w-4 h-4 mr-2" />
                              System Health
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}
                      
                      {/* Organizer Links */}
                      {isOrganizerOrAdmin && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                            <Link href="/organizer/new" className="cursor-pointer md:hidden">
                              <Plus className="w-4 h-4 mr-2" />
                              Create Event
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/organizer/team" className="cursor-pointer">
                              <Users className="w-4 h-4 mr-2" />
                              Team Management
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href="/organizer/events" className="cursor-pointer">
                              <Calendar className="w-4 h-4 mr-2" />
                              My Events
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}
                      
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="cursor-pointer text-red-400 focus:text-red-400"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link href="/sign-in">
                    <Button variant="ghost" size="sm" className="text-white/90">
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/sign-up" className="hidden md:block">
                    <Button size="sm">
                      Sign Up
                    </Button>
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </Container>
    </header>
  );
}
