/** @type {import('next').NextConfig} */
export default {
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: '26mb' } },
  outputFileTracingRoot: process.cwd(),
};
