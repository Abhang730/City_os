"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import { Complaint } from "@/lib/types"
import { ComplaintCard } from "@/components/ComplaintCard"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function CitizenDashboard() {
    const { role, logout, isLoading } = useAuth()
    const router = useRouter()

    const [complaints, setComplaints] = useState<Complaint[]>([])
    const [rewards, setRewards] = useState<any>(null)
    const [error, setError] = useState("")

    const fetchData = async () => {
        try {
            const res = await api.getComplaints()
            // Backend returns { success, count, data: [...] } envelope
            const list = Array.isArray(res) ? res : (res?.data ?? [])
            setComplaints(list)
            const rewardData = await api.getRewards()
            // Unwrap reward data envelope too
            setRewards(rewardData?.data ?? rewardData)
        } catch (e: any) {
            setError(e.message)
        }
    }

    useEffect(() => {
        if (!isLoading && role !== "citizen") {
            router.push("/login")
            return
        }
        if (!isLoading && role === "citizen") {
            fetchData()
        }
    }, [role, isLoading, router])

    if (isLoading) return <p className="text-slate-400 text-center mt-20">Loading...</p>

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h1 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                    Citizen Dashboard
                </h1>
                <div className="flex gap-3">
                    <Link href="/report" className="text-sm btn-glow px-4 py-2 rounded shadow-lg shadow-indigo-500/20">
                        + File Report
                    </Link>
                </div>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded backdrop-blur-sm">
                    {error}
                </div>
            )}

            {rewards && (
                <div className="glass-panel p-6 rounded-2xl flex items-center justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-2xl"></div>
                    <div>
                        <h2 className="text-lg font-semibold text-yellow-400 mb-1 flex items-center gap-2">
                            🏆 Civic Rewards
                        </h2>
                        <div className="flex gap-6 mt-3">
                            <div className="flex flex-col">
                                <span className="text-xs text-slate-400 uppercase tracking-widest">Score</span>
                                <span className="text-2xl font-bold font-mono">{rewards.civic_score}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs text-slate-400 uppercase tracking-widest">Rank</span>
                                <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
                                    {rewards.rank}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {complaints.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                    <p className="text-slate-400">No complaints filed yet.</p>
                    <Link href="/report" className="text-indigo-400 hover:underline text-sm">
                        File your first complaint →
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {complaints.map((c) => (
                        <ComplaintCard key={c.id} complaint={c} onRefresh={fetchData} />
                    ))}
                </div>
            )}
        </div>
    )
}