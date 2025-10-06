import './globals.css';
import { Inter } from 'next/font/google';
import AppToaster from '@/components/ui/Toaster';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const inter = Inter({ subsets: ['latin'] });
export const metadata = { title: 'Saga Events', description: 'Maps × Events' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className={inter.className + ' min-h-screen'}>
        <Navbar />
        {children}
        <Footer />
        <AppToaster />
      </body>
    </html>
  );
}
