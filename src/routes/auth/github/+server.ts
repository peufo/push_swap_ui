import { githubAuth } from '$lib/server/auth'
import { generateState } from 'arctic'

export const GET = async ({ cookies }) => {
    const state = generateState()
    const scopes = ['user:email']
    const url = githubAuth.createAuthorizationURL(state, scopes)

    cookies.set('github_oauth_state', state, {
        path: '/',
        httpOnly: true,
        maxAge: 60 * 10,
        sameSite: 'lax',
    })

    return new Response(null, {
        status: 302,
        headers: {
            Location: url.toString(),
        },
    })
}
