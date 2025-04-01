import { Inter } from 'next/font/google';
import './globals.css';
import type { Metadata } from 'next';
import { AuthProvider } from '@/components/providers/auth-provider';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { Toaster } from 'sonner';
import ClientLayoutWrapper from '@/components/client-layout-wrapper';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Moonglade - Transform Your Future with Online Learning',
  description: 'Access world-class education from leading instructors. Learn at your own pace and achieve your goals.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {/* Client side logic handled separately */}
          <ClientLayoutWrapper>
            {children}
          </ClientLayoutWrapper>

          {/* Global toaster and WhatsApp */}
          <Toaster />
          <WhatsAppButton phoneNumber="919000428361" />
        </AuthProvider>
      </body>
    </html>
  );
}
