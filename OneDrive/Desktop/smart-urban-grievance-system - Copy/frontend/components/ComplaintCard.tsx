"use client"

import { Complaint } from "@/lib/types"
import { api } from "@/lib/api"
import { useState } from "react"

interface Props {
    complaint: Complaint
    onRefresh?: () => void
    isOfficer?: boolean
}

export function ComplaintCard({ complaint, onRefresh, isOfficer = false }: Props) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleUpvote = async () => {
        setError("")
        setLoading(true)
        try {
            // ✅ Fixed: added try/catch, setLoading(false) now always runs via finally
            await api.upvote(complaint.id)
            onRefresh?.()
        } catch (e: any) {
            setError(e.message || "Upvote failed")
        } finally {
            setLoading(false)
        }
    }

    // ✅ Fixed: handles both uppercase and lowercase priority values
    const priorityColor: Record<string, string> = {
        CRITICAL: "text-red-400",
        HIGH: "text-orange-400",
        MEDIUM: "text-yellow-400",
        LOW: "text-blue-400",
        critical: "text-red-400",
        high: "text-orange-400",
        medium: "text-yellow-400",
        low: "text-blue-400",
    }

    const priorityClass = priorityColor[complaint.priority] ?? "text-slate-400" // ✅ fallback

    return (
        <div className="glass-panel p-5 space-y-4 relative overflow-hidden transition hover:shadow-indigo-500/10 hover:shadow-xl group">
            {/* Soft decorative glow */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all duration-500"></div>

            <div className="flex justify-between">
                <h3 className="font-semibold">{complaint.description}</h3>
                <span className={`text-xs font-bold uppercase ${priorityClass}`}>
                    {complaint.priority}
                </span>
            </div>

            <div className="flex justify-between text-xs text-slate-400">
                <span className="uppercase">{complaint.status}</span>
                <span>👍 {complaint.upvotes}</span>
            </div>

            <div className="text-xs text-slate-500 border-t border-slate-700 pt-2">
                <div>Filed: {complaint.created_at ? new Date(complaint.created_at).toLocaleString() : "-"}</div>
                <div>Updated: {complaint.updated_at ? new Date(complaint.updated_at).toLocaleString() : "-"}</div>
            </div>

            {/* ✅ Fixed: error feedback shown to user */}
            {error && <p className="text-red-400 text-xs">{error}</p>}

            {!isOfficer && (
                <button
                    onClick={handleUpvote}
                    disabled={loading}
                    className="mt-3 text-xs btn-glow px-4 py-1.5 rounded disabled:opacity-50"
                >
                    {loading ? "Syncing..." : "👍 Endorse"}
                </button>
            )}
        </div>
    )
}