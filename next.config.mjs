/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/redoubt',
  assetPrefix: '/redoubt/',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
