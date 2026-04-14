import { Inter } from "next/font/google";
import { AuthProvider } from "@/context/auth-context.jsx";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "AgriAdvisor - Smart Agriculture Management",
  description:
    "Agriculture advisory platform for smart crop management and API key generation",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
        
      </body>
    </html>
  );
}
