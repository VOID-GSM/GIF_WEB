"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useRef, useState } from "react";
import { useIsMutating } from "@tanstack/react-query";
import { toast } from "sonner";
import { Chevron } from "@repo/ui";

import { useGetMe } from "@/entities/auth";
import {
  retrospectiveMutationKeys,
  useGetRetrospectiveDetail,
  useSaveDraftRetrospective,
  useUpsertRetrospective,
  type DetailRetrospectiveResponse,
  type RelatedWork,
  type RetrospectiveCategory,
  type RetrospectiveVisibility,
} from "@/entities/retrospective";
import { useAiAssist } from "@/widgets/retrospective/model/useAiAssist";
import AiAssistPanel from "@/widgets/retrospective/ui/AiAssistPanel";
import DraftListModal from "@/widgets/retrospective/ui/DraftListModal";
import RelatedWorkList from "@/widgets/retrospective/ui/RelatedWorkList";
import RetrospectiveEditor, {
  type EditorMode,
} from "@/widgets/retrospective/ui/RetrospectiveEditor";
import RetrospectiveFormActions from "@/widgets/retrospective/ui/RetrospectiveFormActions";
import RetrospectiveMetaFields from "@/widgets/retrospective/ui/RetrospectiveMetaFields";
import RetrospectiveThumbnailPicker from "@/widgets/retrospective/ui/RetrospectiveThumbnailPicker";

interface RetrospectiveWriteViewProps {
  retrospectiveId?: number;
}

