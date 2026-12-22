<script lang="ts">
    import { getCurrentTool, getRectangleSelectionSize } from "./state.svelte";

    let navBurger: HTMLElement;
    let navMenu: HTMLElement;
    let currentTool = $derived(getCurrentTool());

    function toggleBurger(): void {
        navBurger.classList.toggle("is-active");
        navMenu.classList.toggle("is-active");
    }
</script>

<nav class="navbar is-dark" role="navigation" aria-label="main navigation">
    <div class="navbar-brand">
        <a
            bind:this={navBurger}
            onclick={toggleBurger}
            role="button"
            class="navbar-burger"
            aria-label="menu"
            aria-expanded="false"
            data-target="navbarBasicExample"
        >
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
        </a>
    </div>

    <div onclick={toggleBurger} bind:this={navMenu} class="navbar-menu">
        <div class="navbar-start">
            <div class="navbar-item">
                <b
                    >{currentTool.charAt(0).toUpperCase() +
                        currentTool.slice(1)}: {getRectangleSelectionSize()}</b
                >
            </div>
        </div>

        <div class="navbar-end">
            <div class="navbar-item">
                <div class="buttons">
                    <a class="button is-primary">
                        <strong>Sign up</strong>
                    </a>
                    <a class="button is-light"> Log in </a>
                </div>
            </div>
        </div>
    </div>
</nav>

<style>
</style>
