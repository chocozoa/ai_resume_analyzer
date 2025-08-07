import { NextRequest, NextResponse } from 'next/server';

// 백엔드 API URL
const BACKEND_URL = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

/**
 * 자기소개서 분석 API 엔드포인트
 *
 * @param request POST 요청 객체
 * @returns 분석 결과 응답
 */
export async function POST(request: NextRequest) {
    try {
        // formData에서 파일과 URL 추출
        const formData = await request.formData();
        const passedUrl = formData.get('passedUrl') as string;
        const myResumeFile = formData.get('myResumeFile') as File;

        // 유효성 검사
        if (!passedUrl) {
            return NextResponse.json({ error: '합격 자기소개서 URL이 제공되지 않았습니다.' }, { status: 400 });
        }

        if (!myResumeFile) {
            return NextResponse.json({ error: '자기소개서 파일이 제공되지 않았습니다.' }, { status: 400 });
        }

        // 백엔드로 전달할 FormData 생성
        const backendFormData = new FormData();
        backendFormData.append('passedUrl', passedUrl);
        backendFormData.append('myResumeFile', myResumeFile);

        // 타임아웃 컨트롤러 설정 (5분)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 300000); // 5분 (300,000ms)

        try {
            // 백엔드 API 호출
            const response = await fetch(`${BACKEND_URL}/analyze`, {
                method: 'POST',
                body: backendFormData,
                signal: controller.signal,
                // Next.js 서버에서 fetch를 수행할 때는 headers를 명시적으로 설정할 필요가 없음
            });

            // 성공하면 타임아웃 해제
            clearTimeout(timeoutId);

            // 백엔드 응답 처리
            if (!response.ok) {
                const errorData = await response.json();
                return NextResponse.json(
                    { error: errorData.detail || '자기소개서 분석 중 오류가 발생했습니다.' },
                    { status: response.status }
                );
            }

            // 백엔드 응답 데이터
            const responseData = await response.json();

            // 클라이언트에게 응답 반환
            return NextResponse.json(responseData);
        } catch (fetchError) {
            // 타임아웃 해제
            clearTimeout(timeoutId);

            // 타임아웃 에러인지 확인
            if (fetchError instanceof Error && fetchError.name === 'AbortError') {
                console.error('백엔드 API 호출 타임아웃:', fetchError);
                return NextResponse.json(
                    { error: '요청 처리 시간이 초과되었습니다. 잠시 후 다시 시도해주세요.' },
                    { status: 408 }
                );
            }

            // 기타 fetch 에러
            throw fetchError;
        }
    } catch (error) {
        console.error('자기소개서 분석 처리 중 오류:', error);

        // 오류 응답
        return NextResponse.json({ error: '자기소개서 분석 요청을 처리하는 중 오류가 발생했습니다.' }, { status: 500 });
    }
}
