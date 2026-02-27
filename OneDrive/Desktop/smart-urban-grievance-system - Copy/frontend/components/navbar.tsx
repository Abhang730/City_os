"use client"

import { useAuth } from "@/context/AuthContext"
import Link from "next/link"

export function Navbar() {
    const { role, logout, isLoading } = useAuth()

    return (
        <nav className="glass-panel sticky top-0 z-50 px-6 py-4 flex justify-between items-center mb-6">
            <Link href="/" className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.8)]">
                🏙️ Smart City Command
            </Link>

            {/* ✅ Fixed: don't render nav links during hydration */}
            {!isLoading && (
                <div className="flex gap-4 text-sm items-center">
                    {role === "citizen" && (
                        <>
                            <Link href="/dashboard" className="hover:text-indigo-400">Dashboard</Link>
                            <Link href="/report" className="hover:text-indigo-400">Report</Link>
                        </>
                    )}
                    {role === "officer" && (
                        <Link href="/officer" className="hover:text-indigo-400">Command Center</Link>
                    )}
                    {role ? (
                        <button
                            onClick={logout}
                            className="bg-red-500/20 text-red-400 hover:bg-red-500/40 border border-red-500/30 px-4 py-1.5 rounded transition-all"
                        >
                            Logout
                        </button>
                    ) : (
                        <Link href="/login" className="btn-glow px-4 py-1.5 rounded">
                            Login
                        </Link>
                    )}
                </div>
            )}
        </nav>
    )
}