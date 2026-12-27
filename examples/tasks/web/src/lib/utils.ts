import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/** shadcn's: joins class names, a caller's Tailwind class replacing the look's. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
