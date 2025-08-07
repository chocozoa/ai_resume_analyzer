import React, { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';

// Question 인터페이스 정의
interface Question {
    id: string;
    title: string;
    content: string;
    improvedContent?: string;
    original?: Array<{
        content: string;
        timestamp: string;
    }>;
    ai?: Array<{
        content: string;
        timestamp: string;
    }>;
    analysis?: {
        structure?: string[];
        keywords?: string[];
        tone?: string;
        improvement?: string[];
    };
    oneLineAnswer?: string;
    matchedActivity?: string[];
    style?: {
        tone?: string;
        vocabulary?: string[];
        expressions?: string[];
    };
    questionPurpose?: string;
}

// 개선된 답변을 구조별로 보여주고 편집하는 컴포넌트
const StructuredEditor = ({
    question,
    isEditing = false,
    onContentChange,
}: {
    question: Question;
    isEditing?: boolean;
    onContentChange?: (content: string) => void;
}) => {
    // 구조별 내용을 저장할 상태
    const [structuredContent, setStructuredContent] = useState<{ [key: string]: string }>({});
    // 활성화된 구조 섹션
    const [activeSection, setActiveSection] = useState<string | null>(null);
    // 전체 내용 편집 모드
    const [isFullEdit, setIsFullEdit] = useState(true);
    // 전체 내용
    const [fullContent, setFullContent] = useState(question.improvedContent || question.content || '');

    // 구조가 없는 경우 전체 내용으로 대체
    const hasStructure = question.analysis?.structure && question.analysis.structure.length > 0;

    // 초기 로드 시 내용을 구조별로 분리
    useEffect(() => {
        // 새 질문이 선택되면 활성 섹션 초기화
        setActiveSection(null);

        if (!hasStructure) {
            setFullContent(question.improvedContent || question.content || '');
            return;
        }

        const content = question.improvedContent || question.content || '';
        const structureTitles = question.analysis?.structure || [];

        // 내용을 구조별로 분리하는 간단한 휴리스틱 함수
        const splitContentToStructure = (content: string, structures: string[]) => {
            // 구조가 없으면 그대로 반환
            if (!structures.length) return { default: content };

            // 긴 콘텐츠를 구조의 개수에 맞게 대략적으로 분할
            const paragraphs = content.split('\n\n');
            const result: { [key: string]: string } = {};

            // 문단 수가 구조 수보다 적으면 가능한 한 균등하게 분배
            if (paragraphs.length <= structures.length) {
                structures.forEach((title, idx) => {
                    result[title] = paragraphs[idx] || '';
                });
            } else {
                // 문단 수가 더 많으면 구조별로 문단 할당
                const paragraphsPerStructure = Math.ceil(paragraphs.length / structures.length);
                structures.forEach((title, idx) => {
                    const start = idx * paragraphsPerStructure;
                    const end = Math.min(start + paragraphsPerStructure, paragraphs.length);
                    result[title] = paragraphs.slice(start, end).join('\n\n');
                });
            }

            return result;
        };

        const structuredSections = splitContentToStructure(content, structureTitles);
        setStructuredContent(structuredSections);

        // 첫 번째 섹션을 활성화
        if (structureTitles.length > 0) {
            setActiveSection(structureTitles[0]);
        }
    }, [question.id, question.improvedContent, question.content, question.analysis?.structure, hasStructure]);

    // 구조별 내용 변경 핸들러
    const handleSectionChange = (section: string, newContent: string) => {
        const updatedContent = {
            ...structuredContent,
            [section]: newContent,
        };
        setStructuredContent(updatedContent);

        // 전체 내용 업데이트 및 부모 컴포넌트에 알림
        const fullText = Object.values(updatedContent).join('\n\n');
        setFullContent(fullText);
        if (onContentChange) {
            onContentChange(fullText);
        }
    };

    // 전체 내용 변경 핸들러
    const handleFullContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newContent = e.target.value;
        setFullContent(newContent);
        if (onContentChange) {
            onContentChange(newContent);
        }
    };

    // 전체 편집 모드와 구조 편집 모드 전환
    const toggleEditMode = () => {
        setIsFullEdit(!isFullEdit);
    };

    if (!hasStructure || isFullEdit) {
        // 구조가 없거나 전체 편집 모드인 경우
        return (
            <div className="space-y-4">
                {/* {hasStructure && (
                    <div className="flex justify-end">
                        <button
                            onClick={toggleEditMode}
                            className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md"
                        >
                            {isFullEdit ? '구조별 편집' : '전체 편집'}
                        </button>
                    </div>
                )} */}

                {isEditing ? (
                    <Textarea
                        value={fullContent}
                        onChange={handleFullContentChange}
                        autoHeight
                        className="w-full resize-none"
                        placeholder="내용을 입력하세요..."
                    />
                ) : (
                    <div className="bg-gray-50 p-5 rounded-md min-h-[400px] whitespace-pre-wrap text-base leading-relaxed text-gray-700">
                        {fullContent || '아직 AI 분석이 이루어지지 않았습니다. "AI로 다시 작성" 버튼을 클릭하세요.'}
                    </div>
                )}
            </div>
        );
    }

    // 구조별 편집 모드
    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div className="text-sm font-medium text-gray-700">구조별 편집 모드</div>
                <button
                    onClick={toggleEditMode}
                    className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md"
                >
                    전체 편집
                </button>
            </div>

            <div className="flex">
                {/* 좌측: 구조 탭 메뉴 */}
                <div className="w-1/4 border-r border-gray-200 pr-4">
                    <div className="space-y-1">
                        {question.analysis?.structure?.map((section: string, index: number) => (
                            <button
                                key={index}
                                onClick={() => setActiveSection(section)}
                                className={`w-full text-left px-3 py-2 rounded text-sm ${
                                    activeSection === section
                                        ? 'bg-blue-100 text-blue-700 font-medium'
                                        : 'hover:bg-gray-100 text-gray-700'
                                }`}
                            >
                                {section}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 우측: 선택된 구조 내용 */}
                <div className="w-3/4 pl-4">
                    <div className="mb-2">
                        <h3 className="font-medium text-gray-800">{activeSection}</h3>
                    </div>

                    {isEditing ? (
                        <Textarea
                            value={structuredContent[activeSection || ''] || ''}
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                                handleSectionChange(activeSection || '', e.target.value)
                            }
                            autoHeight
                            className="w-full resize-none"
                            placeholder={`${activeSection} 내용을 입력하세요...`}
                        />
                    ) : (
                        <div className="bg-gray-50 p-5 rounded-md min-h-[350px] whitespace-pre-wrap text-base leading-relaxed text-gray-700">
                            {structuredContent[activeSection || ''] || '이 섹션에 내용이 없습니다.'}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StructuredEditor;
