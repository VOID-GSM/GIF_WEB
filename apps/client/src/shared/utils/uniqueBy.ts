/**
 * 키 기준으로 처음 나온 항목만 남긴다.
 * 페이지 번호 기반 + 최신순 목록은 더 보기 사이에 항목이 추가되면 경계가 밀려
 * 같은 항목이 두 페이지에 올 수 있어, 합친 목록의 중복 제거에 사용한다.
 */
export function uniqueBy<T, K>(items: T[], getKey: (item: T) => K): T[] {
  const seen = new Set<K>();
  return items.filter((item) => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
