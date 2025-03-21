import { AuthProvider } from '@/components/providers/auth-provider';
import { WhatsAppButton } from '@/components/whatsapp-button';
import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Moonglade - Transform Your Future with Online Learning',
  description: 'Access world-class education from leading instructors. Learn at your own pace and achieve your goals.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster />
          <WhatsAppButton phoneNumber="919000428361" />
        </AuthProvider>
      </body>
    </html>
  );
}