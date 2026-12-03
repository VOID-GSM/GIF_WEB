interface InsertTextareaTextOptions {
  /** 바꿀 구간의 시작 위치 */
  start: number;
  /** 바꿀 구간의 끝 위치 (start와 같으면 그 자리에 삽입) */
  end: number;
  /** 넣을 문자열 */
  text: string;
  /** 삽입 후 커서를 둘 위치 (생략하면 삽입한 문자열 끝) */
  cursor?: number;
}

/**
 * textarea의 [start, end) 구간을 text로 바꾼다.
 *
 * controlled 값을 onChange(next)로 통째로 교체하면 브라우저의 실행 취소 기록이 끊겨
 * Ctrl+Z가 동작하지 않는다. 그래서 사용자가 직접 입력한 것처럼 `insertText`로 넣어
 * 네이티브 undo 기록을 유지한다. 이 과정에서 input 이벤트가 발생하므로 React의
 * onChange도 그대로 호출된다.
 *
 * `execCommand`는 deprecated지만 undo 기록을 유지하는 표준 대체 API가 아직 없어
 * 주요 브라우저가 계속 지원한다. 지원하지 않는 환경에서는 `setRangeText` + input
 * 이벤트로 값만 바꾼다 (이 경우 undo 기록은 남지 않는다).
 */
export function insertTextareaText(
  textarea: HTMLTextAreaElement,
  { start, end, text, cursor = start + text.length }: InsertTextareaTextOptions,
) {
  textarea.focus();
  textarea.setSelectionRange(start, end);

  let inserted = false;
  try {
    inserted = document.execCommand("insertText", false, text);
  } catch {
    inserted = false;
  }

  if (!inserted) {
    textarea.setRangeText(text, start, end, "end");
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  }

  textarea.setSelectionRange(cursor, cursor);
}
