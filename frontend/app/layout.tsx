// app/layout.tsx
import type { Metadata } from 'next';
import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Gayu Cars — Premium Indian Car Rentals',
  description: 'Rent premium Indian cars by the hour. Book Tata Nexon, Mahindra XUV700, Maruti Suzuki and more at Gayu Cars.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: '#FFF5F7', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontFamily: 'Inter, sans-serif', fontWeight: 500 },
            success: { iconTheme: { primary: '#E91E63', secondary: '#fff' } }
          }}
        />
        <Navbar />
        <main style={{ flex: 1 }}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}