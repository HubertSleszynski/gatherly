import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Gatherly — Your next great story starts here", template: "%s | Gatherly" },
  description: "Discover what moves you. Find unforgettable events, reserve your place and bring people together. An independent full-stack portfolio project.",
  robots: { index: true, follow: true },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Header/><main>{children}</main><Footer/></body></html>;
}
