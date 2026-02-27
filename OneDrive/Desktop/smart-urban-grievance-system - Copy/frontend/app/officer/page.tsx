"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import { Complaint } from "@/lib/types"
import { ComplaintCard } from "@/components/ComplaintCard"
import { VerificationUpload } from "@/components/VerificationUpload"
import { MapSection } from "@/components/MapSection"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from "recharts"

const SLICE_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6']

const renderColoredLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, name, percent, index }: any) => {
    const RADIAN = Math.PI / 180
    const radius = outerRadius + 22
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)
    const color = SLICE_COLORS[index % SLICE_COLORS.length]
    return (
        <text x={x} y={y} fill={color} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11} fontWeight={700}>
            {`${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
        </text>
    )
}

const STATUS_FLOW = ["VERIFYING", "ASSIGNED", "IN_PROGRESS", "COMPLETED"]

export default function OfficerDashboard() {
    const { role, logout, isLoading } = useAuth()
    const router = useRouter()

    const [complaints, setComplaints] = useState<Complaint[]>([])
    const [ledger, setLedger] = useState<any>(null)
    const [analytics, setAnalytics] = useState<any>(null)
    const [error, setError] = useState("")

    const fetchData = async () => {
        try {
            const res = await api.getAllComplaints()
            // Backend returns { success, count, data: [...] } envelope
            setComplaints(Array.isArray(res) ? res : (res?.data ?? []))
        } catch (e: any) {
            setError("Complaints: " + e.message)
        }
        try {
            const ledgerRes = await api.getLedgerVerification()
            setLedger(ledgerRes?.data ?? ledgerRes)
        } catch (e: any) {
            setLedger({ valid: false, total: 0, error: e.message })
        }
        try {
            const statsRes = await api.getAnalytics()
            setAnalytics(statsRes?.data ?? statsRes)
        } catch (e: any) {
            // silently ignore analytics errors
        }
    }

    useEffect(() => {
        if (!isLoading && role !== "officer") {
            router.push("/login")
            return
        }
        if (!isLoading && role === "officer") {
            fetchData()
        }
    }, [role, isLoading, router])

    const updateStatus = async (id: number, status: string) => {
        try {
            await api.updateStatus(id, status)
            fetchData()
        } catch (e: any) {
            setError(e.message)
        }
    }

    if (isLoading) return <p className="text-slate-400 text-center mt-20">Loading...</p>

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-indigo-500/20 pb-6">
                <h1 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-orange-400 to-indigo-400 flex items-center gap-3">
                    <span className="animate-pulse h-3 w-3 bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.8)]"></span>
                    Officer Command Center
                </h1>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded backdrop-blur-sm">
                    {error}
                </div>
            )}

            {/* Blockchain Ledger — always shown */}
            <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border border-indigo-500/30">
                <div className="flex flex-col">
                    <span className="text-xs text-slate-400 uppercase tracking-widest mb-1">Blockchain Ledger</span>
                    <div className="flex items-center gap-2">
                        <span className="text-xl font-bold font-mono text-indigo-300">
                            {ledger ? `${ledger.total} Entries` : "Loading..."}
                        </span>
                    </div>
                    {ledger?.note && <span className="text-xs text-slate-500 mt-1">{ledger.note}</span>}
                </div>
                <div className="text-right">
                    <span className="text-xs text-slate-400 uppercase tracking-widest block mb-1">Status</span>
                    {ledger === null ? (
                        <span className="px-3 py-1 bg-slate-700/30 text-slate-400 border border-slate-600/30 rounded-full text-xs font-bold uppercase tracking-wider">Checking...</span>
                    ) : ledger.valid ? (
                        <span className="px-3 py-1 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1 shadow-[0_0_10px_rgba(20,184,166,0.3)]">
                            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span> Valid
                        </span>
                    ) : (
                        <span className="px-3 py-1 bg-red-500/20 text-red-400 border border-red-500/30 rounded-full text-xs font-bold uppercase tracking-wider shadow-[0_0_10px_rgba(239,68,68,0.3)]">Compromised</span>
                    )}
                </div>
            </div>

            <MapSection />

            {analytics && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
                    <div className="glass-panel p-4 rounded-xl border-indigo-500/30">
                        <h3 className="text-sm font-bold text-indigo-300 mb-4 uppercase tracking-widest text-center">Status Distribution</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={analytics.status_data}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={70}
                                        labelLine={false}
                                        label={renderColoredLabel}
                                    >
                                        {analytics.status_data.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={SLICE_COLORS[index % SLICE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', color: '#e2e8f0' }}
                                        labelStyle={{ color: '#e2e8f0' }}
                                        itemStyle={{ color: '#e2e8f0' }}
                                    />
                                    <Legend
                                        formatter={(value, entry: any) => (
                                            <span style={{ color: entry.color, fontWeight: 600, fontSize: 11 }}>{value}</span>
                                        )}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="glass-panel p-4 rounded-xl border-indigo-500/30">
                        <h3 className="text-sm font-bold text-indigo-300 mb-4 uppercase tracking-widest text-center">Category Breakdown</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.category_data}>
                                    <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} allowDecimals={false} />
                                    <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} cursor={{ fill: '#1e293b' }} />
                                    <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {complaints.length === 0 ? (
                <p className="text-slate-400 text-sm">No complaints found.</p>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {complaints.map((c) => (
                        <div key={c.id} className="glass-panel p-1 rounded-2xl flex flex-col group">
                            <div className="flex-1 bg-slate-900/50 rounded-xl p-1">
                                <ComplaintCard complaint={c} onRefresh={fetchData} isOfficer={true} />
                            </div>

                            <div className="p-4 bg-indigo-950/20 mt-1 rounded-xl">
                                <span className="text-xs text-indigo-300/70 font-mono uppercase tracking-widest mb-2 block">Workflow Overrides</span>
                                <div className="flex flex-wrap gap-2">
                                    {STATUS_FLOW.map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => updateStatus(c.id, status)}
                                            className="text-[10px] font-bold tracking-wider uppercase bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/30 border border-indigo-500/20 px-2.5 py-1.5 rounded transition-all"
                                        >
                                            → {status}
                                        </button>
                                    ))}
                                </div>

                                {c.status === "COMPLETED" && (
                                    <div className="mt-4 pt-4 border-t border-slate-700/50">
                                        <VerificationUpload id={c.id} onDone={fetchData} />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}