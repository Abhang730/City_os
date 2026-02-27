"use client"

import { useState } from "react"
import { api } from "@/lib/api"
import { useRouter } from "next/navigation"
import Link from "next/link" // ✅ Fixed: use Next.js Link

export default function RegisterPage() {
    const router = useRouter()
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [role, setRole] = useState<"citizen" | "officer">("citizen")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleRegister = async () => {
        setError("")
        if (!name || !email || !password) {
            setError("Please fill all fields")
            return
        }
        setLoading(true)
        try {
            await api.register(name, email, password, role)
            router.push("/login")
        } catch (e: any) {
            setError(e.message || "Registration failed")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-md mx-auto mt-20 space-y-6 glass-panel p-8 rounded-xl relative overflow-hidden">
            {/* Soft background glow */}
            <div className="absolute -top-20 -left-20 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl"></div>

            <h1 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
                Register Clearance
            </h1>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded backdrop-blur-sm">
                    {error}
                </div>
            )}

            <div className="space-y-4 relative z-10">
                <input
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-3 input-glass rounded-lg"
                />
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 input-glass rounded-lg"
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-3 input-glass rounded-lg"
                />
                <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full p-3 input-glass rounded-lg appearance-none bg-slate-900/50"
                >
                    <option value="citizen">Citizen Form</option>
                    <option value="officer">Officer Clearance</option>
                </select>

                <button
                    onClick={handleRegister}
                    disabled={loading}
                    className="w-full btn-glow py-3 rounded-lg disabled:opacity-50 mt-4 text-lg"
                >
                    {loading ? "Registering..." : "Submit Registration"}
                </button>
            </div>

            <p className="text-center text-sm text-slate-400">
                Already have an account?{" "}
                {/* ✅ Fixed: use Link instead of <a> */}
                <Link href="/login" className="text-indigo-400 hover:underline">
                    Login
                </Link>
            </p>
        </div>
    )
}