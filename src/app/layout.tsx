import type { Metadata } from "next";
import { DM_Serif_Display, Sora } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "react-hot-toast";

const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata: Metadata = {
  title: "StyleQuest",
  description: "Your AI-powered wardrobe stylist",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${dmSerifDisplay.variable} ${sora.variable}`}>
      <body className="font-sans antialiased">
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                fontFamily: "var(--font-sora)",
                fontSize: "13px",
                fontWeight: "400",
                color: "#0D0D0B",
                background: "#FFFFFF",
                border: "0.5px solid #E5E3DC",
                borderRadius: "8px",
                padding: "12px 16px",
              },
              success: {
                iconTheme: { primary: "#14B8A6", secondary: "#FFFFFF" },
              },
              error: {
                iconTheme: { primary: "#C4314B", secondary: "#FFFFFF" },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}

// Sprint check: sprint-1 item 4

// Sprint check: sprint-2 item 4

// Sprint check: sprint-3 item 4

// Sprint check: sprint-4 item 4

// Sprint check: sprint-5 item 4

// Sprint check: sprint-6 item 4

// Sprint check: sprint-7 item 4

// Sprint check: sprint-8 item 4

// Sprint check: sprint-9 item 4
