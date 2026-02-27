"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"

export function MapSection() {
    const [html, setHtml] = useState<string>("")

    useEffect(() => {
        api.getMarkers().then(setHtml)
    }, [])

    return (
        <div className="glass-panel p-2 rounded-2xl overflow-hidden shadow-2xl shadow-indigo-500/10 border-indigo-500/30">
            <iframe
                srcDoc={html}
                className="w-full h-[400px] rounded-xl bg-slate-900/50"
            />
        </div>
    )
}