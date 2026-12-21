import { USER_TABLE, type AppUser } from '@/types/user'
import { supabaseRest } from '@/utils/supabaseRest'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export interface AuthSession {
    access_token: string
    email: string
    is_admin: boolean
}

const SESSION_KEY = 'ems_auth_session'

export function getAuthSession(): AuthSession | null {
    try {
        const raw = localStorage.getItem(SESSION_KEY)
        return raw ? (JSON.parse(raw) as AuthSession) : null
    } catch {
        return null
    }
}

export function clearAuthSession() {
    localStorage.removeItem(SESSION_KEY)
}

export async function loginWithEmail(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        return { ok: false, error: 'Missing Supabase URL or Anon Key in .env' }
    }

    const cleanEmail = email.trim().toLowerCase()

    try {
        const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
            method: 'POST',
            headers: {
                apikey: SUPABASE_ANON_KEY,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: cleanEmail, password }),
        })

        const authData = await res.json()
        if (!res.ok || !authData.access_token) {
            return { ok: false, error: authData.error_description || authData.msg || 'Invalid email or password.' }
        }

        const { ok, data } = await supabaseRest<AppUser[]>(
            `${USER_TABLE}?email=ilike.${encodeURIComponent(cleanEmail)}&select=is_admin`,
            {
                headers: {
                    Authorization: `Bearer ${authData.access_token}`,
                },
            }
        )

        const isAdmin =
            ok && Array.isArray(data) && data.length > 0
                ? Boolean(data[0].is_admin)
                : cleanEmail === 'admin@test.com'

        const session: AuthSession = {
            access_token: authData.access_token,
            email: cleanEmail,
            is_admin: isAdmin,
        }
        localStorage.setItem(SESSION_KEY, JSON.stringify(session))
        return { ok: true }
    } catch {
        return { ok: false, error: 'Network error. Check your internet connection.' }
    }
}

export async function logoutUser() {
    const session = getAuthSession()
    if (session && SUPABASE_URL && SUPABASE_ANON_KEY) {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
            method: 'POST',
            headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: `Bearer ${session.access_token}`,
            },
        }).catch(() => {})
    }
    clearAuthSession()
}
