<script lang="ts">
    import debounce from 'debounce'
    import { move, type Move, type Sequence, type Stack } from '$lib/move'
    import { StackVisual } from '$lib/visual'
    import SequenceView from './SequenceView.svelte'
    import Parameters from './Parameters.svelte'
    import Control from './Control.svelte'
    import { createStaticResolver, type Resolver } from '$lib/algo'
    import Regression from './Regression.svelte'
    import Evaluations from './Evaluations.svelte'
    import PasteSequence from './PasteSequence.svelte'
    import { createValues } from './createValues'

    export let resolver: Resolver | undefined

    let pastedText = ''
    let resolverBeforePaste: Resolver | undefined

    function handlePaste(moves: Sequence) {
        if (!resolver?.isStatic) resolverBeforePaste = resolver
        resolver = createStaticResolver(moves)
    }

    function handleClosePaste() {
        pastedText = ''
        if (resolver?.isStatic) resolver = resolverBeforePaste
    }

    let initalValues = createValues(42)
    let values = [...initalValues]
    let sequence: Sequence = []
    let currentMove: number
    let stack: Stack = { values: [...values], cursor: 0 }
    let algoIsRunning = false
    let algoTime = 0
    let mode: 'manual' | 'regression' | 'eval' = 'manual'

    const handleChangeValues = debounce((newValues: number[]) => {
        values = newValues
        stack = { values: [...values], cursor: 0 }
        runResolver()
    }, 400)

    function onSequenceChange(newSequence: Sequence) {
        sequence = newSequence
        currentMove = 0
        stack = { values: [...values], cursor: 0 }
    }

    function onMoves(moves: Move[]) {
        for (const m of moves) move(stack, m)
        stack = stack
    }

    function onReset() {
        stack = { values: [...values], cursor: 0 }
    }

    $: isStatic = !!resolver?.isStatic
    $: if (isStatic) mode = 'manual'

    $: if (resolver) runResolver()
    async function runResolver() {
        if (!resolver) return
        algoIsRunning = true
        const { sequence, time } = await resolver(values)
        algoTime = time
        algoIsRunning = false
        currentMove = 0
        stack = { values: [...values], cursor: 0 }
        onSequenceChange(sequence)
    }
</script>

<div class="flex gap-4 p-4">
    <aside class="flex flex-col gap-4 w-96 shrink-0">
        <slot />
        <Parameters
            bind:mode
            {isStatic}
            values={initalValues}
            onchange={handleChangeValues}
        />
        {#if mode === 'manual'}
            <Control {sequence} {onMoves} {onReset} bind:currentMove />
        {/if}
    </aside>
    <main class="flex flex-col gap-4 grow min-w-0">
        {#if !resolver}
            <div class="relative grow flex flex-col">
                <PasteSequence
                    bind:text={pastedText}
                    onPaste={handlePaste}
                    class="grow"
                    textareaClass="border border-dashed border-gray-200 rounded-lg bg-transparent resize-none p-4"
                />
                {#if !pastedText}
                    <div
                        class="absolute inset-0 grid place-content-center text-center pointer-events-none"
                    >
                        <span>
                            Select or upload an algorithm,<br />
                            or paste your push_swap output here
                        </span>
                    </div>
                {/if}
            </div>
        {:else if mode === 'manual'}
            <SequenceView
                {sequence}
                stack={{ values: [...values], cursor: 0 }}
                {algoIsRunning}
                {algoTime}
                {isStatic}
                bind:pastedText
                onPaste={handlePaste}
                onClosePaste={handleClosePaste}
                onRefreshAlgo={() => runResolver()}
                bind:currentMove
            />
            <StackVisual {stack} />
        {:else if mode === 'regression'}
            <Regression {resolver} />
        {:else if mode === 'eval'}
            <Evaluations {resolver} />
        {/if}
    </main>
</div>
