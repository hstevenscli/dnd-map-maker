<script lang="ts">
    import { onMount } from "svelte";
    import {
        getCurrentDrawColor,
        getCurrentTool,
        setCurrentTool,
    } from "./state.svelte";

    let canvas: HTMLCanvasElement;
    let TILE_SIZE = 32;
    let MOUSE_DOWN = false;
    let cameraX = 0;
    let cameraY = 0;
    let MOUSE_START_X = 0;
    let MOUSE_START_Y = 0;
    function drawRectangle(): void {
        let ctx = canvas.getContext("2d");
        if (ctx == null) {
            return;
        }
        let x = 10;
        let y = 10;
        let width = 50;
        let height = 100;
        ctx.fillStyle = "green";
        ctx.fillRect(x, y, width, height);
    }

    //TODO: Make a render function to handle all rendering instead of this function
    function drawBackground(): void {
        let ctx = canvas.getContext("2d");
        if (ctx == null) {
            return;
        }
        let x = 0;
        let y = 0;
        let width = canvas.width;
        let height = canvas.height;
        ctx.fillStyle = "grey";
        ctx.fillRect(x, y, width, height);
        drawGrid();
    }

    function drawGrid(): void {
        let ctx = canvas.getContext("2d");
        if (ctx == null) {
            return;
        }
        // let loopsI = Math.floor(canvas.width / TILE_SIZE + 1);
        let startX = Math.floor(-cameraX / TILE_SIZE);
        let endX = Math.ceil((canvas.width - cameraX) / TILE_SIZE);
        let loopsJ = Math.floor(canvas.height / TILE_SIZE + 1);
        // console.log("LoopsI:", loopsI);
        for (let i = startX; i <= endX; i++) {
            let screenX = i * TILE_SIZE + cameraX;
            ctx.beginPath();
            ctx.moveTo(screenX, 0);
            ctx.lineTo(screenX, canvas.height);
            ctx.stroke();
            if (i == 0) {
                ctx.fillStyle = "blue";
                ctx.fillRect(
                    screenX,
                    0 * TILE_SIZE + cameraY,
                    TILE_SIZE - 1,
                    TILE_SIZE - 1,
                );
            }
        }

        let startY = Math.floor(-cameraY / TILE_SIZE);
        let endY = Math.ceil((canvas.height - cameraY) / TILE_SIZE);
        for (let j = startY; j <= endY; j++) {
            let screenY = j * TILE_SIZE + cameraY;
            ctx.beginPath();
            ctx.moveTo(0, screenY);
            ctx.lineTo(canvas.width, screenY);
            ctx.stroke();
        }

        for (let [key, value] of coloredTiles) {
            // console.log(coloredTiles);
            drawSquareAtGridLocation(value.x, value.y, value.color);
        }
    }

    onMount(() => {
        resizeCanvas();
        drawBackground();
        attachListeners();
    });

    function resizeCanvas() {
        // 1. Set internal resolution to match visual size
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        // 2. Redraw content here, as resizing clears the canvas
        const ctx = canvas.getContext("2d");
        // ... drawing code ...
        drawBackground();
    }

    function keyDownHandler(e: KeyboardEvent): void {
        if (e.key === "ArrowUp") {
            TILE_SIZE /= 2;
            drawBackground();
        }
        if (e.key === "ArrowDown") {
            TILE_SIZE *= 2;
            drawBackground();
        }
        if (e.key === "h") {
            setCurrentTool("hand");
        }
        if (e.key === "d") {
            setCurrentTool("draw");
        }
    }

    function wheelHandler(e: WheelEvent): void {
        const mouseX = e.offsetX;
        const mouseY = e.offsetY;
        const worldX = (mouseX - cameraX) / TILE_SIZE;
        const worldY = (mouseY - cameraY) / TILE_SIZE;
        // if (e.deltaY > 0) {
        //     TILE_SIZE /= 1.025;
        //     if (TILE_SIZE < 1) {
        //         TILE_SIZE = 1;
        //     }
        //     drawBackground();
        // }
        // if (e.deltaY < 0) {
        //     TILE_SIZE *= 1.025;
        //     drawBackground();
        // }
        TILE_SIZE *= e.deltaY > 0 ? 0.975 : 1.025;
        console.log("TILE SIZE", TILE_SIZE);

        cameraX = mouseX - worldX * TILE_SIZE;
        cameraY = mouseY - worldY * TILE_SIZE;
        drawBackground();
    }

    function mouseDownHandler(e: MouseEvent): void {
        MOUSE_DOWN = true;
        MOUSE_START_X = e.clientX;
        MOUSE_START_Y = e.clientY;
        if (getCurrentTool() === "hand") {
        } else if (getCurrentTool() === "draw") {
            console.log("x:", e.offsetX);
            console.log("y:", e.offsetY);
            let mouseX = e.offsetX;
            let mouseY = e.offsetY;
            const worldX = (mouseX - cameraX) / TILE_SIZE;
            const worldY = (mouseY - cameraY) / TILE_SIZE;
            console.log("World X:", worldX);
            console.log("World Y:", worldY);
            let gridX = Math.floor(worldX);
            let gridY = Math.floor(worldY);
            console.log(`Coords: ${gridX},${gridY}`);
            console.log("square begin coords:", worldX, worldY);
            let tile = {
                x: worldX,
                y: worldY,
                color: getCurrentDrawColor(),
            };
            saveTileToMap(tile);
            drawSquareAtGridLocation(worldX, worldY, tile.color);
        } else if (getCurrentTool() === "rectangle") {
        }
    }

    function mouseMoveHandler(e: MouseEvent): void {
        if (!MOUSE_DOWN) {
            return;
        }
        if (getCurrentTool() === "hand") {
            cameraX += e.clientX - MOUSE_START_X;
            cameraY += e.clientY - MOUSE_START_Y;
            MOUSE_START_X = e.clientX;
            MOUSE_START_Y = e.clientY;
            drawBackground();
        } else if (getCurrentTool() === "draw") {
            console.log("x:", e.offsetX);
            console.log("y:", e.offsetY);
            let mouseX = e.offsetX;
            let mouseY = e.offsetY;
            const worldX = (mouseX - cameraX) / TILE_SIZE;
            const worldY = (mouseY - cameraY) / TILE_SIZE;
            console.log("World X:", worldX);
            console.log("World Y:", worldY);
            let gridX = Math.floor(worldX);
            let gridY = Math.floor(worldY);
            console.log(`Coords: ${gridX},${gridY}`);

            console.log("square begin coords:", worldX, worldY);
            let tile = {
                x: worldX,
                y: worldY,
                color: getCurrentDrawColor(),
            };
            saveTileToMap(tile);
            drawSquareAtGridLocation(worldX, worldY, tile.color);
        } else if (getCurrentTool() === "rectangle") {
            let mouseX = e.offsetX;
            let mouseY = e.offsetY;
            const worldX = (mouseX - cameraX) / TILE_SIZE;
            const worldY = (mouseY - cameraY) / TILE_SIZE;
            console.log("start:", MOUSE_START_X, MOUSE_START_Y);
            console.log("end:", worldX, worldY);
        }
    }

    function saveTileToMap(t: Tile) {
        let key = `${Math.floor(t.x)},${Math.floor(t.y)}`;
        coloredTiles.set(key, t);
    }

    function mouseUpHandler(e: MouseEvent): void {
        MOUSE_DOWN = false;
    }

    // type User = {
    //   id: number;
    //   email: string;
    // };
    //
    // const users: User[] = [
    //   { id: 1, email: "alice@example.com" }
    // ];

    type Tile = {
        x: number;
        y: number;
        color: string;
    };
    let coloredTiles = new Map();

    function drawSquareAtGridLocation(
        x: number,
        y: number,
        tileColor: string,
    ): void {
        let ctx = canvas.getContext("2d");
        if (ctx == null) {
            return;
        }
        ctx.fillStyle = tileColor;
        let rectangleX = Math.floor(x) * TILE_SIZE + cameraX + 1;
        let rectangleY = Math.floor(y) * TILE_SIZE + cameraY + 1;
        // console.log("rectanlgeX", rectangleX);
        // console.log("rectanlgeY", rectangleY);
        ctx.fillRect(rectangleX, rectangleY, TILE_SIZE - 2, TILE_SIZE - 2);
    }

    function attachListeners() {
        let canvasElt = document.getElementById("canvas");
        // Listen for window/container changes
        window.addEventListener("resize", resizeCanvas);
        window.addEventListener("keydown", keyDownHandler);
        if (canvasElt == null) {
            return;
        }
        canvasElt.addEventListener("wheel", wheelHandler);
        canvasElt.addEventListener("mousedown", mouseDownHandler);
        canvasElt.addEventListener("mouseup", mouseUpHandler);
        canvasElt.addEventListener("mousemove", mouseMoveHandler);
    }
</script>

<canvas id="canvas" bind:this={canvas}></canvas>

<style>
    canvas {
        display: block;
        width: 100%;
        height: 100%;
    }
</style>
