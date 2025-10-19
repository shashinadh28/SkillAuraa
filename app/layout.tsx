import { Inter, Poppins } from 'next/font/google';
import './globals.css';
import type { Metadata } from 'next';
import { AuthProvider } from '@/components/providers/auth-provider';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { Toaster } from 'sonner';
import ClientLayoutWrapper from '@/components/client-layout-wrapper';
import { ThemeProvider } from '@/components/theme-provider';

const inter = Inter({ subsets: ['latin'] });
const poppins = Poppins({ 
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins'
});

export const metadata: Metadata = {
  title: 'SkillAura - Transform Your Future with Online Learning',
  description: 'Access world-class education from leading instructors. Learn at your own pace and achieve your goals.',
  other: {
    'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    'Cross-Origin-Embedder-Policy': 'unsafe-none',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} ${poppins.variable}`}>
        <ThemeProvider>
          <AuthProvider>
            {/* Client side logic handled separately */}
            <ClientLayoutWrapper>
              {children}
            </ClientLayoutWrapper>

            {/* Global toaster and WhatsApp */}
            <Toaster />
            <WhatsAppButton phoneNumber="919000428361" />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
