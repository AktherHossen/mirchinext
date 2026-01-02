import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// German currency formatting
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Simple Euro symbol formatter (for inline use) - German format
export function formatEuro(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '€0,00';
  }
  return `€${amount.toFixed(2).replace('.', ',')}`;
}

// Parse number from string - handles both German (comma) and English (dot) decimal formats
export function parseGermanNumber(value: string | number): number {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  
  // Remove currency symbols and whitespace
  const cleaned = String(value).replace(/[€$£\s]/g, '').trim();
  
  // Handle German format (comma as decimal separator)
  // e.g., "5,99" or "1.234,56"
  if (cleaned.includes(',') && cleaned.includes('.')) {
    // Format: 1.234,56 (thousands dot, decimal comma)
    return parseFloat(cleaned.replace(/\./g, '').replace(',', '.'));
  } else if (cleaned.includes(',')) {
    // Format: 5,99 (comma as decimal)
    return parseFloat(cleaned.replace(',', '.'));
  }
  
  // Standard format (dot as decimal separator)
  return parseFloat(cleaned) || 0;
}