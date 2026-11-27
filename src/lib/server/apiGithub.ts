import type { OAuth2Tokens } from 'arctic'

const endpoint = 'https://api.github.com'

async function get<T>(tokens: OAuth2Tokens, path: string): Promise<T> {
    const res = await fetch(endpoint + path, {
        headers: {
            Authorization: `Bearer ${tokens.accessToken()}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'push_swap_ui',
        },
    })
    if (!res.ok) throw new Error(`GitHub API ${path}: ${res.status}`)
    return (await res.json()) as T
}

export const apiGithub = {
    me(tokens: OAuth2Tokens) {
        return get<UserGithub>(tokens, '/user')
    },
    /** Email principal vérifié (nécessite le scope `user:email`) */
    async primaryEmail(tokens: OAuth2Tokens) {
        const emails = await get<EmailGithub[]>(tokens, '/user/emails')
        return emails.find((e) => e.primary && e.verified)?.email ?? null
    },
}

/** Ajoute le paramètre de taille `s` à l'URL d'avatar GitHub */
export function githubAvatar(avatarUrl: string, size: number) {
    const url = new URL(avatarUrl)
    url.searchParams.set('s', String(size))
    return url.toString()
}

type UserGithub = {
    id: number
    login: string
    name: string | null
    email: string | null
    avatar_url: string
    html_url: string
}

type EmailGithub = {
    email: string
    primary: boolean
    verified: boolean
    visibility: 'public' | 'private' | null
}
