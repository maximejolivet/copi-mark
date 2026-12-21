/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pure static site: `next build` writes out/, and all processing runs in the browser.
  output: "export",
  // Hides the dev-only "Next.js … (webpack)" badge in `next dev`.
  devIndicators: false,
};

export default nextConfig;
