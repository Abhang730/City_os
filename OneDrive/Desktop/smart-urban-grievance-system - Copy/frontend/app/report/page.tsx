"use client"

import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import Link from "next/link"

export default function ReportPage() {
    const router = useRouter()
    const { role, isLoading } = useAuth()

    const [description, setDescription] = useState("")
    const [category, setCategory] = useState("Road")
    const [latitude, setLatitude] = useState("")
    const [longitude, setLongitude] = useState("")
    const [image, setImage] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState(false)

    // ✅ Fixed: added role guard — redirects if not logged in or not a citizen
    useEffect(() => {
        if (!isLoading && role !== "citizen") {
            router.push("/login")
        }
    }, [role, isLoading, router])

    const getLocation = () => {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLatitude(pos.coords.latitude.toString())
                setLongitude(pos.coords.longitude.toString())
            },
            () => setError("Could not get location. Please enter manually.")
        )
    }

    const handleSubmit = async () => {
        setError("")
        if (!description || !latitude || !longitude) {
            setError("Please describe the issue and provide location details.")
            return
        }
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append("description", description)
            formData.append("category", category)
            formData.append("latitude", latitude)
            formData.append("longitude", longitude)
            if (image) formData.append("image", image)

            await api.reportComplaint(formData)
            setSuccess(true)
            setTimeout(() => router.push("/dashboard"), 1800)
        } catch (e: any) {
            setError(e.message || "Failed to submit complaint")
        } finally {
            setLoading(false)
        }
    }

    if (isLoading) return <p className="text-slate-400 text-center mt-20">Loading...</p>
    if (role !== "citizen") return <p className="text-slate-400 text-center mt-20">Redirecting...</p>

    return (
        <div className="max-w-xl mx-auto mt-12 space-y-7 glass-panel p-8 rounded-2xl relative overflow-hidden">
            <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl z-0"></div>

            <div className="flex items-center justify-between relative z-10">
                <div>
                    <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-teal-400">
                        File Complaint
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Describe the issue in your locality and attach a photo for faster routing.
                    </p>
                </div>
                <Link href="/dashboard" className="text-sm px-3 py-1 rounded bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 transition">
                    ← Back
                </Link>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded backdrop-blur-sm relative z-10">
                    {error}
                </div>
            )}
            {success && (
                <div className="bg-teal-500/10 border border-teal-500/30 text-teal-400 text-sm px-4 py-3 rounded backdrop-blur-sm relative z-10">
                    ✅ Transmission secured. Rerouting...
                </div>
            )}

            <div className="space-y-5 relative z-10">
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-300">
                        Complaint details
                    </label>
                    <textarea
                        placeholder="Example: Potholes on the main road near Ward 12 causing traffic and accidents..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                        className="w-full p-3 input-glass rounded-lg resize-none text-sm"
                    />
                    <p className="text-[11px] text-slate-500">
                        Be as specific as possible – mention landmarks, severity, and how long the issue has existed.
                    </p>
                </div>

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-3 input-glass rounded-lg appearance-none bg-slate-900/50"
                >
                    <option value="Road">Road</option>
                    <option value="Water">Water</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Sanitation">Sanitation</option>
                    <option value="General">General</option>
                </select>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-300">
                        Location
                    </label>
                    <div className="flex gap-3">
                        <input
                            placeholder="Latitude"
                            value={latitude}
                            onChange={(e) => setLatitude(e.target.value)}
                            className="w-full p-3 input-glass rounded-lg text-sm"
                        />
                        <input
                            placeholder="Longitude"
                            value={longitude}
                            onChange={(e) => setLongitude(e.target.value)}
                            className="w-full p-3 input-glass rounded-lg text-sm"
                        />
                    </div>
                    <button
                        onClick={getLocation}
                        className="text-xs text-indigo-400 hover:text-indigo-300 transition flex items-center gap-1 mt-1"
                    >
                        📍 <span className="underline decoration-indigo-500/30 underline-offset-4">Use my current location</span>
                    </button>
                    <p className="text-[11px] text-slate-500">
                        Complaints must be within Amravati Municipal Corporation limits for automatic routing.
                    </p>
                </div>

                <div className="p-4 border border-indigo-500/50 bg-indigo-900/10 rounded-lg border-dashed transition hover:bg-indigo-900/20">
                    <label className="block text-sm text-indigo-300 mb-2 font-mono uppercase tracking-widest">Upload visual evidence (optional)</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setImage(e.target.files?.[0] ?? null)}
                        className="text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-500/20 file:text-indigo-400 hover:file:bg-indigo-400 hover:file:text-slate-900 transition-all cursor-pointer"
                    />
                </div>

                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full btn-glow py-3 rounded-lg disabled:opacity-50 mt-2 text-lg uppercase tracking-wider text-sm"
                >
                    {loading ? "Transmitting..." : "Initialize Report"}
                </button>
            </div>
        </div>
    )
}