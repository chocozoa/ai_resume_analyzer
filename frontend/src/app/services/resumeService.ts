/**
 * 자기소개서 관련 API 서비스
 */

/**
 * 분석 결과 타입 정의
 */
export interface AnalysisResult {
    question: string;
    answer: string;
    purpose: string;
    oneLineAnswer: string;
    structureList: string[];
    matchedActivityList: {
        title: string;
        활동_내용: string;
    }[];
    rewritedResume: string;
    styledRewritedResume: string;
}

/**
 * API 응답 타입 정의
 */
export interface ApiResponse {
    result: AnalysisResult[];
    passedAnswer: {
        question: string;
        answer: string;
    }[];
}

/**
 * 자기소개서 분석 요청
 * @param passedUrl 합격 자기소개서 URL
 * @param myResumeFile 사용자의 자기소개서 파일
 * @returns 분석 결과
 */
export async function analyzeResume(passedUrl: string, myResumeFile: File): Promise<ApiResponse> {
    try {
        const formData = new FormData();
        formData.append('passedUrl', passedUrl);
        formData.append('myResumeFile', myResumeFile);

        const response = await fetch('/api/analyze', {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || '자기소개서 분석 중 오류가 발생했습니다.');
        }

        return await response.json();
    } catch (error) {
        console.error('자기소개서 분석 요청 실패:', error);
        throw error;
    }
}

/**
 * 자기소개서 재작성 요청
 * @param myAnswer 재작성할 자기소개서 답변 데이터
 * @param passedAnswer 합격 자기소개서 답변 데이터
 * @returns 재작성 결과
 */
export async function retryResume(myAnswer: any, passedAnswer: any): Promise<ApiResponse> {
    try {
        const formData = new FormData();
        formData.append('myAnswer', typeof myAnswer === 'string' ? myAnswer : JSON.stringify(myAnswer));
        formData.append('passedAnswer', typeof passedAnswer === 'string' ? passedAnswer : JSON.stringify(passedAnswer));

        const response = await fetch('/api/retry', {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || '자기소개서 재작성 중 오류가 발생했습니다.');
        }

        return await response.json();
    } catch (error) {
        console.error('자기소개서 재작성 요청 실패:', error);
        throw error;
    }
}

/**
 * 로컬 스토리지에 분석 결과 저장
 * @param result 저장할 분석 결과
 */
export function saveAnalysisResult(result: ApiResponse): void {
    try {
        localStorage.setItem('resumeAnalysisResult', JSON.stringify(result));
    } catch (error) {
        console.error('분석 결과 저장 실패:', error);
    }
}

/**
 * 로컬 스토리지에서 분석 결과 불러오기
 * @returns 저장된 분석 결과 또는 null
 */
export function getAnalysisResult(): ApiResponse | null {
    try {
        const savedResult = localStorage.getItem('resumeAnalysisResult');
        if (!savedResult) return null;
        return JSON.parse(savedResult);
    } catch (error) {
        console.error('분석 결과 불러오기 실패:', error);
        return null;
    }
}

/**
 * 로컬 스토리지에서 분석 결과 삭제
 */
export function clearAnalysisResult(): void {
    try {
        localStorage.removeItem('resumeAnalysisResult');
    } catch (error) {
        console.error('분석 결과 삭제 실패:', error);
    }
}

/**
 * FormData를 객체로 변환 (디버깅용)
 * @param formData 변환할 FormData 객체
 * @returns 변환된 일반 객체
 */
export function formDataToObject(formData: FormData): Record<string, any> {
    const object: Record<string, any> = {};
    formData.forEach((value, key) => {
        // 파일 객체의 경우 파일명만 저장
        if (value instanceof File) {
            object[key] = {
                name: value.name,
                type: value.type,
                size: value.size,
            };
        } else {
            object[key] = value;
        }
    });
    return object;
}