export default function RetrospectiveWriteView({
  retrospectiveId,
}: RetrospectiveWriteViewProps) {
  const t = useTranslations("retrospective.write");
  const router = useRouter();

  const [draftId, setDraftId] = useState<number | undefined>(undefined);
  const [editingId, setEditingId] = useState<number | undefined>(
    retrospectiveId,
  );
  const [category, setCategory] = useState<RetrospectiveCategory>("FEATURE");
  const [visibility, setVisibility] =
    useState<RetrospectiveVisibility>("PUBLIC");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [relatedWorks, setRelatedWorks] = useState<RelatedWork[]>([]);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [isDraftModalOpen, setIsDraftModalOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<EditorMode>("write");
  const isSplit = editorMode === "split";
  const { data: me } = useGetMe();
  // 상세 API는 작성 완료된 글만 돌려준다 (임시 저장 글 id는 404).
  // 임시 저장 글은 목록 응답에 본문까지 있어서 handleSelectDraft에서 바로 채운다.
  const { data: retrospective } = useGetRetrospectiveDetail(retrospectiveId);
  // 상세는 좋아요·댓글 수만 바뀌어도 다시 내려오므로, 글마다 처음 한 번만 폼을 채운다.
  // (재조회 때마다 채우면 저장하지 않은 수정 내용이 서버 값으로 덮인다)
  const filledIdRef = useRef<number | null>(null);

  const { mutate: submit, isPending: isSubmitting } = useUpsertRetrospective();
  // 보기 모드에 따라 패널이 다른 위치에 그려져도 결과·요청이 유지되도록 상태는 여기서 한 번만 만든다
  const aiAssist = useAiAssist({
    title,
    category,
    content,
    onApply: setContent,
  });
  const { mutate: saveDraft, isPending: isSavingDraft } =
    useSaveDraftRetrospective();
  // 본문 이미지·썸네일 업로드가 끝나기 전에 저장하면 이미지가 빠지고,
  // 다른 임시 저장 글을 불러오면 늦게 끝난 업로드가 그 글에 들어가므로 그동안 막는다.
  const isUploadingImage =
    useIsMutating({ mutationKey: retrospectiveMutationKeys.uploadImage }) > 0;

  const fillForm = (source: DetailRetrospectiveResponse) => {
    setCategory(source.category);
    setVisibility(source.visibility);
    setTitle(source.title);
    setContent(source.content);
    setTags(source.tags ?? []);
    setRelatedWorks(source.relatedWorks);
    setThumbnailUrl(source.thumbnailUrl ?? null);
  };

  useEffect(() => {
    if (!retrospective) return;

    // 주소(/retrospective/write?id=...)로 직접 들어와도 남의 글은 수정 화면을 열지 않는다
    if (!retrospective.isMine) {
      toast.error(t("notOwner"));
      router.replace(`/retrospective/${retrospective.id}`);
      return;
    }

    if (filledIdRef.current === retrospective.id) return;
    filledIdRef.current = retrospective.id;

    startTransition(() => {
      setEditingId(retrospective.id);
      setDraftId(undefined);
      fillForm(retrospective);
    });
  }, [retrospective, router, t]);

  const buildPayload = () => ({
    id: editingId ?? draftId,
    title: title.trim(),
    content,
    authorName: me?.name,
    category,
    visibility,
    tags,
    relatedWorks,
    thumbnailUrl,
  });

  const handleSelectDraft = (draft: DetailRetrospectiveResponse) => {
    if (isUploadingImage) {
      toast.error(t("imageUploading"));
      return;
    }
    setDraftId(draft.id);
    setEditingId(undefined);
    fillForm(draft);
    setIsDraftModalOpen(false);
    toast.success(t("draftLoaded"));
  };

  const handleSaveDraft = () => {
    if (isUploadingImage) {
      toast.error(t("imageUploading"));
      return;
    }
    if (!title.trim() && !content.trim()) {
      toast.error(t("titleOrContentRequired"));
      return;
    }

    // 성공 토스트는 useSaveDraftRetrospective에서 띄운다
    saveDraft({ ...buildPayload(), id: draftId }, {
      onSuccess: (saved) => setDraftId(saved),
    });
  };

  const handleDraftDeleted = (id: number) => {
    // 지금 편집 중인 임시 저장 글을 지웠다면, 다음 임시 저장은 새 글로 만든다
    if (id === draftId) setDraftId(undefined);
  };

  const handleSubmit = () => {
    if (isUploadingImage) {
      toast.error(t("imageUploading"));
      return;
    }
    if (!title.trim()) {
      toast.error(t("titleRequired"));
      return;
    }
    if (!content.trim()) {
      toast.error(t("contentRequired"));
      return;
    }

    // 임시 저장 글이면 새 글로 작성하고, 작성이 끝나면 임시 저장 글을 지운다
    submit(
      editingId !== undefined
        ? buildPayload()
        : { ...buildPayload(), id: undefined, draftId },
      {
        onSuccess: () => {
          router.push("/retrospective");
        },
      },
    );
  };

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh w-full justify-center bg-background px-4 py-8">
      <div className="w-full max-w-[960px]">
        {/* 상단 이동 */}
        <button
          type="button"
          onClick={() => router.push("/retrospective")}
          className="group -ml-1 flex cursor-pointer items-center gap-1 text-[13px] font-medium text-gray-400 transition-colors hover:text-gray-600"
        >
          <Chevron
            direction="left"
            className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
          />
          {t("breadcrumb")}
        </button>

        {/* 헤더 */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4">
          <h1 className="text-[19px] font-semibold tracking-[-0.3px] text-gray-900">
            {editingId ? t("editTitle") : t("createTitle")}
          </h1>
          <button
            type="button"
            onClick={() => setIsDraftModalOpen(true)}
            disabled={isUploadingImage}
            className="shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 rounded-[10px] border border-gray-200 px-3 py-2 text-[13px] font-medium text-gray-600 transition-colors hover:border-yellow-600 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
          >
            {t("drafts")}
          </button>
        </div>

        <div
          className={`mt-5 flex flex-col gap-5 ${isSplit ? "" : "lg:flex-row"}`}
        >
          {/* 본문 */}
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <RetrospectiveMetaFields
              category={category}
              onCategoryChange={setCategory}
              visibility={visibility}
              onVisibilityChange={setVisibility}
              title={title}
              onTitleChange={setTitle}
              tags={tags}
              onTagsChange={setTags}
            />

            <RetrospectiveEditor
              value={content}
              onChange={setContent}
              onModeChange={setEditorMode}
            />

            <RetrospectiveThumbnailPicker
              content={content}
              value={thumbnailUrl}
              onChange={setThumbnailUrl}
            />

            <RelatedWorkList
              relatedWorks={relatedWorks}
              onChange={setRelatedWorks}
            />

            {/* 같이 보기 모드에서는 사이드 패널이 아래로 내려와 전체 폭을 쓴다 */}
            {isSplit && (
              <AiAssistPanel compact content={content} assist={aiAssist} />
            )}
          </div>

          {/* 사이드 패널 */}
          {!isSplit && (
            <div className="w-full shrink-0 lg:w-[260px]">
              <AiAssistPanel content={content} assist={aiAssist} />
            </div>
          )}
        </div>

        <RetrospectiveFormActions
          onSaveDraft={handleSaveDraft}
          isSavingDraft={isSavingDraft}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          isEditing={Boolean(editingId)}
          disabled={isUploadingImage}
        />
      </div>

      {isDraftModalOpen && (
        <DraftListModal
          onClose={() => setIsDraftModalOpen(false)}
          onSelect={handleSelectDraft}
          onDeleted={handleDraftDeleted}
        />
      )}
    </div>
  );
}
