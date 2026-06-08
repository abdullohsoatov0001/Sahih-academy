import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";

export const metadata: Metadata = {
  title: "SAHIH Academy — Ingliz, Rus, Arab tili va Matematika",
  description:
    "SAHIH Academy — Toshkentdagi zamonaviy ta'lim markazi. Ingliz, rus, arab tili va matematika kurslari. Professional o'qituvchilar, kafolatlangan natija.",
  keywords: "ingliz tili kursi toshkent, rus tili, arab tili, matematika, SAHIH Academy",
  openGraph: {
    title: "SAHIH Academy",
    description: "Zamonaviy ta'lim markazi — Toshkent",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        {/* Apply theme before first paint to avoid flash */}
        <script dangerouslySetInnerHTML={{ __html: `try{document.documentElement.dataset.theme=localStorage.getItem('sahih-theme')||'blue'}catch(e){}` }} />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
