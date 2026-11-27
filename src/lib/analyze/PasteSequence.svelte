<script lang="ts">
    import { onDestroy } from 'svelte'
    import { slide } from 'svelte/transition'
    import debounce from 'debounce'
    import { parseSequence, type Sequence } from '$lib/move'

    let {
        text = $bindable(''),
        textarea = $bindable(),
        onPaste,
        placeholder = '',
        class: klass = '',
        textareaClass = 'textarea-bordered',
    }: {
        text?: string
        textarea?: HTMLTextAreaElement
        onPaste: (sequence: Sequence) => unknown
        placeholder?: string
        class?: string
        textareaClass?: string
    } = $props()

    let error = $state('')

    const handleInput = debounce(() => {
        if (!text.trim()) {
            error = ''
            return
        }
        const result = parseSequence(text)
        if (typeof result === 'string') {
            error = result
            return
        }
        error = ''
        onPaste(result)
    }, 300)

    onDestroy(() => handleInput.clear())
</script>

<div class="flex flex-col gap-1 {klass}">
    <textarea
        bind:this={textarea}
        bind:value={text}
        oninput={handleInput}
        class="textarea font-mono grow {textareaClass}"
        {placeholder}
        spellcheck="false"
    ></textarea>
    {#if error}
        <div class="label-text-alt text-error" transition:slide>{error}</div>
    {/if}
</div>
