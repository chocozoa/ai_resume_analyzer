/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    images: {
      domains: ['placehold.co'],
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'placehold.co',
          port: '',
          pathname: '/**',
        },
        {
          protocol: 'https',
          hostname: 'github.com',
          port: '',
          pathname: '/**',
        },
      ],
    },
    // 서버 컴포넌트 지원
    experimental: {
      serverActions: true,
    },
    // 환경 변수 설정
    env: {
      BACKEND_API_URL: process.env.BACKEND_API_URL || 'http://localhost:8000',
    },
  
    // ⛔️ TypeScript 빌드 에러 무시
    typescript: {
      ignoreBuildErrors: true,
    },
  
    // ⛔️ ESLint 에러 무시
    eslint: {
      ignoreDuringBuilds: true,
    },
  };
  
  export default nextConfig;
  