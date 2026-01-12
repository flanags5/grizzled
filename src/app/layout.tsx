import type { Metadata } from "next";
import { Inter, Space_Grotesk, Playfair_Display } from "next/font/google";
import "./globals.css";
import "../styles/visual-effects.css";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
const playfairDisplay = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Grizzled Platform",
  description: "Create your own minimalistic blog.",
  openGraph: {
    title: "Grizzled Platform",
    description: "Create your own minimalistic blog.",
    url: "https://blog-8b4c5.web.app",
    siteName: "Grizzled Platform",
    images: [
      {
        url: "https://blog-8b4c5.web.app/api/og?title=Grizzled+Platform&blogName=Grizzled+Platform&template=minimal&primaryColor=%232563EB",
        width: 1200,
        height: 630,
        alt: "Grizzled Platform",
        type: "image/png",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Grizzled Platform",
    description: "Create your own minimalistic blog.",
    images: ["https://blog-8b4c5.web.app/api/og?title=Grizzled+Platform&blogName=Grizzled+Platform&template=minimal&primaryColor=%232563EB"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning style={{ colorScheme: 'light dark' }}>
      <head>
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content="#FAFAF9" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0F0F0F" media="(prefers-color-scheme: dark)" />
        <meta httpEquiv="Accept-CH" content="Sec-CH-Prefers-Color-Scheme" />
        <meta httpEquiv="Delegate-CH" content="Sec-CH-Prefers-Color-Scheme" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  function updateTheme() {
                    var isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    if (isDark) {
                      document.documentElement.classList.add('dark');
                      document.documentElement.classList.remove('light');
                    } else {
                      document.documentElement.classList.add('light');
                      document.documentElement.classList.remove('dark');
                    }
                  }
                  
                  updateTheme();
                  
                  // Listen for system changes (modern)
                  var mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
                  if (mediaQuery.addEventListener) {
                    mediaQuery.addEventListener('change', updateTheme);
                  } else if (mediaQuery.addListener) {
                    mediaQuery.addListener(updateTheme);
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${playfairDisplay.variable} antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
