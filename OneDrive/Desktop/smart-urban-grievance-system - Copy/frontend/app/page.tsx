"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"

export default function Home() {
    const { role, isLoading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        if (isLoading) return
        if (role === "citizen") router.push("/dashboard")
        else if (role === "officer") router.push("/officer")
        else router.push("/login")
    }, [role, isLoading, router])

    return (
        <div className="flex items-center justify-center min-h-screen">
            <p className="text-slate-400">Redirecting...</p>
        </div>
    )
}