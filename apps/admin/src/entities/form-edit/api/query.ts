import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateForm } from "./index";
import type { UpdateFormRequest } from "../model/type";

export const useUpdateForm = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      formId,
      body,
    }: {
      formId: number;
      body: UpdateFormRequest;
    }) => updateForm(formId, body),
    onSuccess: (_, { formId }) => {
      queryClient.invalidateQueries({ queryKey: ["form", "list"] });
      // 저장 전 상세 캐시가 남아 있으면 다시 수정할 때 이미 삭제된 항목 ID를 보내게 된다.
      queryClient.invalidateQueries({ queryKey: ["form", "by-id", formId] });
    },
  });
};
