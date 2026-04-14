import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import PublicLayout from "@/components/PublicLayout";

const poppins = Poppins({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-poppins",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "ARDAT - Karang Taruna Daracana & Tugujaya",
    template: "%s | ARDAT"
  },
  description: "Organisasi Karang Taruna ARDAT untuk komunitas pemuda dua kedusunan Daracana dan Tugujaya. Membangun karakter masa depan melalui kegiatan positif dan kolaborasi.",
  keywords: ["karang taruna", "ardat", "daracana", "tugujaya", "pemuda", "komunitas", "organisasi"],
  authors: [{ name: "ARDAT Team" }],
  openGraph: {
    title: "ARDAT - Karang Taruna Daracana & Tugujaya",
    description: "Organisasi Karang Taruna ARDAT untuk komunitas pemuda dua kedusunan Daracana dan Tugujaya.",
    type: "website",
    locale: "id_ID",
  },
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${poppins.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icon.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('dark');`,
          }}
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col transition-colors duration-300">
        <ThemeProvider>
          <PublicLayout>{children}</PublicLayout>
        </ThemeProvider>
      </body>
    </html>
  );
}
