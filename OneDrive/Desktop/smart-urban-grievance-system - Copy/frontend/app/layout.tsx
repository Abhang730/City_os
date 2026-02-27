import type { Metadata } from "next"
import "./globals.css"
import { AuthProvider } from "@/context/AuthContext"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

// ✅ Fixed: root layout should NOT be "use client"
export const metadata: Metadata = {
    title: "Smart Urban Grievance System",
    description: "AI Powered Civic Intelligence Platform",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body className="text-white flex flex-col min-h-screen">
                <AuthProvider>
                    <Navbar />
                    <main className="flex-1 container mx-auto px-4 py-6">
                        {children}
                    </main>
                    <Footer />
                </AuthProvider>
            </body>
        </html>
    )
}