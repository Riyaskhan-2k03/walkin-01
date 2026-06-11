import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "WalkInAI — Find walk-in drives that match your skills",
  description:
    "Upload your resume once. WalkInAI matches you to nearby walk-in job drives instantly.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <nav className="bg-white border-b border-gray-100 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-6 flex items-center h-14 gap-1">
            <Link
              href="/"
              className="font-semibold text-gray-900 mr-6 flex items-center gap-1.5"
            >
              <span className="text-emerald-600">Walk</span>InAI
            </Link>
            <NavLink href="/upload">Upload resume</NavLink>
            <NavLink href="/jobs">Jobs</NavLink>
            <NavLink href="/dashboard">Dashboard</NavLink>
          </div>
        </nav>
        <main className="max-w-4xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="px-3 py-1.5 rounded-lg text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
    >
      {children}
    </Link>
  );
}
