"use client";

import { useTranslations } from "next-intl";
import { SubmittedLinkCard } from "@repo/ui";
import { isExternalSubmissionUrl } from "@repo/lib";

import { useDownloadFile } from "../hooks/useDownloadFile";
import type { SubmitAnswerItem } from "../model/types";

// 다른 팀 제출 답변을 읽기 전용으로 보여준다 (학생회 제출 현황).
export default function SubmissionAnswer({
  answer,
}: {
  answer: SubmitAnswerItem;
}) {
  const t = useTranslations("form.councilSubmissions.answer");
  const { mutate: download, isPending } = useDownloadFile();

  if (answer.type === "FILE") {
    const rawPath = answer.filePath;
    // 외부 링크 제출은 filePath 에도 같은 URL 이 저장되므로 링크로 표시한다.
    const isExternal = !!rawPath && isExternalSubmissionUrl(rawPath);
    const link =
      answer.textAnswer?.trim() || (isExternal ? rawPath : undefined);

    if (!rawPath || isExternal) {
      return link ? (
        <SubmittedLinkCard url={link} />
      ) : (
        <span className="text-sm text-gray-400">{t("noFile")}</span>
      );
    }

    const fileName =
      answer.originalFileName || rawPath.split("/").pop() || "file";
    return (
      <button
        type="button"
        disabled={isPending}
        onClick={() => download({ fileUrl: rawPath, fileName })}
        className="w-fit max-w-full cursor-pointer truncate rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-left text-sm text-gray-800 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? t("downloading") : fileName}
      </button>
    );
  }

  if (answer.dateAnswer && answer.dateAnswer.length > 0) {
    return (
      <ul className="flex flex-col gap-1 text-sm text-gray-800">
        {answer.dateAnswer.map((event, i) => (
          <li key={`${event.startDate}-${i}`}>
            {event.eventName ? `${event.eventName} · ` : ""}
            {event.startDate === event.endDate
              ? event.startDate
              : `${event.startDate} ~ ${event.endDate}`}
          </li>
        ))}
      </ul>
    );
  }

  const text = answer.textAnswer?.trim();
  return text ? (
    <p className="whitespace-pre-wrap break-words text-sm text-gray-800">
      {text}
    </p>
  ) : (
    <span className="text-sm text-gray-400">{t("empty")}</span>
  );
}
