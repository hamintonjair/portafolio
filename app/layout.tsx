import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Haminton Mena | Developer Jojama — Portafolio & Software Profesional",
  description:
    "Ingeniero de Sistemas y Desarrollador Full-Stack (+10 años). Sistemas web, POS, gestión contractual, inclusión social, clínicas y software listo para producción.",
  icons: {
    icon: "/jojama.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&family=Fira+Sans:wght@700&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('jojama-portfolio-theme');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[#F8F8FA] font-sans text-[#09090B] antialiased transition-colors duration-200 selection:bg-[#F05A37] selection:text-white dark:bg-[#000000] dark:text-[#FFFFFF]">
        {children}
      </body>
    </html>
  );
}
