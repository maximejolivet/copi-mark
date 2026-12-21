export { cn } from "cn"

// Base UI reports a slider value as a number or as a list of numbers (one per thumb).
export const first = (value: number | readonly number[]): number =>
  typeof value === "number" ? value : value[0]
