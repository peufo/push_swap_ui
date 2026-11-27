<script lang="ts">
    import { tick } from 'svelte'
    import {
        mdiArrowDown,
        mdiClose,
        mdiContentPaste,
        mdiRefresh,
    } from '@mdi/js'
    import { Icon } from 'fuma/ui'
    import { type Move, type Sequence, type Stack } from '$lib/move'
    import { getOptimizationPotential } from '$lib/algo/optimize'
    import SequenceTest from './SequenceTest.svelte'
    import PasteSequence from './PasteSequence.svelte'

    let {
        sequence,
        currentMove = $bindable(),
        stack,
        algoIsRunning,
        algoTime,
        isStatic = false,
        pastedText = $bindable(''),
        onPaste,
        onClosePaste,
        onRefreshAlgo,
    }: {
        sequence: Move[]
        currentMove: number
        stack: Stack
        algoIsRunning: boolean
        algoTime: number
        isStatic?: boolean
        pastedText?: string
        onPaste(sequence: Sequence): void
        onClosePaste(): void
        onRefreshAlgo(): void
    } = $props()

    let showPaste = $state(false)
    const isPasteOpen = $derived(isStatic || showPaste)
    let pasteTextarea = $state<HTMLTextAreaElement>()

    async function openPaste() {
        showPaste = true
        await tick()
        pasteTextarea?.focus()
    }

    function closePaste() {
        showPaste = false
        onClosePaste()
    }

    let cursorElement = $state<HTMLDivElement>()
    const optimizationPotiential = $derived(getOptimizationPotential(sequence))

    $effect(() => {
        if (!cursorElement) return
        if (currentMove === undefined) return
        const elIndex = Math.min(currentMove + 1, sequence.length)
        const el = document.querySelector(
            `.move:nth-child(${elIndex})`
        ) as HTMLDivElement
        if (!el) return
        cursorElement.style.display = 'inline-block'
        const left = el.offsetLeft - (el.parentElement?.offsetLeft || 0) + 8
        el.parentElement?.parentElement?.scroll({ left: left - 100 })
        cursorElement.style.translate = `${left}px`
    })
</script>

<fieldset
    class="border rounded p-4 flex flex-col gap-2 overflow-hidden min-w-0"
>
    <legend class="px-1">Sequence</legend>

    <div>
        <div class="flex items-center gap-2 pb-2">
            <span class="font-mono text-sm">
                {#if algoIsRunning}
                    Execution...
                {:else}
                    <b>{currentMove} / {sequence.length}</b>
                    {#if isStatic}
                        moves pasted
                    {:else}
                        moves founds in
                        <b>{Math.round(algoTime)}</b> ms
                    {/if}
                    <SequenceTest {sequence} {stack} />
                {/if}
            </span>
            {#if optimizationPotiential}
                <span
                    class="badge badge-warning"
                    title="Easy optimizations possibles"
                >
                    <Icon path={mdiArrowDown} size={16} />
                    {optimizationPotiential}
                </span>
            {/if}

            <div class="flex gap-2 ml-auto">
                {#if isPasteOpen}
                    <button
                        class="btn btn-square btn-sm"
                        title="Close pasted output"
                        onclick={closePaste}
                    >
                        <Icon path={mdiClose} />
                    </button>
                {:else}
                    <button
                        class="btn btn-square btn-sm"
                        title="Paste push_swap output"
                        onclick={openPaste}
                    >
                        <Icon path={mdiContentPaste} />
                    </button>
                {/if}
                {#if !isStatic}
                    <button
                        disabled={algoIsRunning}
                        class="btn btn-square btn-sm"
                        title="run algo"
                        onclick={onRefreshAlgo}
                    >
                        <Icon path={mdiRefresh} />
                    </button>
                {/if}
            </div>
        </div>

        {#if isPasteOpen}
            <PasteSequence
                bind:text={pastedText}
                bind:textarea={pasteTextarea}
                {onPaste}
                class="pb-2"
                textareaClass="textarea-bordered h-24"
                placeholder={'Paste your push_swap output here\npb\nra\n...'}
            />
        {/if}

        {#if algoIsRunning}
            <div class="skeleton rounded-lg h-20"></div>
        {:else if sequence.length < 10000}
            <div class="overflow-auto relative">
                <div>
                    <div class="inline-block" bind:this={cursorElement}>
                        {currentMove === sequence.length ? '🏁' : '👇'}
                    </div>
                </div>

                <div class="flex gap-1 pt-2 pb-1.5">
                    {#each sequence as move, i}
                        <div class="border px-2 rounded move">
                            {move.toUpperCase()}
                        </div>
                    {/each}
                </div>
            </div>
        {/if}
    </div>
</fieldset>
