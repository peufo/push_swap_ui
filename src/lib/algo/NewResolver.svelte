<script lang="ts">
    import { onMount } from 'svelte'
    import { Buffer } from 'buffer'
    import { toast } from 'svelte-sonner'
    import { Icon } from 'fuma'
    import { mdiHelp, mdiFileDocumentMultipleOutline } from '@mdi/js'

    import type { Move } from '$lib/move'
    import { type Resolver, compileWasm } from '$lib'

    let {
        onResolverChange,
        onFileChange = () => {},
        isSelected = true,
        class: klass,
        onclick,
    }: {
        onResolverChange: (r: Resolver) => unknown
        onFileChange?: (f: File | null) => unknown
        isSelected?: boolean
        class?: string
        onclick?: () => unknown
    } = $props()

    onMount(() => {
        window.Buffer = window.Buffer || Buffer
    })

    // Chrome : on garde le handle pour relire le fichier à chaque exécution.
    // Firefox/Safari n'ont pas showOpenFilePicker : repli sur un <input type="file">.
    let fileHandle: FileSystemFileHandle | null = null
    let file = $state<File | null>(null)
    let input = $state<HTMLInputElement>()

    async function selectProgram() {
        if (!('showOpenFilePicker' in window)) {
            input?.click()
            return
        }
        try {
            ;[fileHandle] = await window.showOpenFilePicker({
                types: [
                    {
                        description: 'Web Assembly',
                        accept: { 'application/wasm': '.wasm' },
                    },
                ],
                multiple: false,
            })
        } catch (e) {
            console.error(e)
            toast.warning('Selection canceled')
            return
        }
        setFile(await fileHandle.getFile())
    }

    function onInputChange() {
        const selected = input?.files?.[0]
        if (input) input.value = ''
        if (!selected) return
        fileHandle = null
        setFile(selected)
    }

    function setFile(f: File) {
        file = f
        onFileChange(f)
        onResolverChange((values) => compileProgram().then((p) => p(values)))
    }

    async function compileProgram(): Promise<Resolver> {
        const current = fileHandle ? await fileHandle.getFile() : file
        if (!current)
            return () =>
                new Promise((resolve) =>
                    resolve({
                        time: 0,
                        sequence: [] as Move[],
                        error: new Error('No file selected'),
                    })
                )
        const buffer = await current.arrayBuffer()
        return compileWasm(buffer)
    }
</script>

<input
    bind:this={input}
    type="file"
    accept=".wasm,application/wasm"
    class="hidden"
    onchange={onInputChange}
/>

<div class="flex gap-2 items-center {klass}">
    {#if file}
        {@const name = file.name}
        <button
            class="btn grow outline-primary"
            class:outline={isSelected}
            {onclick}
        >
            <span>
                {name.length > 24 ? '…' : ''}{name.slice(-24)}
            </span>
        </button>
    {/if}

    {#if !file}
        <button class="btn grow btn-primary" onclick={selectProgram}>
            Upload a wasm file
        </button>
        <a href="/help" class="btn btn-circle">
            <Icon path={mdiHelp} title="How to make a .wasm file" />
        </a>
    {:else}
        <button class="btn btn-square" onclick={selectProgram}>
            <Icon path={mdiFileDocumentMultipleOutline} title="Change file" />
        </button>
    {/if}
</div>
