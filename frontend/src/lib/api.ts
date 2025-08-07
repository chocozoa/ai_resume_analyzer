/**
 * 백엔드 API와 통신하기 위한 헬퍼 함수
 */

// 백엔드 서버 URL
const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:8000';

/**
 * 자기소개서 분석 API 호출
 * @param passedUrl 합격 자소서 URL
 * @param myResumeFile 내 자소서 파일
 * @returns 분석 결과 데이터
 */
export async function analyzeResume(passedUrl: string, myResumeFile: File) {
    const formData = new FormData();
    formData.append('passedUrl', passedUrl);
    formData.append('myResumeFile', myResumeFile);

    const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        throw new Error('자기소개서 분석 중 오류가 발생했습니다.');
    }

    return response.json();
}

/**
 * 자기소개서 재분석 API 호출
 * @param myAnswer 내 자소서 답변
 * @param passedAnswer 합격 자소서 답변
 * @returns 재분석 결과 데이터
 */
export async function retryAnalysis(myAnswer: string, passedAnswer: string) {
    const response = await fetch('/api/retry', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            myAnswer,
            passedAnswer,
        }),
    });

    if (!response.ok) {
        throw new Error('자기소개서 재분석 중 오류가 발생했습니다.');
    }

    return response.json();
}

/**
 * 텍스트를 파일로 변환
 * @param text 텍스트 내용
 * @param filename 파일명
 * @returns File 객체
 */
export function textToFile(text: string, filename: string = 'resume.txt'): File {
    const blob = new Blob([text], { type: 'text/plain' });
    return new File([blob], filename, { type: 'text/plain' });
}
