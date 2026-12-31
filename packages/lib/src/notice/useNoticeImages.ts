"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  getNoticeImageError,
  MAX_NOTICE_IMAGE_SIZE_MB,
  MAX_NOTICE_IMAGES,
  uploadNoticeImage,
} from "./images";

export interface NoticeImageItem {
  // 미리보기 object URL. 이미지마다 고유해 목록의 식별자로도 쓴다.
  previewUrl: string;
  name: string;
  // 업로드가 끝나면 채워진다. 없으면 아직 올리는 중이다.
  url?: string;
}

// 공지 작성 화면의 첨부 이미지 목록. 고르는 즉시 올리고, 실패한 이미지는 안내 후 목록에서 뺀다.
export function useNoticeImages() {
  const t = useTranslations("noticeImage");
  const [images, setImages] = useState<NoticeImageItem[]>([]);
  const { mutateAsync } = useMutation({ mutationFn: uploadNoticeImage });

  // 목록에 있는 이미지의 미리보기 URL. 업로드 중에 지운 이미지의 결과를 무시하는 데도 쓴다.
  const previewUrls = useRef(new Set<string>());

  // 동시에 올리면 대역폭을 나눠 써 함께 시간 초과될 수 있어 한 장씩 차례로 올린다.
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    const urls = previewUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const removeImage = (previewUrl: string) => {
    URL.revokeObjectURL(previewUrl);
    previewUrls.current.delete(previewUrl);
    setImages((prev) =>
      prev.filter((image) => image.previewUrl !== previewUrl),
    );
  };

  const upload = async (previewUrl: string, file: File) => {
    // 차례를 기다리는 동안 지웠거나 화면을 떠난 이미지는 올리지 않는다.
    if (!previewUrls.current.has(previewUrl)) return;

    try {
      const url = await mutateAsync(file);
      setImages((prev) =>
        prev.map((image) =>
          image.previewUrl === previewUrl ? { ...image, url } : image,
        ),
      );
    } catch (error) {
      // 올리는 중에 지웠거나 화면을 떠난 이미지는 안내하지 않는다.
      if (!previewUrls.current.has(previewUrl)) return;
      removeImage(previewUrl);

      const message = isAxiosError<{ message?: unknown }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : t("uploadError", { name: file.name }),
      );
    }
  };

  const addImages = (files: File[]) => {
    const valid = files.filter((file) => {
      const error = getNoticeImageError(file);
      if (error) {
        toast.error(
          t(`error.${error}`, {
            name: file.name,
            size: MAX_NOTICE_IMAGE_SIZE_MB,
          }),
        );
      }
      return !error;
    });

    const accepted = valid.slice(
      0,
      Math.max(0, MAX_NOTICE_IMAGES - previewUrls.current.size),
    );
    if (accepted.length < valid.length) {
      toast.error(t("error.count", { max: MAX_NOTICE_IMAGES }));
    }

    const added = accepted.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      return { file, previewUrl };
    });
    setImages((prev) => [
      ...prev,
      ...added.map(({ file, previewUrl }) => ({ previewUrl, name: file.name })),
    ]);
    added.forEach(({ file, previewUrl }) => {
      queue.current = queue.current.then(() => upload(previewUrl, file));
    });
  };

  return {
    images,
    // 고른 순서 그대로 담는다.
    imageUrls: images.flatMap(({ url }) => (url ? [url] : [])),
    isUploading: images.some(({ url }) => !url),
    addImages,
    removeImage,
  };
}
