"use client";

import { useRef, useState } from "react";
import { isAxiosError } from "axios";
import { toast } from "sonner";

import {
  AI_ASSIST_MAX_CONTENT_LENGTH,
  AI_ASSIST_MAX_TITLE_LENGTH,
  AI_ASSIST_MIN_CONTENT_LENGTH,
  isAiContentTooShort,
  useRetrospectiveAiAssist,
  type RetrospectiveAiAction,
  type RetrospectiveAiResult,
  type RetrospectiveCategory,
} from "@/entities/retrospective";

export interface AiAssistResult {
  action: RetrospectiveAiAction;
  data: RetrospectiveAiResult;
  /** 요청을 보낸 시점의 본문. 적용 전에 본문이 바뀌었는지 비교한다 */
  requestedContent: string;
}

interface UseAiAssistParams {
  title: string;
  category: RetrospectiveCategory;
  content: string;
  onApply: (content: string) => void;
}

function getErrorMessage(error: unknown) {
  if (!isAxiosError(error)) return "AI 도움 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.";
  if (error.code === "ECONNABORTED") {
    return "AI 응답이 너무 오래 걸려 요청을 중단했습니다. 잠시 후 다시 시도해 주세요.";
  }

  const serverMessage = (error.response?.data as { message?: unknown } | undefined)?.message;
  const message = typeof serverMessage === "string" && serverMessage.trim() ? serverMessage : null;

  switch (error.response?.status) {
    case 400:
      return message ??
        `본문은 ${AI_ASSIST_MAX_CONTENT_LENGTH.toLocaleString()}자 이하여야 하며, 다듬기와 포트폴리오 변환은 ${AI_ASSIST_MIN_CONTENT_LENGTH}자 이상 입력해 주세요.`;
    case 429:
      // 하루 사용 횟수는 서버 정책이라, 서버 안내 문구를 우선한다
      return message ?? "오늘 사용할 수 있는 AI 도움 횟수를 모두 사용했습니다. 내일 다시 시도해 주세요.";
    case 502:
      return "AI 응답에 실패했습니다. 잠시 후 다시 시도해 주세요.";
    case 503:
      return "지금은 AI 기능을 사용할 수 없어요. 잠시 후 다시 시도해 주세요.";
    default:
      return "AI 도움 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.";
  }
}

/**
 * AI 도움받기 요청·결과 상태.
 * 보기 모드에 따라 패널 위치가 바뀌어도 결과와 요청 콜백이 유지되도록
 * 패널이 아닌 작성 화면에서 한 번만 호출한다.
 */
export function useAiAssist({ title, category, content, onApply }: UseAiAssistParams) {
  const { mutate, isPending } = useRetrospectiveAiAssist();
  const [result, setResult] = useState<AiAssistResult | null>(null);
  // 다시 생성하는 도중 모달을 닫았는지. 닫았다면 응답이 와도 모달을 다시 띄우지 않는다
  const isDismissedRef = useRef(false);

  const sendRequest = (action: RetrospectiveAiAction, regenerate: boolean) => {
    // 버튼이 비활성화되기 전 연속 클릭으로 요청이 두 번 나가지 않게 막는다
    if (isPending) return;
    if (content.length > AI_ASSIST_MAX_CONTENT_LENGTH) {
      toast.error(`본문은 ${AI_ASSIST_MAX_CONTENT_LENGTH.toLocaleString()}자 이하로 입력해 주세요.`);
      return;
    }
    if (isAiContentTooShort(action, content)) {
      toast.error(`이 기능을 사용하려면 본문을 ${AI_ASSIST_MIN_CONTENT_LENGTH}자 이상 입력해 주세요.`);
      return;
    }

    isDismissedRef.current = false;
    mutate(
      {
        action,
        payload: {
          ...(title.trim() ? { title: title.trim().slice(0, AI_ASSIST_MAX_TITLE_LENGTH) } : {}),
          category,
          content,
          ...(regenerate ? { regenerate } : {}),
        },
      },
      {
        onSuccess: (data) => {
          // 새 결과는 서버에 보관되므로, 같은 내용으로 다시 요청하면 횟수 차감 없이 볼 수 있다
          if (isDismissedRef.current) return;
          if (!data.content?.trim()) {
            toast.error("AI가 결과를 만들지 못했습니다. 잠시 후 다시 시도해 주세요.");
            return;
          }
          setResult({ action, data, requestedContent: content });
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
    // 재생성은 실패할 수 있으므로, 새 결과가 올 때까지 이전 결과를 남겨 둔다
    if (!regenerate) setResult(null);
  };

  const requestAssist = (action: RetrospectiveAiAction) => sendRequest(action, false);
  const regenerateResult = () => {
    if (result) sendRequest(result.action, true);
  };

  // 요청 이후 본문을 고쳤다면, 적용 시 그 수정이 사라진다는 것을 미리보기에서 알린다
  const isContentChangedSinceRequest =
    result !== null && result.requestedContent !== content;

  const dismissResult = () => {
    isDismissedRef.current = true;
    setResult(null);
  };
  const applyResult = () => {
    if (!result) return;
    const previousContent = content;
    onApply(result.data.content);
    setResult(null);
    toast.success("AI 결과를 본문에 적용했습니다.", {
      action: { label: "되돌리기", onClick: () => onApply(previousContent) },
    });
  };

  return {
    isPending,
    result,
    isContentChangedSinceRequest,
    requestAssist,
    regenerateResult,
    dismissResult,
    applyResult,
  };
}

export type AiAssistState = ReturnType<typeof useAiAssist>;
