/**
 * API 관련 설정 파일
 */

// 백엔드 API URL
export const BACKEND_URL = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

// API 엔드포인트
export const API_ENDPOINTS = {
    ANALYZE: '/analyze',
    RETRY: '/retry',
};

// 백엔드 전체 URL 생성 함수
export function getBackendUrl(endpoint: string): string {
    return `${BACKEND_URL}${endpoint}`;
}
