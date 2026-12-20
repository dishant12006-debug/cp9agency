import type {Metadata} from 'next';
import {DM_Sans, Orbitron, Syncopate} from 'next/font/google';
import './globals.css'; // Global styles

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '700'],
});

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-orbitron',
  weight: ['600', '700', '800', '900'],
});

const syncopate = Syncopate({
  subsets: ['latin'],
  variable: '--font-syncopate',
  weight: ['400', '700'],
});

export const metadata: Metadata = {
  title: 'CP9',
  description:
    'CP9 — Next-Gen Ecom Agency helping growing brands dominate with high-converting web design and closed-loop email systems.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${dmSans.variable} ${orbitron.variable} ${syncopate.variable}`}>
      <body suppressHydrationWarning className="font-sans antialiased text-white bg-[#08080a] min-h-screen selection:bg-amber-500 selection:text-black">
        {children}
      </body>
    </html>
  );
}

