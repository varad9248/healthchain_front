// app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster as SonnerToaster } from "@/components/ui/sonner"; 

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'HealthChain',
  description: 'Secure EHR Management on the Blockchain',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        {children}
        <SonnerToaster position="top-right" richColors /> {/* For API success/error (toast) */}
      </body>
    </html>
  );
}