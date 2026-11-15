/** className 합치기: 거짓 값(false, undefined 등)은 건너뛴다 */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
