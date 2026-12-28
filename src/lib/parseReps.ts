/**
 * Tekrar (veya saniye) kutusuna yazılan metni sayıya çevirir.
 * 0 geçerli bir değerdir; boş, negatif veya tam sayı olmayan girişler için null döner.
 */
export function parseReps(input: string): number | null {
  const trimmed = input.trim();
  return /^\d+$/.test(trimmed) ? Number(trimmed) : null;
}
