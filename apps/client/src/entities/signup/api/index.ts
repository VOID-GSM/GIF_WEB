import { apiClient } from "@repo/lib";

import type {
  PostExternalProfileRequest,
  PostExternalProfileResponse,
  PostTermsAgreementRequest,
  PostTermsAgreementResponse,
} from "../model/types";

export const postTermsAgreement = (body: PostTermsAgreementRequest) =>
  apiClient.post<PostTermsAgreementResponse>("/api/auth/terms", body);

export const postExternalProfile = (body: PostExternalProfileRequest) =>
  apiClient.post<PostExternalProfileResponse>(
    "/api/auth/external/profile",
    body,
  );
