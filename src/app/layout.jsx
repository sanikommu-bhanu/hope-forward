import './globals.css';
import { Toaster } from 'react-hot-toast';
import ThemeController from '@/components/ThemeController';

export const metadata = {
  title: 'HopeForward - Education for Every Child',
  description: 'Donate to verified NGOs helping underprivileged children get quality education across India.',
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#0d4a2e" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-gray-50 max-w-[430px] mx-auto min-h-screen relative">
        <ThemeController />
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0d4a2e',
              color: '#fff',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: '600',
              fontSize: '14px',
              borderRadius: '99px',
              padding: '12px 20px',
            },
            success: { iconTheme: { primary: '#f59e0b', secondary: '#fff' } },
            error: { style: { background: '#dc2626' } },
          }}
        />
      </body>
    </html>
  );
}
