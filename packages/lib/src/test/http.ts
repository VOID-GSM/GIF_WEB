import { HttpResponse, type JsonBodyType } from "msw";

// apiClient 는 withCredentials 요청을 보내고, jsdom 은 실제 브라우저처럼 CORS 를 검사한다.
// 운영 API 서버와 같은 CORS 헤더를 붙여야 응답이 차단되지 않는다.
// (헤더를 빼면 Network Error 가 나므로, 서버 CORS 설정이 깨졌을 때의 동작도 재현할 수 있다.)
const corsHeaders = () => ({
  "Access-Control-Allow-Origin": window.location.origin,
  "Access-Control-Allow-Credentials": "true",
});

export const apiJson = (body: JsonBodyType, status = 200) =>
  HttpResponse.json(body, { status, headers: corsHeaders() });

export const apiStatus = (status: number) =>
  new HttpResponse(null, { status, headers: corsHeaders() });
