import { cn } from "@/lib/utils";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={cn('min-h-screen bg-background font-sans antialiased')}>
        <div className="flex flex-col min-h-screen">
          <header className="border-b">
            <div className="container flex h-16 items-center">
              <div className="font-bold">Moonglade Learning Platform</div>
            </div>
          </header>
          <div className="flex-grow relative">
            {children}
          </div>
          <footer className="border-t py-6">
            <div className="container text-center text-sm">
              © {new Date().getFullYear()} Moonglade Learning Platform
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
} 