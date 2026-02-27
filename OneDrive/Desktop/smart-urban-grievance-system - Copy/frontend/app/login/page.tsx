"use client"

import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"
import { useState } from "react"
import Link from "next/link" // ✅ Fixed: use Next.js Link

export default function LoginPage() {
    const { login } = useAuth()
    const router = useRouter()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleLogin = async () => {
        setError("")
        if (!email || !password) {
            setError("Please enter email and password")
            return
        }
        setLoading(true)
        try {
            // ✅ Fixed: now actually calls API and stores token + role
            await login(email, password)
            const role = localStorage.getItem("role")
            router.push(role === "citizen" ? "/dashboard" : "/officer")
        } catch (e: any) {
            setError(e.message || "Login failed")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-md mx-auto mt-20 space-y-6 glass-panel p-8 rounded-xl relative overflow-hidden">
            {/* Soft background glow */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl"></div>

            <h1 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                Command Login
            </h1>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded backdrop-blur-sm">
                    {error}
                </div>
            )}

            <div className="space-y-4 relative z-10">
                <input
                    type="email"
                    placeholder="Email or Officer ID"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 input-glass rounded-lg"
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    className="w-full p-3 input-glass rounded-lg"
                />

                <button
                    onClick={handleLogin}
                    disabled={loading}
                    className="w-full btn-glow py-3 rounded-lg disabled:opacity-50 mt-4 text-lg"
                >
                    {loading ? "Authenticating..." : "Access System"}
                </button>
            </div>

            <p className="text-center text-sm text-slate-400">
                No account?{" "}
                {/* ✅ Fixed: use Link instead of <a> */}
                <Link href="/register" className="text-indigo-400 hover:underline">
                    Register here
                </Link>
            </p>
        </div>
    )
}