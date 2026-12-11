import type { ToolbarItem } from "../ui/EditorToolbar";

/**
 * 마크다운 툴바 항목을 본문에 적용한 결과와 커서 위치를 돌려준다.
 * - prefix: 선택 영역이 시작되는 줄 앞에 접두어를 붙인다 (제목·목록 등)
 * - wrap: 선택 영역을 앞뒤로 감싼다 (굵게·기울임 등)
 * 적용할 수 없는 항목이면 null을 돌려준다.
 */
export function applyToolbarItem(
  value: string,
  selection: { start: number; end: number },
  item: ToolbarItem,
): { next: string; cursor: number } | null {
  const { start, end } = selection;

  if (item.prefix) {
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    return {
      next: `${value.slice(0, lineStart)}${item.prefix}${value.slice(lineStart)}`,
      cursor: end + item.prefix.length,
    };
  }

  if (item.wrap) {
    const [open, close] = item.wrap;
    const selected = value.slice(start, end);
    return {
      next: `${value.slice(0, start)}${open}${selected}${close}${value.slice(end)}`,
      cursor: start + open.length + selected.length,
    };
  }

  return null;
}
