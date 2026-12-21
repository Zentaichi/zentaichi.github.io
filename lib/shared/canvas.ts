// Shared between the browser and Pages Functions.

export const CANVAS_SIZE = 64;
/** Seconds a visitor waits between pixels. */
export const CANVAS_COOLDOWN = 15;
/** Pixels a visitor can place per day. */
export const CANVAS_DAILY_LIMIT = 400;

export const palette: { hex: string; name: string }[] = [
  { hex: "#fdfdfc", name: "White" },
  { hex: "#c9ced6", name: "Light grey" },
  { hex: "#7d828b", name: "Grey" },
  { hex: "#17181b", name: "Black" },
  { hex: "#7a4a2a", name: "Brown" },
  { hex: "#d8402f", name: "Red" },
  { hex: "#ff8a1f", name: "Orange" },
  { hex: "#ffd23f", name: "Yellow" },
  { hex: "#f4c9a8", name: "Peach" },
  { hex: "#ff7eb0", name: "Pink" },
  { hex: "#9ad94a", name: "Lime" },
  { hex: "#1e9e4a", name: "Green" },
  { hex: "#1c8a8a", name: "Teal" },
  { hex: "#5cc2f2", name: "Sky" },
  { hex: "#2f62d8", name: "Blue" },
  { hex: "#1f2d4d", name: "Navy" },
];
