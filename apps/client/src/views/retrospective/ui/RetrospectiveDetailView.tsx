"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Chevron, Markdown } from "@repo/ui";

import { useAuthSession } from "@/entities/auth";
import {
  CATEGORY_COLOR,
  getAuthorProfileHref,
  useDeleteRetrospective,
  useGetRetrospectiveDetail,
  useToggleBookmark,
} from "@/entities/retrospective";
import { RetrospectiveLikeButton } from "@/features/retrospective-like";
import { RetrospectiveCommentSection } from "@/widgets/retrospective-comment";
import RelatedWorkCard from "@/widgets/retrospective/ui/RelatedWorkCard";

interface RetrospectiveDetailViewProps {
  id: number;
}

export default function RetrospectiveDetailView({
  id,
}: RetrospectiveDetailViewProps) {
  const t = useTranslations("retrospective.detail");
  const tc = useTranslations("retrospective.category");
  const router = useRouter();
  // 외부 사용자는 반응 API가 403이라 좋아요는 개수만 보여주고 댓글 영역은 그리지 않는다
  const { isExternal } = useAuthSession();
  const { data, isLoading } = useGetRetrospectiveDetail(id);
  const { mutate: toggleBookmark, isPending: isBookmarking } =
    useToggleBookmark();
  const { mutate: deleteRetrospective, isPending: isDeleting } =
    useDeleteRetrospective();

  const handleDelete = (id: number) => {
    if (
      !window.confirm(
        t("deleteConfirm"),
      )
    ) {
      return;
    }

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
              className="cursor-pointer text-[13px] font-medium text-yellow-700 underline underline-offset-2 hover:text-yellow-800"
            >
              {t("backToList")}
            </Link>
          </div>
        ) : (
          <>
            {/* 헤더 */}
            <div className="animate-fade-in-up mt-4 flex flex-col gap-3 border-b border-gray-200 pb-5">
              <div className="flex items-center gap-1.5">
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${CATEGORY_COLOR[data.category]}`}
                >
                  {tc(data.category)}
                </span>
                {data.visibility === "PRIVATE" && (
                  <span className="shrink-0 rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">
                    {t("private")}
                  </span>
                )}
              </div>

              <h1 className="text-[20px] font-semibold tracking-[-0.3px] text-gray-900">
                {data.title || t("untitled")}
              </h1>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[12px] text-gray-400">
                    <AuthorName
                      name={data.authorName}
                      href={getAuthorProfileHref(data)}
                    />{" "}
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
                        className="cursor-pointer rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[12px] font-medium text-gray-500 transition-colors hover:border-yellow-600 hover:text-yellow-700"
                      >
                        {t("edit")}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(data.id)}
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
                      className="cursor-pointer text-[12px] font-medium text-gray-500 underline decoration-gray-300 underline-offset-2 transition-colors hover:text-yellow-700 hover:decoration-yellow-600"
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
                    disabled={isExternal}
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
                          ? "border-yellow-600 bg-yellow-50 text-yellow-700"
                          : "border-gray-200 bg-white text-gray-500 enabled:hover:border-gray-300 enabled:hover:text-gray-700"
                      }`}
                    >
                      <BookmarkIcon filled={data.isBookmarked} />
                      {data.bookmarkCount}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 본문 */}
            <div
              className="animate-fade-in-up mt-6"
              style={{ animationDelay: "40ms" }}
            >
              <Markdown content={data.content} className="text-[14px]" />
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

            {/* 댓글 */}
            {!isExternal && (
              <div
                className="animate-fade-in-up mt-10 border-t border-gray-200 pt-6"
                style={{ animationDelay: "120ms" }}
              >
                <RetrospectiveCommentSection
                  retrospectiveId={data.id}
                  commentCount={data.commentCount}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function AuthorName({ name, href }: { name: string; href: string | null }) {
  if (!href) return <>{name}</>;
  return (
    <Link
      href={href}
      className="cursor-pointer font-medium text-gray-600 transition-colors hover:text-yellow-700 hover:underline"
    >
      {name}
    </Link>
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
