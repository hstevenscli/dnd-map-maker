<script lang="ts">
    import { onMount } from "svelte";
    import {
        getCurrentDrawColor,
        getCurrentTool,
        getRectangleSelectionSize,
        setCurrentTool,
        setRectangleSelctionSize,
        CIRCLE_PROPERTIES,
    } from "./state.svelte";

    let canvas: HTMLCanvasElement;
    let TILE_SIZE = 32;
    let MOUSE_DOWN = false;
    let cameraX = 0;
    let cameraY = 0;
    // CLIENT X AND Y ARE FOR the hand tool
    let MOUSE_CLIENT_START_X = 0;
    let MOUSE_CLIENT_START_Y = 0;
    let MOUSE_START_X = 0;
    let MOUSE_START_Y = 0;
    let MOUSE_END_X = 0;
    let MOUSE_END_Y = 0;

    let coloredTiles = new Map();
    let circles = new Map();
    //TODO: Add 4 params for if a 'wall' needs to be rendered n,s,w,e that way rooms can be made much quicker with rectangle tool without explicitly needing to say when to put a door
    type Tile = {
        x: number;
        y: number;
        color: string;
        // northWall: bool;
        // southWall: bool;
        // eastWall: bool;
        // westWall: bool;
    };

    function saveTileToMap(t: Tile) {
        let key = `${Math.floor(t.x)},${Math.floor(t.y)}`;
        coloredTiles.set(key, t);
    }

    function drawSavedTiles(): void {
        for (let [key, value] of coloredTiles) {
            // console.log(coloredTiles);
            drawSquareAtGridLocation(value.x, value.y, value.color);
        }
    }

    type Circle = {
        x: number;
        y: number;
        color: string;
        diameter: number;
    };

    function saveCircleToMap(c: Circle) {
        let key = `${Math.floor(c.x)},${Math.floor(c.y)}`;
        circles.set(key, c);
        console.log(circles);
        console.log(coloredTiles);
    }

    function drawSavedCircles(): void {
        for (let [key, value] of circles) {
            placeCircle(value);
        }
    }

    function drawRectangleSample(): void {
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
        console.log("Re drawing everything");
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
        drawSavedTiles();
        drawSavedCircles();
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
        ctx.lineWidth = 2;
        for (let i = startX; i <= endX; i++) {
            let screenX = i * TILE_SIZE + cameraX;
            ctx.beginPath();
            ctx.moveTo(screenX, 0);
            ctx.lineTo(screenX, canvas.height);
            ctx.stroke();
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
        if (e.key === "r") {
            setCurrentTool("rectangle");
        }
        if (e.key === "e") {
            setCurrentTool("eraser");
        }
        if (e.key === "c") {
            setCurrentTool("circle");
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
        MOUSE_CLIENT_START_X = e.clientX;
        MOUSE_CLIENT_START_Y = e.clientY;
        MOUSE_START_X = e.offsetX;
        MOUSE_START_Y = e.offsetY;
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
            let mouseX = e.offsetX;
            let mouseY = e.offsetY;
            const worldX = (mouseX - cameraX) / TILE_SIZE;
            const worldY = (mouseY - cameraY) / TILE_SIZE;
            console.log(
                "start pixels:",
                MOUSE_CLIENT_START_X,
                MOUSE_CLIENT_START_Y,
            );
            console.log("start worldX and worldY:", worldX, worldY);
            // start highlight
            let startX = Math.floor(getWorldX(MOUSE_START_X));
            let startY = Math.floor(getWorldY(MOUSE_START_Y));
            let endX = Math.floor(getWorldX(MOUSE_START_X));
            let endY = Math.floor(getWorldY(MOUSE_START_Y));
            highlightRectangleSelection(startX, startY, endX, endY);
        } else if (getCurrentTool() === "eraser") {
            let startX = Math.floor(getWorldX(MOUSE_START_X));
            let startY = Math.floor(getWorldY(MOUSE_START_Y));
            let endX = Math.floor(getWorldX(MOUSE_START_X));
            let endY = Math.floor(getWorldY(MOUSE_START_Y));
            highlightRectangleSelection(startX, startY, endX, endY);
        } else if (getCurrentTool() === "measure") {
            let startX = Math.floor(getWorldX(MOUSE_START_X));
            let startY = Math.floor(getWorldY(MOUSE_START_Y));
            let endX = Math.floor(getWorldX(MOUSE_START_X));
            let endY = Math.floor(getWorldY(MOUSE_START_Y));
            highlightRectangleSelection(startX, startY, endX, endY);
        } else if (getCurrentTool() === "circle") {
            let x = Math.floor(getWorldX(MOUSE_START_X));
            let y = Math.floor(getWorldY(MOUSE_START_Y));
            highlightPreviewCircle(x, y);
        }
    }

    function placeCircle(c: Circle) {
        let ctx = canvas.getContext("2d");
        if (ctx == null) {
            return;
        }

        let startX = getPixelX(c.x) + TILE_SIZE / 2;
        let startY = getPixelY(c.y) + TILE_SIZE / 2;

        ctx.beginPath();
        ctx.fillStyle = c.color;
        ctx.arc(startX, startY, (TILE_SIZE * c.diameter) / 2, 0, 2 * Math.PI);
        ctx.fill();
        console.log("Placing circle");
    }

    function highlightPreviewCircle(x: number, y: number) {
        drawBackground();
        let ctx = canvas.getContext("2d");
        if (ctx == null) {
            return;
        }

        let startX = getPixelX(x) + TILE_SIZE / 2;
        let startY = getPixelY(y) + TILE_SIZE / 2;

        ctx.beginPath();
        ctx.arc(
            startX,
            startY,
            (TILE_SIZE * CIRCLE_PROPERTIES.diameter) / 2,
            0,
            2 * Math.PI,
        );
        ctx.stroke();
    }

    function getPixelX(worldX: number): number {
        return worldX * TILE_SIZE + cameraX;
    }

    function getPixelY(worldY: number) {
        return worldY * TILE_SIZE + cameraY;
    }

    function drawRectangleSizeTooltip(
        x: number,
        y: number,
        width: number,
    ): void {
        let ctx = canvas.getContext("2d");
        if (ctx == null) {
            return;
        }
        ctx.font = "30px serif";
        ctx.fillStyle = "white";
        ctx.fillText(getRectangleSelectionSize(), x + width / 2 - 20, y - 8);
        // ctx.fillText(getRectangleSelectionSize(), MOUSE_START_X, MOUSE_END_Y);
    }

    function highlightRectangleSelection(
        x1: number,
        y1: number,
        x2: number,
        y2: number,
    ) {
        drawBackground();
        // determine startx is smaller x value
        let startX = Math.min(x1, x2);
        let startY = Math.min(y1, y2);
        let endX = Math.max(x1, x2);
        let endY = Math.max(y1, y2);

        let ctx = canvas.getContext("2d");
        if (ctx == null) {
            return;
        }
        let color = "rgba(255, 255, 255, 0.5)";

        let rectangleX = Math.floor(startX) * TILE_SIZE + cameraX;
        let rectangleY = Math.floor(startY) * TILE_SIZE + cameraY;
        let width = (endX - startX + 1) * TILE_SIZE;
        let height = (endY - startY + 1) * TILE_SIZE;
        ctx.fillStyle = color;
        ctx.fillRect(rectangleX, rectangleY, width, height);
        setRectangleSelctionSize(
            `${Math.round(width / TILE_SIZE)}x${Math.round(height / TILE_SIZE)}`,
        );
        drawRectangleSizeTooltip(rectangleX, rectangleY, width);
    }

    function mouseMoveHandler(e: MouseEvent): void {
        if (!MOUSE_DOWN) {
            return;
        }
        if (getCurrentTool() === "hand") {
            cameraX += e.clientX - MOUSE_CLIENT_START_X;
            cameraY += e.clientY - MOUSE_CLIENT_START_Y;
            MOUSE_CLIENT_START_X = e.clientX;
            MOUSE_CLIENT_START_Y = e.clientY;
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
            let startX = Math.floor(getWorldX(MOUSE_START_X));
            let startY = Math.floor(getWorldY(MOUSE_START_Y));
            let endX = Math.floor(getWorldX(e.offsetX));
            let endY = Math.floor(getWorldY(e.offsetY));
            highlightRectangleSelection(startX, startY, endX, endY);
        } else if (getCurrentTool() === "eraser") {
            let startX = Math.floor(getWorldX(MOUSE_START_X));
            let startY = Math.floor(getWorldY(MOUSE_START_Y));
            let endX = Math.floor(getWorldX(e.offsetX));
            let endY = Math.floor(getWorldY(e.offsetY));
            highlightRectangleSelection(startX, startY, endX, endY);
        } else if (getCurrentTool() === "measure") {
            let startX = Math.floor(getWorldX(MOUSE_START_X));
            let startY = Math.floor(getWorldY(MOUSE_START_Y));
            let endX = Math.floor(getWorldX(e.offsetX));
            let endY = Math.floor(getWorldY(e.offsetY));
            highlightRectangleSelection(startX, startY, endX, endY);
        } else if (getCurrentTool() === "circle") {
            let x = Math.floor(getWorldX(e.offsetX));
            let y = Math.floor(getWorldY(e.offsetY));
            highlightPreviewCircle(x, y);
        }
    }

    function mouseUpHandler(e: MouseEvent): void {
        MOUSE_DOWN = false;
        MOUSE_END_X = e.offsetX;
        MOUSE_END_Y = e.offsetY;

        if (getCurrentTool() === "rectangle") {
            console.log("end pixels", MOUSE_END_X, MOUSE_END_Y);
            const worldX = (MOUSE_END_X - cameraX) / TILE_SIZE;
            const worldY = (MOUSE_END_Y - cameraY) / TILE_SIZE;
            console.log("End worldX and worldY", worldX, worldY);

            console.log(
                "grid start:",
                Math.floor(getWorldX(MOUSE_START_X)),
                Math.floor(getWorldY(MOUSE_START_Y)),
            );
            console.log(
                "grid end:",
                Math.floor(getWorldX(MOUSE_END_X)),
                Math.floor(getWorldY(MOUSE_END_Y)),
            );

            let startX = Math.floor(getWorldX(MOUSE_START_X));
            let startY = Math.floor(getWorldY(MOUSE_START_Y));
            let endX = Math.floor(getWorldX(MOUSE_END_X));
            let endY = Math.floor(getWorldY(MOUSE_END_Y));
            fillRectangleSelection(startX, startY, endX, endY);
            // CLear rectangle size display
            setRectangleSelctionSize("");
        } else if (getCurrentTool() === "eraser") {
            let startX = Math.floor(getWorldX(MOUSE_START_X));
            let startY = Math.floor(getWorldY(MOUSE_START_Y));
            let endX = Math.floor(getWorldX(MOUSE_END_X));
            let endY = Math.floor(getWorldY(MOUSE_END_Y));
            eraseTilesInSelection(startX, startY, endX, endY);
            setRectangleSelctionSize("");
        } else if (getCurrentTool() === "circle") {
            let x = Math.floor(getWorldX(e.offsetX));
            let y = Math.floor(getWorldY(e.offsetY));
            console.log("savning circle grid x,y", x, y);
            let circle = {
                x: x,
                y: y,
                diameter: CIRCLE_PROPERTIES.diameter,
                color: getCurrentDrawColor(),
            };
            // let tile = {
            //     x: worldX,
            //     y: worldY,
            //     color: getCurrentDrawColor(),
            // };
            saveCircleToMap(circle);
            console.log(circles);
        }

        //TODO: Make render function
        drawBackground();
    }

    function eraseTilesInSelection(
        x1: number,
        y1: number,
        x2: number,
        y2: number,
    ) {
        // determine startx is smaller x value
        let startX = Math.min(x1, x2);
        let endX = Math.max(x1, x2);
        let startY = Math.min(y1, y2);
        let endY = Math.max(y1, y2);

        console.log("Colored Tiles:", coloredTiles);
        console.log("startx", startX);
        console.log("starty", startY);
        console.log("endx", endX);
        console.log("endy", endY);
        for (let x = startX; x <= endX; x++) {
            for (let y = startY; y <= endY; y++) {
                let key = `${x},${y}`;
                console.log("deleting with key:", key);
                coloredTiles.delete(key);
                circles.delete(key);
            }
        }
    }

    function fillRectangleSelection(
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        color = getCurrentDrawColor(),
    ): void {
        // determine startx is smaller x value
        let startX = Math.min(x1, x2);
        let endX = Math.max(x1, x2);
        let startY = Math.min(y1, y2);
        let endY = Math.max(y1, y2);

        for (let x = startX; x <= endX; x++) {
            for (let y = startY; y <= endY; y++) {
                let tile = {
                    x: x,
                    y: y,
                    color: color,
                };
                saveTileToMap(tile);
                drawSquareAtGridLocation(x, y, getCurrentDrawColor());
            }
        }
    }

    // Returns the world coords given the screen offset.X
    function getWorldX(offsetX: number): number {
        return (offsetX - cameraX) / TILE_SIZE;
    }

    // Returns the world coords given the screen offset.Y
    function getWorldY(offsetY: number): number {
        return (offsetY - cameraY) / TILE_SIZE;
    }

    // type User = {
    //   id: number;
    //   email: string;
    // };
    //
    // const users: User[] = [
    //   { id: 1, email: "alice@example.com" }
    // ];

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
        let rectangleX = Math.floor(x) * TILE_SIZE + cameraX;
        let rectangleY = Math.floor(y) * TILE_SIZE + cameraY;
        // console.log("rectanlgeX", rectangleX);
        // console.log("rectanlgeY", rectangleY);
        ctx.fillRect(rectangleX, rectangleY, TILE_SIZE, TILE_SIZE);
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
