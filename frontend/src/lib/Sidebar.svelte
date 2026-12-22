<script lang="ts">
    import {
        getCurrentTool,
        getRectangleSelectionSize,
        setCurrentDrawColor,
        setCurrentTool,
        CIRCLE_PROPERTIES,
    } from "./state.svelte";

    let currentTool = $derived(getCurrentTool());

    // let drawColors = $state({
    //     1: { colorClass: "has-text-link", selected: true },
    //     2: { colorClass: "has-text-danger", selected: false },
    // });

    let drawColors = $state<
        Record<
            number,
            {
                colorClass: string;
                selected: boolean;
                drawColor: string;
            }
        >
    >({
        1: { colorClass: "has-text-link", selected: true, drawColor: "blue" },
        2: { colorClass: "has-text-danger", selected: false, drawColor: "red" },
        3: {
            colorClass: "has-text-grey",
            selected: false,
            drawColor: "rebeccapurple",
        },
        4: {
            colorClass: "has-text-warning",
            selected: false,
            drawColor: "gold",
        },
    });

    function changeDrawColor(index: number) {
        for (let [key, value] of Object.entries(drawColors)) {
            value.selected = false;
        }
        drawColors[Number(index)].selected = true;
        setCurrentDrawColor(drawColors[Number(index)].drawColor);
    }

    function clearColorButtonHighlights() {}
</script>

<h1 class="title is-5 mt-3 ml-3 has-text-weight-bolder">Sidebar</h1>
<hr />
<!-- <p>{currentTool.charAt(0).toUpperCase() + currentTool.slice(1)} selected</p> -->
<br />

<button
    onclick={() => {
        setCurrentTool("hand");
    }}
    class="button is-fullwidth {currentTool === 'hand' ? 'is-info' : ''}"
    >Hand</button
>
<button
    onclick={() => {
        setCurrentTool("draw");
    }}
    class="button is-fullwidth {currentTool === 'draw' ? 'is-info' : ''}"
    >Draw</button
>
{#if currentTool === "draw"}
    <div class="buttons">
        {#each Object.entries(drawColors) as [index, value]}
            <button
                onclick={() => {
                    changeDrawColor(Number(index));
                }}
                class="button {value.selected ? 'is-info' : ''}"
            >
                <span class="icon {value.colorClass}">
                    <i class="fa-solid fa-square"></i>
                </span>
            </button>
        {/each}
    </div>
{/if}
<button
    onclick={() => {
        setCurrentTool("rectangle");
    }}
    class="button is-fullwidth {currentTool === 'rectangle' ? 'is-info' : ''}"
    >Rectangle</button
>
{#if currentTool === "rectangle"}
    <div class="buttons">
        {#each Object.entries(drawColors) as [index, value]}
            <button
                onclick={() => {
                    changeDrawColor(Number(index));
                }}
                class="button {value.selected ? 'is-info' : ''}"
            >
                <span class="icon {value.colorClass}">
                    <i class="fa-solid fa-square"></i>
                </span>
            </button>
        {/each}
    </div>
{/if}

<button
    onclick={() => {
        setCurrentTool("circle");
    }}
    class="button is-fullwidth {currentTool === 'circle' ? 'is-info' : ''}"
    >Circle</button
>

{#if currentTool === "circle"}
    <div class="buttons">
        {#each Object.entries(drawColors) as [index, value]}
            <button
                onclick={() => {
                    changeDrawColor(Number(index));
                }}
                class="button {value.selected ? 'is-info' : ''}"
            >
                <span class="icon {value.colorClass}">
                    <i class="fa-solid fa-square"></i>
                </span>
            </button>
        {/each}
    </div>
{/if}

{#if getCurrentTool() === "circle"}
    <label class="label">Diameter</label>
    <input
        bind:value={CIRCLE_PROPERTIES.diameter}
        class="input"
        type="number"
    />
    <hr />
{/if}

<button
    onclick={() => {
        setCurrentTool("measure");
    }}
    class="button is-fullwidth {currentTool === 'measure' ? 'is-info' : ''}"
    >Measure</button
>

<button
    onclick={() => {
        setCurrentTool("eraser");
    }}
    class="button is-fullwidth {currentTool === 'eraser' ? 'is-info' : ''}"
    >Eraser</button
>

<style>
    .title {
        margin-bottom: 0px;
    }
    hr {
        margin-top: 0.5rem;
    }
    button {
        margin-bottom: 0.25rem;
    }
</style>
