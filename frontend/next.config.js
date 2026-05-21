/** @type {import('next').NextConfig} */
// 若本机 8000 被旧进程占用，可启动后端到其他端口并设置：
// PowerShell: $env:BACKEND_API_ORIGIN='http://localhost:8002'; npm run dev
const backendOrigin = (process.env.BACKEND_API_ORIGIN || 'http://localhost:8000').replace(
  /\/$/,
  ''
);

const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: '/about', destination: '/', permanent: false }];
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
