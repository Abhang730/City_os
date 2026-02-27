export interface Complaint {
    id: number
    description: string
    category: string
    latitude: number
    longitude: number
    status: string
    priority: string
    upvotes: number
    supporters: number
    is_fake: number
    before_image: string | null
    created_at: string | null
    updated_at: string | null
    user_id: number
}

export interface User {
    id: number
    name: string
    email: string
    role: string
    reward_points: number
    reward_rank: string
}

export interface RewardData {
    user_id: string
    name: string
    civic_score: number
    rank: string
}

export interface TokenResponse {
    access_token: string
    token_type: string
    role: string
}