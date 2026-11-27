<script lang="ts">
    import { mdiGithub } from '@mdi/js'
    import { Icon } from 'fuma/ui'
</script>

<div class="max-w-lg mx-auto mt-16 px-4 flex flex-col gap-4">
    <h1 class="text-2xl">42 login is broken 😩</h1>
    <p>
        42 makes apps renew their API secret every few months, and this one
        has probably expired again. It's a pain.
    </p>
    <p>Log in with GitHub instead, it just works.</p>
    <a href="/auth/github" class="btn btn-primary self-start">
        <Icon path={mdiGithub} class="fill-primary-content" />
        Login with GitHub
    </a>
</div>
