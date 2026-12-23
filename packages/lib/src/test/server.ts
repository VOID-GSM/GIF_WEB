import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

// Authorization 헤더가 붙은 요청은 브라우저가 CORS preflight(OPTIONS)를 먼저 보낸다.
// 운영 API 서버처럼 preflight 를 허용해 두고, 실제 응답은 각 테스트가 server.use(...) 로 정의한다.
// (초기 핸들러라 server.resetHandlers() 후에도 유지된다.)
const corsPreflight = http.options("*", () =>
  new HttpResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": window.location.origin,
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
    },
  }),
);

export const server = setupServer(corsPreflight);
