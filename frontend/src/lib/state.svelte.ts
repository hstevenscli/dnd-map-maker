// TOOLS: "hand", "draw", "rectangle"
let CURRENT_TOOL = $state("hand");
let CURRENT_DRAW_COLOR = $state("blue");
let RECTANGLE_SELCTION_SIZE = $state("");
export let CIRCLE_PROPERTIES = $state({ diameter: 1 });

export function getCurrentTool() {
    return CURRENT_TOOL;
}

export function setCurrentTool(newtool: string) {
    CURRENT_TOOL = newtool;
}

export function getCurrentDrawColor() {
    return CURRENT_DRAW_COLOR;
}

export function setCurrentDrawColor(color: string) {
    CURRENT_DRAW_COLOR = color;
}

export function setRectangleSelctionSize(dimension: string) {
    RECTANGLE_SELCTION_SIZE = dimension;
}

export function getRectangleSelectionSize(): string {
    return RECTANGLE_SELCTION_SIZE;
}
