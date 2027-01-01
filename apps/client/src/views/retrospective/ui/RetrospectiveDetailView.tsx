"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Chevron, ConfirmModal, Markdown } from "@repo/ui";

import { useAuthSession } from "@/entities/auth";
import {
  CATEGORY_COLOR,
  getAuthorProfilePath,
  useDeleteRetrospective,
  useGetRetrospectiveDetail,
  useToggleBookmark,
} from "@/entities/retrospective";
import { RetrospectiveLikeUsersModal } from "@/features/like-user-list";
import { RetrospectiveLikeButton } from "@/features/retrospective-like";
import { RetrospectiveReportButton } from "@/features/retrospective-report";
import { RetrospectiveCommentSection } from "@/widgets/retrospective-comment";
import RelatedWorkCard from "@/widgets/retrospective/ui/RelatedWorkCard";
import RetrospectiveThumbnail from "@/widgets/retrospective/ui/RetrospectiveThumbnail";

interface RetrospectiveDetailViewProps {
  id: number;
}

export default function RetrospectiveDetailView({
  id,
}: RetrospectiveDetailViewProps) {
  const t = useTranslations("retrospective.detail");
  const tc = useTranslations("retrospective.category");
  // 좋아요한 사람 목록 — 서버가 기록 작성자에게만 열어 준다 (GIF_SERVER#521)
  const [isLikeUsersOpen, setIsLikeUsersOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const router = useRouter();
  // 외부 사용자는 반응 API가 403이라 좋아요는 개수만 보여주고 댓글 영역은 그리지 않는다
  const { isExternal, isLoggedIn } = useAuthSession();
  const { data, isLoading } = useGetRetrospectiveDetail(id);
  const { mutate: toggleBookmark, isPending: isBookmarking } =
    useToggleBookmark();
  const { mutate: deleteRetrospective, isPending: isDeleting } =
    useDeleteRetrospective();

  const authorProfilePath = data ? getAuthorProfilePath(data) : null;

  const handleDelete = (id: number) => {
    deleteRetrospective(id, {
      onSuccess: () => router.push("/retrospective"),
    });
  };

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh w-full justify-center bg-background px-4 py-8">
      <div className="w-full max-w-[720px]">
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

        {isLoading ? (
          <p className="py-24 text-center text-[13px] font-medium text-gray-400">
            {t("loading")}
          </p>
        ) : !data || data.isDraft ? (
          <div className="flex flex-col items-center gap-3 py-24 text-center">
            <p className="text-[14px] font-medium text-gray-500">
              {t("notFound")}
            </p>
            <Link
              href="/retrospective"
              className="cursor-pointer text-[13px] font-medium text-gray-900 underline underline-offset-2 hover:text-gray-600"
            >
              {t("backToList")}
            </Link>
          </div>
        ) : (
          <>
            {/* 헤더 */}
            <div className="animate-fade-in-up mt-4 flex flex-col gap-3 border-b border-gray-200 pb-5">
              {/* 유형 배지 바로 옆에서 제목이 시작한다. 글처럼 이어지게 둬서, 제목이 길면 다음 줄은 배지 아래부터 채운다 */}
              <div className="text-[20px] leading-[1.45] wrap-anywhere">
                <span
                  className={`mr-2 inline-block rounded-full align-middle border px-2 py-0.5 text-[11px] font-medium ${CATEGORY_COLOR[data.category]}`}
                >
                  {tc(data.category)}
                </span>
                {data.visibility === "PRIVATE" && (
                  <span className="mr-2 inline-block rounded-full align-middle border border-gray-200 bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">
                    {t("private")}
                  </span>
                )}
                {data.hidden && (
                  <span className="mr-2 inline-block rounded-full align-middle border border-red-300 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600">
                    {t("hidden")}
                  </span>
                )}
                <h1 className="inline align-middle font-semibold tracking-[-0.3px] text-gray-900">
                  {data.title || t("untitled")}
                </h1>
              </div>

              {/* 숨긴 글은 작성자 본인만 볼 수 있어, 왜 반응이 막혔는지 알려 준다 */}
              {data.hidden && (
                <p className="rounded-[10px] bg-gray-100 px-3 py-2 text-[12px] leading-relaxed text-gray-600">
                  {t("hiddenNotice")}
                </p>
              )}

              {!!data.tags?.length && (
                <ul className="flex flex-wrap gap-1.5">
                  {data.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full bg-yellow-50 px-2.5 py-1 text-[12px] font-medium text-gray-900"
                    >
                      #{tag}
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[12px] text-gray-400">
                    {authorProfilePath ? (
                      <Link
                        href={authorProfilePath}
                        className="cursor-pointer font-medium text-gray-600 transition-colors hover:text-gray-900 hover:underline hover:underline-offset-2"
                      >
                        {data.authorName}
                      </Link>
                    ) : (
                      <span className="font-medium text-gray-600">
                        {data.authorName}
                      </span>
                    )}{" "}
                    · {t("grade", { grade: data.grade })} ·{" "}
                    {data.part && `${data.part} · `}
                    {data.createdAt.slice(0, 10)}
                  </span>

                  {data.isMine && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          router.push(`/retrospective/write?id=${data.id}`)
                        }
                        className="cursor-pointer rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[12px] font-medium text-gray-500 transition-colors hover:border-yellow-600 hover:text-gray-900"
                      >
                        {t("edit")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsDeleteOpen(true)}
                        disabled={isDeleting}
                        className="cursor-pointer rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[12px] font-medium text-gray-500 transition-colors hover:border-red-300 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isDeleting ? t("deleting") : t("delete")}
                      </button>
                    </>
                  )}

                  {data.teamName && data.projectId !== undefined && (
                    <Link
                      href={`/projects/${data.projectId}`}
                      className="cursor-pointer text-[12px] font-medium text-gray-500 underline decoration-gray-300 underline-offset-2 transition-colors hover:text-gray-900 hover:decoration-yellow-600"
                    >
                      {data.teamName}
                    </Link>
                  )}
                </div>

                <div className="ml-auto flex shrink-0 items-center gap-2">
                  <RetrospectiveLikeButton
                    retrospectiveId={data.id}
                    liked={data.liked ?? false}
                    likeCount={data.likeCount ?? 0}
                    disabled={isExternal || data.hidden}
                    // 작성자는 숫자를 눌러 좋아요한 사람을 본다
                    onShowLikeUsers={
                      data.isMine && (data.likeCount ?? 0) > 0
                        ? () => setIsLikeUsersOpen(true)
                        : undefined
                    }
                  />
                  {data.isMine ? (
                    // 서버가 본인 회고 북마크를 막으므로(cannotBookmarkOwn) 본인 글은 개수만 보여준다.
                    <span className="flex shrink-0 items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[12px] font-medium text-gray-500">
                      <BookmarkIcon filled={false} />
                      <span aria-hidden="true">{data.bookmarkCount}</span>
                      <span className="sr-only">
                        {t("bookmarkCount", { count: data.bookmarkCount })}
                      </span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleBookmark(data.id)}
                      disabled={isBookmarking}
                      aria-pressed={data.isBookmarked}
                      aria-label={
                        data.isBookmarked ? t("unbookmark") : t("bookmark")
                      }
                      className={`flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-all duration-150 enabled:hover:scale-105 enabled:active:brightness-95 disabled:cursor-not-allowed ${
                        data.isBookmarked
                          ? "border-yellow-600 bg-yellow-50 text-gray-900"
                          : "border-gray-200 bg-white text-gray-500 enabled:hover:border-gray-300 enabled:hover:text-gray-700"
                      }`}
                    >
                      <BookmarkIcon filled={data.isBookmarked} />
                      {data.bookmarkCount}
                    </button>
                  )}
                  {isLoggedIn &&
                    !isExternal &&
                    !data.isMine &&
                    data.visibility === "PUBLIC" && (
                      <RetrospectiveReportButton retrospectiveId={data.id} />
                    )}
                </div>
              </div>
            </div>

            {/* 썸네일 — 예전에 본문 이미지 중에서 고른 글은 본문에 이미 나오므로 두 번 그리지 않는다 */}
            {data.thumbnailUrl && !data.content.includes(data.thumbnailUrl) && (
              <div className="animate-fade-in-up mt-6">
                <RetrospectiveThumbnail
                  key={data.thumbnailUrl}
                  src={data.thumbnailUrl}
                />
              </div>
            )}

            {/* 본문 */}
            <div
              className="animate-fade-in-up mt-6"
              style={{ animationDelay: "40ms" }}
            >
              {/* 공용 Markdown은 13px 기준이라, 본문을 읽는 상세 화면에서는 글자·제목·간격을 키운다 */}
              <Markdown
                content={data.content}
                className="text-[16px] leading-[1.8]! text-gray-800 [&_code]:text-[14px] [&_h1]:text-[24px] [&_h2]:text-[20px] [&_h3]:text-[17px] [&_li]:my-1 [&_p]:my-3 [&_pre]:text-[14px]"
              />
            </div>

            {/* 관련 작업 */}
            {data.relatedWorks.length > 0 && (
              <div
                className="animate-fade-in-up mt-8"
                style={{ animationDelay: "80ms" }}
              >
                <h2 className="text-[14px] font-semibold text-gray-900">
                  {t("relatedWork")}
                </h2>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {data.relatedWorks.map((work) => (
                    <li
                      key={`${work.type}-${work.number}`}
                      className="w-full sm:w-[260px]"
                    >
                      <RelatedWorkCard work={work} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 댓글 — 숨긴 글은 작성자에게도 댓글 API가 404라 그리지 않는다 */}
            {!isExternal && !data.hidden && (
              <div
                className="animate-fade-in-up mt-8 border-t border-gray-200 pt-5"
                style={{ animationDelay: "120ms" }}
              >
                <RetrospectiveCommentSection
                  retrospectiveId={data.id}
                  commentCount={data.commentCount}
                />
              </div>
            )}

            {isDeleteOpen && (
              <ConfirmModal
                title={t("deleteConfirm")}
                description={t("deleteConfirmDescription")}
                confirmLabel={isDeleting ? t("deleting") : t("delete")}
                cancelLabel={t("cancel")}
                tone="danger"
                isPending={isDeleting}
                onConfirm={() => handleDelete(data.id)}
                onClose={() => setIsDeleteOpen(false)}
              />
            )}

            {isLikeUsersOpen && (
              <RetrospectiveLikeUsersModal
                retrospectiveId={data.id}
                onClose={() => setIsLikeUsersOpen(false)}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-3.5 w-3.5"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 4h12v16l-6-4-6 4V4z" />
    </svg>
  );
}
