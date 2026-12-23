import { getCookieValue } from "@repo/lib";
import type {
  PostFormSubmitRequest,
  PatchFormSubmitRequest,
  DeleteFormUploadParams,
  GetFormMySubmitParams,
  GetFormMySubmitResponse,
  PostFormUploadResponse,
  GetFormDetailResponse,
  FormSubmissionItem,
  PatchDeadlineComplianceRequest,
} from "../model/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

async function fetchWithAuth<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  if (!BASE_URL) throw new Error("NEXT_PUBLIC_API_URL is not set");
  const token = getCookieValue("access_token");
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options?.headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    console.error(`[API ${res.status}] ${options?.method ?? "GET"} ${endpoint}`, errBody);
    throw new Error(`API Error: ${res.status}`);
  }
  const text = await res.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}

export const getFormDetail = async (
  formId: number,
): Promise<GetFormDetailResponse> => {
  return fetchWithAuth<GetFormDetailResponse>(`/api/form/${formId}`);
};

export const getFormMySubmit = async (
  params: GetFormMySubmitParams,
): Promise<GetFormMySubmitResponse> => {
  return fetchWithAuth<GetFormMySubmitResponse>(
    `/api/form/my-submit?formId=${params.formId}&projectId=${params.projectId}`,
  );
};

export const postFormSubmit = async (body: PostFormSubmitRequest) => {
  return fetchWithAuth<number>(`/api/form/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
};

export const patchFormSubmit = async (body: PatchFormSubmitRequest) => {
  return fetchWithAuth(`/api/form/submit?submitId=${body.submitId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
};

export const postFormUpload = async ({
  formData,
  fieldId,
  submitId,
}: {
  formData: FormData;
  fieldId: number;
  submitId: number; // optional → 필수로 변경
}): Promise<PostFormUploadResponse> => {
  const params = new URLSearchParams({
    fieldId: String(fieldId),
    submitId: String(submitId), // 항상 포함
  });
  return fetchWithAuth<PostFormUploadResponse>(
    `/api/form/upload?${params.toString()}`,
    { method: "POST", body: formData },
  );
};

export const deleteFormUpload = async (params: DeleteFormUploadParams) => {
  return fetchWithAuth(
    `/api/form/upload?fieldId=${params.fieldId}&submitId=${params.submitId}`, // submitId 추가
    { method: "DELETE" },
  );
};

// GET /api/form/admin/submit?formId= — 양식별 전체 팀 제출 목록 (선생님·학생회 전용)
export const getFormSubmissions = async (
  formId: number,
): Promise<FormSubmissionItem[]> => {
  return fetchWithAuth<FormSubmissionItem[]>(
    `/api/form/admin/submit?formId=${formId}`,
  );
};

// PATCH /api/form/admin/submit/{submitId}/deadline-compliance — 마감 준수 여부 변경
// 학생회는 자기 팀 제출을 바꿀 수 없다(403).
export const patchDeadlineCompliance = async ({
  submitId,
  deadlineComplied,
}: PatchDeadlineComplianceRequest) => {
  return fetchWithAuth(
    `/api/form/admin/submit/${submitId}/deadline-compliance`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deadlineComplied }),
    },
  );
};

export const downloadFile = async (fileUrl: string): Promise<Blob> => {
  const token = getCookieValue("access_token");
  const res = await fetch(fileUrl, {
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error(`Download failed: ${res.status}`);
  return res.blob();
};
