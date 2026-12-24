import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import "./globals.css";

const bangla = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bangla",
});

export const metadata: Metadata = {
  title: "SellerOps — ফেসবুক সেলারদের অর্ডার ব্যবস্থাপনা",
  description:
    "ভুয়া অর্ডার ও রিটার্ন কমান, এক ক্লিকে কুরিয়ার বুকিং, COD হিসাব এক জায়গায় — পুরো বাংলা, মোবাইল-প্রথম।",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body className={`${bangla.variable} antialiased`}>{children}</body>
    </html>
  );
}
