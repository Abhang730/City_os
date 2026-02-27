const BASE_URL = "/api"

function getToken(): string | null {
    if (typeof window === "undefined") return null
    return localStorage.getItem("token")
}

function authHeaders(): HeadersInit {
    const token = getToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
}

// ✅ Fixed: handles multiple error formats from backend
async function handleResponse(res: Response) {
    const body = await res.json().catch(() => null)

    if (!res.ok) {
        const message =
            body?.detail ||
            body?.message ||
            body?.error ||
            (Array.isArray(body?.detail) ? body.detail[0]?.msg : null) ||
            "Request failed"
        throw new Error(message)
    }

    // Backend uses { success, message, data } envelope for most endpoints.
    if (body && typeof body === "object" && "success" in body && body.success === false) {
        const message = body.message || "Request failed"
        throw new Error(message)
    }

    return body
}

export const api = {

    // ── AUTH ──────────────────────────────────────────
    async register(name: string, email: string, password: string, role: string) {
        const res = await fetch(`${BASE_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password, role }),
        })
        return handleResponse(res)
    },

    async login(email: string, password: string) {
        const res = await fetch(`${BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        })
        return handleResponse(res)
    },

    // ── COMPLAINTS ────────────────────────────────────
    async getComplaints() {
        const res = await fetch(`${BASE_URL}/complaints/my`, {
            headers: authHeaders(),
        })
        return handleResponse(res)
    },

    async reportComplaint(formData: FormData) {
        const res = await fetch(`${BASE_URL}/complaints/report`, {
            method: "POST",
            headers: authHeaders(),
            body: formData,
        })
        return handleResponse(res)
    },

    async upvote(id: number) {
        const res = await fetch(`${BASE_URL}/upvote/${id}`, {
            method: "POST",
            headers: authHeaders(),
        })
        return handleResponse(res)
    },

    // ── OFFICER ───────────────────────────────────────
    async getAllComplaints() {
        const res = await fetch(`${BASE_URL}/complaints/`, {
            headers: authHeaders(),
        })
        return handleResponse(res)
    },

    async updateStatus(id: number, status: string) {
        const res = await fetch(`${BASE_URL}/status/set/${id}/${status}`, {
            method: "POST",
            headers: authHeaders(),
        })
        return handleResponse(res)
    },

    async verifyComplaint(id: number, formData: FormData) {
        const res = await fetch(`${BASE_URL}/verify/${id}`, {
            method: "POST",
            headers: authHeaders(),
            body: formData,
        })
        return handleResponse(res)
    },

    // ── REWARDS ───────────────────────────────────────
    async getRewards() {
        const res = await fetch(`${BASE_URL}/rewards/`, {
            headers: authHeaders(),
        })
        return handleResponse(res)
    },

    // ── LEDGER ────────────────────────────────────────
    async getLedgerVerification() {
        const res = await fetch(`${BASE_URL}/ledger/verify`, {
            headers: authHeaders(),
        })
        return handleResponse(res)
    },

    // ── MAPS & ANALYTICS ──────────────────────────────
    async getMarkers(): Promise<string> {
        const res = await fetch(`${BASE_URL}/map/markers`, {
            headers: authHeaders(),
        })
        if (!res.ok) return ""
        return res.text()
    },

    async getAnalytics() {
        const res = await fetch(`${BASE_URL}/map/analytics`, {
            headers: authHeaders(),
        })
        return handleResponse(res)
    },
}