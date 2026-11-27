import { redirect } from '@sveltejs/kit'
import {
    api42,
    createSession,
    fortyTwoAuth,
    generateSessionToken,
    prisma,
    setSessionTokenCookie,
} from '$lib/server'
import type { RequestEvent } from './$types.js'
import type { User } from '@prisma/client'

export const GET = async (event) => {
    const { url, cookies } = event
    const code = url.searchParams.get('code')
    const state = url.searchParams.get('state')
    const storedState = cookies.get('42_oauth_state') ?? null

    // L'utilisateur a refusé l'autorisation sur l'intra
    if (url.searchParams.get('error') === 'access_denied') redirect(302, '/')
    // Autre erreur renvoyée par 42 (ex : secret de l'app expiré)
    if (url.searchParams.has('error')) redirect(302, '/auth/42/error')

    if (code === null || storedState === null || state !== storedState)
        return new Response(null, { status: 400 })

    let user42: Awaited<ReturnType<typeof api42.me>>
    try {
        const tokens = await fortyTwoAuth.validateAuthorizationCode(code)
        user42 = await api42.me(tokens)
    } catch (e) {
        console.error('42 OAuth failed', e)
        redirect(302, '/auth/42/error')
    }
    let user = await prisma.user.findUnique({ where: { email: user42.email } })
    if (!user) {
        user = await prisma.user.create({
            data: {
                email: user42.email,
                url: `https://profile.intra.42.fr/users/${user42.login}`,
                login: user42.login,
                displayname: user42.displayname,
                campus: user42.campus[0]?.name,
                imageMicro: user42.image.versions.micro,
                imageSmall: user42.image.versions.small,
                imageMedium: user42.image.versions.medium,
                imageLarge: user42.image.versions.large,
            },
        })
    }
    return login(event, user)
}

async function login(event: RequestEvent, user: User) {
    const sessionToken = generateSessionToken()
    const session = await createSession(sessionToken, user.id)
    setSessionTokenCookie(event, sessionToken, session.expiresAt)
    return new Response(null, {
        status: 302,
        headers: {
            Location: '/me',
        },
    })
}
