"use client"

import { useEffect, useState } from "react"

export function AISplashScreen({ onDone }: { onDone: () => void }) {
    const [visible, setVisible] = useState(true)

    useEffect(() => {
        const timer = setTimeout(() => {
            setVisible(false)
            onDone()
        }, 2500)
        return () => clearTimeout(timer)
    }, [])

    if (!visible) return null

    return (
        <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center z-50">
            <div className="text-5xl mb-4 animate-bounce">🏙️</div>
            <h1 className="text-2xl font-bold text-indigo-400">Smart Urban Grievance</h1>
            <p className="text-slate-400 text-sm mt-2">AI Powered Civic Intelligence</p>
            <div className="mt-6 w-24 h-1 bg-indigo-600 rounded animate-pulse" />
        </div>
    )
}