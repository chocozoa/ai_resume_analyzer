# 레퍼런스 기반 AI 문서 편집기

## 프로젝트 개요

이 프로젝트는 레퍼런스 문서를 기반으로 사용자의 문서를 AI 기술을 활용하여 개선하고 편집할 수 있는 웹 애플리케이션입니다. 초기 단계에서는 자기소개서 작성 도메인에 집중하여, 취업 준비생들이 합격한 자기소개서의 스타일과 구조를 참고하여 자신의 자기소개서를 향상시킬 수 있도록 지원합니다.

## 주요 기능

1. **합격 자소서 스타일로 내 자소서 다시 쓰기**

    - 합격 자소서 크롤링 및 분석
    - 합격 자소서와 내 자소서의 질문/내용 구분
    - 합격 자소서 스타일 파악
    - 질문 의도 분석
    - 내 자소서 활동 정리 및 문항별 할당
    - 핵심 답변 추출 및 구조화
    - 합격 자소서 스타일로 새로운 글 구성

2. **내용 보충을 통한 자소서 편집 기능**
    - 기존 자소서 내용 수정 및 보충
    - 문항별 자소서 재생성
    - 반복적인 편집 및 개선

## 기술 스택

-   **프론트엔드**: Next.js 15, TypeScript, Tailwind CSS, Framer Motion
-   **상태 관리**: Zustand, SWR
-   **백엔드**: Python (FastAPI)
-   **배포**: Vercel

## 프로젝트 구조

```
/frontend
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── main/          # 메인 페이지
│   │   ├── upload/        # 업로드 페이지
│   │   ├── editor/        # 에디터 페이지
│   │   └── api/           # API 라우트 및 클라이언트
│   ├── components/        # 재사용 가능한 컴포넌트
│   │   └── layout/        # 레이아웃 관련 컴포넌트
│   ├── contexts/          # React Context
│   ├── lib/               # 유틸리티 함수
│   └── styles/            # 글로벌 스타일
└── public/                # 정적 파일
```

## 설치 및 실행 방법

### 요구 사항

-   Node.js 18.17.0 이상
-   npm 또는 yarn

### 설치

```bash
# 프로젝트 클론
git clone [repository-url]
cd linkareer/frontend

# 의존성 설치
npm install
# 또는
yarn install
```

### 개발 서버 실행

```bash
npm run dev
# 또는
yarn dev
```

### 빌드

```bash
npm run build
# 또는
yarn build
```

## 페이지 구성

1. **/main**: 서비스 소개 및 주요 기능 하이라이트
2. **/upload**: 참고할 합격 자소서 URL 입력과 자신의 자소서 업로드 기능
3. **/editor**: 원본 자소서와 편집된 자소서 비교 및 수정 기능

## 백엔드 API 연동

백엔드 API는 `frontend/src/app/api/config.ts`를 통해 관리됩니다. 개발 환경에서는 `localhost:8000`을 기본 URL로 사용하며, 환경 변수 `NEXT_PUBLIC_API_URL`을 통해 설정할 수 있습니다.

## 기여 방법

1. 프로젝트를 포크합니다.
2. 새로운 기능 브랜치를 생성합니다. (`git checkout -b feature/amazing-feature`)
3. 변경 사항을 커밋합니다. (`git commit -m 'Add some amazing feature'`)
4. 브랜치에 푸시합니다. (`git push origin feature/amazing-feature`)
5. Pull Request를 작성합니다.
