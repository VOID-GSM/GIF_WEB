import FormEditView from "@/views/form-edit/ui/FormEditView";

type PageProps = {
  params: Promise<{ formId: string }>;
  searchParams: Promise<{ retry?: string }>;
};

export default async function Page({ params, searchParams }: PageProps) {
  const { formId } = await params;
  // 제출 직후 파일 업로드가 실패해 넘어온 경우 — 편집 모드로 바로 연다.
  const { retry } = await searchParams;

  return <FormEditView formId={Number(formId)} startEditing={retry === "1"} />;
}
