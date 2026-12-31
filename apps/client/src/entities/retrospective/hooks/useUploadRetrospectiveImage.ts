"use client";

import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { uploadRetrospectiveImage } from "../api/retrospectiveApi";
import { getErrorStatus } from "../lib/getErrorStatus";
import { validateRetrospectiveImageFile } from "../lib/retrospectiveImage";
import { retrospectiveMutationKeys } from "../model/queryKeys";

// 본문 이미지·썸네일 업로드 — 성공하면 저장된 이미지 URL 을 돌려준다.
export function useUploadRetrospectiveImage() {
  const t = useTranslations("retrospective.image");

  return useMutation({
    mutationKey: retrospectiveMutationKeys.uploadImage,
    mutationFn: async (file: File) => {
      const invalid = validateRetrospectiveImageFile(file);
      if (invalid) throw new Error(invalid);
      const { url } = await uploadRetrospectiveImage(file);
      return url;
    },
    onError: (error) => {
      const status = getErrorStatus(error);
      if (error instanceof Error && error.message === "type") {
        toast.error(t("invalidType"));
      } else if (
        (error instanceof Error && error.message === "size") ||
        status === 413
      ) {
        toast.error(t("tooLarge"));
      } else if (status === 400) {
        toast.error(t("invalidType"));
      } else {
        toast.error(t("uploadError"));
      }
    },
  });
}
