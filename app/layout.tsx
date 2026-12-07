import type { Metadata, Viewport } from 'next';
import { Inter, Inter_Tight, JetBrains_Mono } from 'next/font/google';
import 'lenis/dist/lenis.css';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const interTight = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  title: 'Henrique Zanino · Tech Lead · Dados e Tecnologia',
  description:
    'Henrique Zanino, Tech Lead na eba! Benefícios. Encontro nos dados onde um processo trava ou perde dinheiro e construo o sistema, a integração ou a automação que resolve.',
  openGraph: {
    title: 'Henrique Zanino · Tech Lead',
    description: 'Com dados, descubro problemas. Com tecnologia, crio soluções.',
    locale: 'pt_BR',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#E9EFF5',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

/** Marca o documento como "com JS" antes da pintura, para esconder o que a intro vai revelar. */
const bootScript = `document.documentElement.classList.add('js');setTimeout(function(){document.documentElement.classList.add('is-ready')},4000);`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${interTight.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
