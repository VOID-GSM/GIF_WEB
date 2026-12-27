import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/shared/i18n/request.ts");

const nextConfig: NextConfig = {
  // Docker 런타임 이미지에 서버 실행에 필요한 파일만 담기 위해 standalone 빌드를 사용한다.
  output: "standalone",
  // 모노레포 루트부터 트레이싱해야 packages/* 와 루트 node_modules 의존성이 결과물에 포함된다.
  outputFileTracingRoot: path.join(__dirname, "../../"),
  transpilePackages: ["@repo/ui", "@repo/i18n"],
  // 재학생 포지션 선택(/signup)은 없어졌다. 열어 둔 탭·북마크가 404 가 되지 않게 홈으로 보낸다.
  // /signup/terms(재학생 약관)·/signup/external(외부 사용자 가입)은 계속 쓰므로 정확히 이 경로만 넘긴다.
  async redirects() {
    return [{ source: "/signup", destination: "/", permanent: false }];
  },
};

export default withNextIntl(nextConfig);
