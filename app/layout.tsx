import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Goat Farm Manager - Sitamarhi, Bihar',
  description: 'Commercial goat farming management system',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <div className="flex min-h-screen">
          <aside className="w-64 hidden md:block border-r bg-white">
            <div className="p-4 font-bold text-lg">?? Goat Farm</div>
            <nav className="p-2 space-y-1 text-sm">
              {[
                ['Dashboard','/'],
                ['Registry','/goats'],
                ['Breeding','/breeding'],
                ['Health','/health'],
                ['Weights','/weights'],
                ['Movement','/movement'],
                ['Nutrition','/nutrition'],
                ['Finance','/finance'],
                ['Production & Sales','/production'],
                ['Staff & Tasks','/staff'],
                ['Reports','/reports'],
                ['Alerts','/alerts'],
                ['Settings','/settings'],
              ].map(([label, href]) => (
                <a key={href} href={href as string} className="block px-3 py-2 rounded hover:bg-slate-100">
                  {label}
                </a>
              ))}
            </nav>
          </aside>
          <main className="flex-1">
            <header className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b">
              <div className="flex items-center justify-between px-4 h-14">
                <div className="font-semibold">Goat Farm Manager</div>
                <div className="text-xs text-slate-500">Sitamarhi, Bihar</div>
              </div>
            </header>
            <div className="p-4">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
