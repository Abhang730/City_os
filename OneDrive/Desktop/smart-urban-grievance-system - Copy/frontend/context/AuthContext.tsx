"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { api } from "@/lib/api"

type Role = "citizen" | "officer" | null

interface AuthContextType {
    role: Role
    token: string | null
    isLoading: boolean
    login: (email: string, password: string) => Promise<void>
    logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [role, setRole] = useState<Role>(null)
    const [token, setToken] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true) // ✅ prevents hydration flash

    useEffect(() => {
        const storedRole = localStorage.getItem("role") as Role
        const storedToken = localStorage.getItem("token")
        if (storedRole) setRole(storedRole)
        if (storedToken) setToken(storedToken)
        setIsLoading(false) // ✅ done reading localStorage
    }, [])

    const login = async (email: string, password: string) => {
        // ✅ Fixed: actually calls API and stores token + role
        const data = await api.login(email, password)
        localStorage.setItem("token", data.access_token)
        localStorage.setItem("role", data.role)
        setToken(data.access_token)
        setRole(data.role as Role)
    }

    const logout = () => {
        localStorage.removeItem("token") // ✅ Fixed: was not removing token
        localStorage.removeItem("role")
        setToken(null)
        setRole(null)
    }

    return (
        <AuthContext.Provider value={{ role, token, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error("AuthProvider missing")
    return ctx
}