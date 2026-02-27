"use client"

import { useState } from "react"
import { api } from "@/lib/api"

export function VerificationUpload({ id, onDone }: { id: number; onDone?: () => void }) {
    const [file, setFile] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleUpload = async () => {
        if (!file) return
        setError("")
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append("after_image", file) // ✅ Fixed: was "after", backend expects "after_image"
            await api.verifyComplaint(id, formData)
            onDone?.()
        } catch (e: any) {
            setError(e.message || "Verification failed")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-2">
            {error && <p className="text-red-400 text-xs">{error}</p>}
            <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="text-sm text-slate-400"
            />
            <button
                onClick={handleUpload}
                disabled={loading || !file}
                className="text-xs bg-green-600 hover:bg-green-700 px-2 py-1 rounded disabled:opacity-50"
            >
                {loading ? "Uploading..." : "Verify Repair"}
            </button>
        </div>
    )
}