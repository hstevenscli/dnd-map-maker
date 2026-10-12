// TOOLS: "hand", "draw", "rectangle"
let CURRENT_TOOL = $state("hand");
let CURRENT_DRAW_COLOR = $state("blue");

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
