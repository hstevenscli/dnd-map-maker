<script>
  import Canvas from "./lib/Canvas.svelte";
  // import heroImg from './assets/hero.png'
  // import Counter from './lib/Counter.svelte'
  import Navbar from "./lib/Navbar.svelte";
  import Sidebar from "./lib/Sidebar.svelte";
</script>

<div class="app">
  <Navbar />
  <div class="workspace">
    <aside class="sidebar">
      <Sidebar />
    </aside>

    <main class="canvas-container">
      <Canvas />
    </main>
  </div>
</div>

<style>
  .app {
    height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .workspace {
    flex: 1;
    display: flex;
    min-height: 0;
  }

  .sidebar {
    width: 200px;
    flex-shrink: 0;
    padding: 8px;
  }

  .canvas-container {
    flex: 1;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
  }
</style>
