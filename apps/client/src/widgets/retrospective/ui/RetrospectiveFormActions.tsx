import { useTranslations } from "next-intl";
interface RetrospectiveFormActionsProps {
  onSaveDraft: () => void;
  isSavingDraft: boolean;
  onSubmit: () => void;
  isSubmitting: boolean;
  isEditing?: boolean;
  /** 이미지 업로드 중처럼 저장하면 안 되는 동안 두 버튼을 모두 막는다 */
  disabled?: boolean;
}

export default function RetrospectiveFormActions({
  onSaveDraft,
  isSavingDraft,
  onSubmit,
  isSubmitting,
  isEditing = false,
  disabled = false,
}: RetrospectiveFormActionsProps) {
  const t = useTranslations("retrospective.form");
  return (
    <div className="mt-6 flex justify-end gap-2 border-t border-gray-200 pt-4">
      <button
        type="button"
        onClick={onSaveDraft}
        disabled={disabled || isSavingDraft}
        className="cursor-pointer rounded-[10px] border border-gray-200 px-4 py-2 text-[13px] font-medium text-gray-600 transition-all duration-150 hover:border-gray-300 hover:text-gray-800 active:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {t("saveDraft")}
      </button>
      <button
        type="button"
        onClick={onSubmit}
        disabled={disabled || isSubmitting}
        className="cursor-pointer rounded-[10px] bg-yellow-600 px-4 py-2 text-[13px] font-medium text-gray-900 transition-all duration-150 hover:-translate-y-0.5 hover:bg-yellow-700 hover:shadow active:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
      >
        {isEditing ? t("update") : t("create")}
      </button>
    </div>
  );
}
