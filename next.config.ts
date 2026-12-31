import type { NextConfig } from "next";

const config: NextConfig = {
  async headers() {
    // Everything in /a/ and /i/ is named by its content, so it never changes.
    return [{ source: "/frames/:project/:kind(a|i)/:file", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
};
export default config;
