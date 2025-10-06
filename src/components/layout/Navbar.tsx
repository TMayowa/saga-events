import Link from 'next/link';
import Image from 'next/image';
import Container from './Container';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-token-bg/70 backdrop-blur border-b border-token-border">
      <Container className="h-14 flex items-center justify-between">
        <Link href="/explore" className="flex items-center gap-2">
          <Image src="/logo.svg" alt="Saga" width={24} height={24} />
          <span className="font-semibold">Saga</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/map" className="hover:opacity-80">
            Map
          </Link>
          <Link href="/explore" className="hover:opacity-80">
            Explore
          </Link>
          <Link href="/events" className="hover:opacity-80">
            My events
          </Link>
          <Link href="/saved" className="hover:opacity-80">
            Saved
          </Link>
          <Link href="/profile" className="hover:opacity-80">
            Profile
          </Link>
        </nav>
        <Link href="/sign-in" className="text-sm underline md:hidden">
          Sign in
        </Link>
      </Container>
    </header>
  );
}