import type { NextConfig } from "next";

const config: NextConfig = {
  async headers() {
    // Everything in /a/ is named by its content, so it never changes.
    return [{ source: "/frames/:project/a/:file", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
};
export default config;
