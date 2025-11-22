import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function sanitizeText(text: string): string {
  // React handles XSS protection, so we just return the text as-is
  // This function exists for API compatibility with the example component
  return text;
}

