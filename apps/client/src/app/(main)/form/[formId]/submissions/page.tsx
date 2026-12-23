import FormSubmissionsView from "@/views/form-submissions/ui/FormSubmissionsView";

type PageProps = { params: Promise<{ formId: string }> };

export default async function Page({ params }: PageProps) {
  const { formId } = await params;

  return <FormSubmissionsView formId={Number(formId)} />;
}
