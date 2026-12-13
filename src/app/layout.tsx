import type { Metadata } from 'next';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import './globals.css';

export const metadata: Metadata = {
  title: 'Aura Studio · Exhibición interactiva de productos',
  description:
    'Experiencia interactiva a pantalla completa con elevación por video, retorno suave en reversa y fichas técnicas de alta resolución.',
  openGraph: {
    title: 'Aura Studio · Exhibición interactiva de productos',
    description:
      'Explora los dispositivos sobre la mesa de estudio con animaciones sincronizadas y retorno fluido en reversa.',
    type: 'website',
    images: ['/assets/scene-background.jpg'],
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23181818'/%3E%3Ccircle cx='32' cy='32' r='14' fill='none' stroke='%23ffffff' stroke-width='3'/%3E%3Ccircle cx='32' cy='32' r='4.5' fill='%23ffffff'/%3E%3C/svg%3E",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="bg-[#E8E7E3] font-sans text-[#181818] antialiased">
        <a
          href="#escena-principal"
          className="button-sm sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#181818] focus:px-4 focus:py-2 focus:text-white"
        >
          Ir al contenido principal
        </a>
        {children}
      </body>
    </html>
  );
}
