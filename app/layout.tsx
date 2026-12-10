import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/provider/ThemeProvider";
import { MusicProvider } from "@/provider/MusicProvider";
import BackgroundMusicControl from "@/components/playground/BackgroundMusicControl";
import MusicScene from "@/components/playground/MusicScene";
import Navbar from "@/components/layout/Navbar";
import PageTransition from "@/components/layout/PageTransition";
import ObservabilityClient from "@/components/ui/ObservabilityClient";
import localFont from "next/font/local";

// Bitcount Prop Single - 英文像素字体
const bitcountFont = localFont({
  src: './fonts/Bitcount_Prop_Single/BitcountPropSingle-VariableFont_CRSV,ELSH,ELXP,slnt,wght.ttf',
  variable: '--font-bitcount',
  display: 'swap',
  weight: '100 900', 
});

// JetBrains Mono - 本地等宽字体
const monoFont = localFont({
  src: './fonts/JetBrains_Mono/fonts/variable/JetBrainsMono[wght].ttf',
  variable: '--font-jetbrains-mono',
  display: 'swap',
  weight: '100 900',
});
const handFont = localFont({
  src: [
    { path: './fonts/Sour_Gummy/SourGummy-Regular.ttf', weight: '400', style: 'normal' },
    { path: './fonts/Sour_Gummy/SourGummy-SemiBold.ttf', weight: '600', style: 'normal' },
  ],
  variable: '--font-sour-gummy',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: "Elemen / 个人知识库",
    template: "%s | Elemen",
  },
  description: "记录前端、AI、算法与工程实践中的真实问题，让零散的理解彼此连接。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body
        className={`${bitcountFont.variable} ${monoFont.variable} ${handFont.variable} antialiased`}
      >
        <ThemeProvider>
          <ObservabilityClient />
          <MusicProvider>
            <MusicScene>
              <Navbar />
              <PageTransition>{children}</PageTransition>
              <BackgroundMusicControl />
            </MusicScene>
          </MusicProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
