import type { Metadata } from 'next';
import '../styles/globals.css';
import Header from '../components/navigation/Header';
import Footer from '../components/layout/Footer';
import FirebaseAnalytics from '../components/shared/FirebaseAnalytics';
import { VisualEditorBridge } from '../components/studio/VisualEditorBridge';
import { LanguageTranslator } from '../components/shared/LanguageTranslator';

export const metadata: Metadata = {
  title: 'HUTARK — General-Purpose Embodied Artificial Intelligence & Humanoid Robotics',
  description: 'HUTARK develops high-performance bipedal humanoids, wheeled-bipedal manipulators, quadruped robots, and foundation physical AI models.',
  keywords: ['HUTARK', 'Humanoid Robot', 'Embodied AI', 'Bipedal Robot', 'Quadruped Robot', 'Robotics', 'A3 Ultra', 'X2', 'G2'],
  icons: {
    icon: '/images/hutark-mark.png',
    shortcut: '/images/hutark-mark.png',
    apple: '/images/hutark-mark.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white text-[#333333] selection:bg-[#0062c5] selection:text-white">
        <FirebaseAnalytics />
        <VisualEditorBridge />
        <LanguageTranslator />
        <Header />
        <main className="flex-1 w-full bg-white">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}

