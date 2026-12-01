import { Fragment, type ReactNode } from "react";

interface LinkifiedTextProps {
  text: string;
}

const URL_PATTERN = /https?:\/\/[^\s<>"']+/g;
// 문장 끝 마침표·닫는 괄호 등은 URL 에 붙여 쓰는 경우가 많아 링크에서 뺀다.
const TRAILING_PUNCTUATION = /[.,;:!?)\]}」』>]+$/;

// 일반 텍스트 속 http(s) URL 만 새 탭 링크로 바꿔 보여준다 (양식 설명 등).
// 줄바꿈은 부모의 whitespace-pre-wrap 을 그대로 따른다.
export default function LinkifiedText({ text }: LinkifiedTextProps) {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(URL_PATTERN)) {
    const start = match.index;
    const url = match[0].replace(TRAILING_PUNCTUATION, "");

    if (start > lastIndex) {
      nodes.push(
        <Fragment key={`t${lastIndex}`}>
          {text.slice(lastIndex, start)}
        </Fragment>,
      );
    }
    nodes.push(
      <a
        key={start}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all text-blue-500 underline underline-offset-2 hover:opacity-80"
      >
        {url}
      </a>,
    );
    lastIndex = start + url.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <Fragment key={`t${lastIndex}`}>{text.slice(lastIndex)}</Fragment>,
    );
  }

  return <>{nodes}</>;
}
