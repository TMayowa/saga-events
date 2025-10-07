import './globals.css';
import { Inter } from 'next/font/google';
import AppToaster from '@/components/ui/toaster';
import Navbar from '@/components/layout/Navbar';
import MobileTabBar from '@/components/layout/MobileTabBar';
import Footer from '@/components/layout/Footer';
import SessionProvider from '@/components/providers/SessionProvider';

const inter = Inter({ subsets: ['latin'] });
export const metadata = { title: 'Saga Events', description: 'Maps × Events' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className={inter.className + ' min-h-screen bg-[#0a0e1f] text-white'}>
        <SessionProvider>
          <Navbar />
          <main className="relative">
            {children}
          </main>
          <Footer />
          <MobileTabBar />
          <AppToaster />
        </SessionProvider>
      </body>
    </html>
  );
}
