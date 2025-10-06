import './globals.css';
import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'] });
export const metadata = { title: 'Saga Events', description: 'Maps × Events' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className + ' bg-black text-zinc-100 min-h-screen pb-16'}>
        <header className="border-b border-zinc-800 p-3 sticky top-0 bg-black/60 backdrop-blur z-10">
          <div className="mx-auto max-w-6xl flex items-center justify-between">
            <a href="/explore" className="font-semibold">Saga</a>
            <nav className="hidden md:flex gap-4 text-sm">
              <a className="underline" href="/organizer">Organizer</a>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
