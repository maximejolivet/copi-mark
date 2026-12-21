export type WatermarkStyle = {
  color: string; // hex, e.g. "#c80000"
  opacity: number; // 0..1
  density: number; // 1 (sparse) .. 5 (dense)
};

export type Watermark = { text: string; style: WatermarkStyle };

// Mid grey stays visible on both white and dark pages.
export const DEFAULT_STYLE: WatermarkStyle = { color: "#808080", opacity: 0.2, density: 3 };

export const DENSITY_LABELS = ["Très espacée", "Espacée", "Normale", "Serrée", "Très serrée"];

// Gaps for each density level. Level 3 matches the original tiling.
const GAP_X = [2.2, 1.7, 1.25, 1.0, 0.8]; // × width of the text
const GAP_Y = [200, 140, 100, 75, 55]; // px at the reference scale

export function spacing(density: number): { x: number; y: number } {
  const index = Math.min(5, Math.max(1, Math.round(density))) - 1;
  return { x: GAP_X[index], y: GAP_Y[index] };
}
