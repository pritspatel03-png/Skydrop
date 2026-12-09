// Money is integer paise. "Rs 133" when whole rupees, "Rs 133.50" otherwise.
export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  const text = paise % 100 === 0 ? String(rupees) : rupees.toFixed(2);
  return `Rs ${text}`;
}

// Weight is integer grams.
export function formatGrams(grams: number): string {
  return grams >= 1000 ? `${(grams / 1000).toFixed(grams % 1000 === 0 ? 0 : 2)} kg` : `${grams} g`;
}

// Times are stored UTC; show IST (Asia/Kolkata) in the apps.
export function formatIST(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
