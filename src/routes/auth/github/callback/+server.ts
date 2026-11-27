import { OAuth2Tokens } from 'arctic'
import {
    apiGithub,
    createSession,
    githubAuth,
    githubAvatar,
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
    const storedState = cookies.get('github_oauth_state') ?? null

    if (code === null || storedState === null || state !== storedState)
        return new Response(null, { status: 400 })

    let tokens: OAuth2Tokens
    try {
        tokens = await githubAuth.validateAuthorizationCode(code)
    } catch (e) {
        return new Response(null, { status: 400 })
    }

    const [userGithub, email] = await Promise.all([
        apiGithub.me(tokens),
        apiGithub.primaryEmail(tokens),
    ])
    if (!email)
        return new Response('No verified email on GitHub account', {
            status: 400,
        })

    const profile = {
        githubId: userGithub.id,
        url: userGithub.html_url,
        login: userGithub.login,
        displayname: userGithub.name ?? userGithub.login,
        imageMicro: githubAvatar(userGithub.avatar_url, 50),
        imageSmall: githubAvatar(userGithub.avatar_url, 100),
        imageMedium: githubAvatar(userGithub.avatar_url, 300),
        imageLarge: githubAvatar(userGithub.avatar_url, 800),
    }

    let user = await prisma.user.findUnique({
        where: { githubId: userGithub.id },
    })
    if (!user) {
        // Compte existant (via 42) avec le même email : on le rattache à GitHub
        // sans écraser son profil
        const existing = await prisma.user.findUnique({ where: { email } })
        user = existing
            ? await prisma.user.update({
                  where: { id: existing.id },
                  data: { githubId: userGithub.id },
              })
            : await prisma.user.create({ data: { ...profile, email } })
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
