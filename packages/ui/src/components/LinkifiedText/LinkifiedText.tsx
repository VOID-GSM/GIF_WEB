import { Fragment, type ReactNode } from "react";

interface LinkifiedTextProps {
  text: string;
}

// URL 에 쓸 수 있는 ASCII 문자만 매칭해, 바로 뒤에 붙은 조사·한글("…/abc에서")은 링크에서 뺀다.
// 인코딩하지 않은 한글 경로는 중간에서 끊기지만, 주소창에서 복사한 주소는 보통 인코딩되어 있다.
const URL_PATTERN = /https?:\/\/[\w\-.~:/?#[\]@!$&()*+,;=%]+/g;
// 문장 끝 마침표 등은 URL 에 붙여 쓰는 경우가 많아 링크에서 뺀다.
const TRAILING_PUNCTUATION = /[.,;:!?'*]$/;
const HAS_HOST = /^https?:\/\/[\w-]/;

const countOf = (text: string, char: string) => text.split(char).length - 1;

// 끝 문장부호를 떼고, 닫는 괄호는 여는 괄호보다 많을 때만 뗀다
// ("(https://a.com/x)" → 뗌, "https://ko.wikipedia.org/wiki/A_(B)" → 유지).
function trimUrl(raw: string) {
  let url = raw;
  for (;;) {
    if (TRAILING_PUNCTUATION.test(url)) {
      url = url.slice(0, -1);
    } else if (url.endsWith(")") && countOf(url, ")") > countOf(url, "(")) {
      url = url.slice(0, -1);
    } else if (url.endsWith("]") && countOf(url, "]") > countOf(url, "[")) {
      url = url.slice(0, -1);
    } else {
      return url;
    }
  }
}

// 일반 텍스트 속 http(s) URL 만 새 탭 링크로 바꿔 보여준다 (양식 설명 등).
// 줄바꿈은 부모의 whitespace-pre-wrap 을 그대로 따른다.
export default function LinkifiedText({ text }: LinkifiedTextProps) {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(URL_PATTERN)) {
    const start = match.index;
    const url = trimUrl(match[0]);
    // "https://)" 처럼 도메인이 없으면 일반 텍스트로 둔다.
    if (!HAS_HOST.test(url)) continue;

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
