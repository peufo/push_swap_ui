<script lang="ts">
    import { slide } from 'svelte/transition'
    import { toast } from 'svelte-sonner'
    import { Icon } from 'fuma'
    import { mdiContentCopy } from '@mdi/js'

    let {
        values,
        onchange,
        mode = $bindable(),
        isStatic = false,
    }: {
        values: number[]
        onchange: (values: number[]) => void
        mode: 'manual' | 'regression' | 'eval'
        isStatic?: boolean
    } = $props()

    const staticTitle = 'Not available with a pasted output'

    async function copyCommand() {
        try {
            await navigator.clipboard.writeText(
                `./push_swap ${values.join(' ')}`
            )
            toast.success('Command copied')
        } catch {
            toast.error('Unable to copy the command')
        }
    }

    let valuesAsString = $state(values.join(' '))
    let count = $state(values.length)
    const isUniqueValues = $derived(
        values.find((n, i, self) => self.indexOf(n) !== i) === undefined
    )

    function shuffle() {
        if (count < 1) {
            valuesAsString = ''
            return
        }
        const numbers = Array(count)
            .fill(1)
            .map(() => Math.random())
        const sorted = numbers.toSorted()
        valuesAsString = numbers.map((n, i) => sorted.indexOf(n)).join(' ')
    }

    $effect(() => {
        values = valuesAsString
            .split(' ')
            .filter(Boolean)
            .map((n) => +n)
            .filter((n) => !isNaN(n))
        onchange(values)
    })
    $effect(() => {
        count = values.length
    })
</script>

<fieldset class="border rounded p-4 flex flex-col gap-2">
    <legend class="px-1">Parameters</legend>

    <div class="grid grid-cols-3 gap-2">
        <button
            class="btn"
            class:outline={mode === 'manual'}
            onclick={() => (mode = 'manual')}
        >
            Manuel
        </button>
        <button
            class="btn"
            class:outline={mode === 'eval'}
            disabled={isStatic}
            title={isStatic ? staticTitle : undefined}
            onclick={() => (mode = 'eval')}
        >
            Evaluation
        </button>
        <button
            class="btn"
            class:outline={mode === 'regression'}
            disabled={isStatic}
            title={isStatic ? staticTitle : undefined}
            onclick={() => (mode = 'regression')}
        >
            Regression
        </button>
    </div>
    {#if mode === 'manual'}
        <label class="block">
            <span class="label-text">Values</span>
            <textarea
                contenteditable="true"
                class="textarea textarea-bordered w-full"
                bind:value={valuesAsString}
            ></textarea>
            {#if !isUniqueValues}
                <div class="label-text-alt text-red-500" transition:slide>
                    Duplicate value
                </div>
            {/if}
        </label>

        <div class="flex gap-2 items-end">
            <label class="block w-full">
                <span class="label-text block">Count</span>
                <input
                    type="number"
                    class="input input-bordered w-full"
                    bind:value={count}
                    min="2"
                />
            </label>
            <button
                class="btn"
                class:btn-primary={values.length != count}
                onclick={shuffle}
            >
                shuffle
            </button>
            {#if isStatic}
                <button
                    class="btn btn-square"
                    title="Copy ./push_swap command with these values"
                    onclick={copyCommand}
                >
                    <Icon path={mdiContentCopy} />
                </button>
            {/if}
        </div>
    {/if}
</fieldset>
