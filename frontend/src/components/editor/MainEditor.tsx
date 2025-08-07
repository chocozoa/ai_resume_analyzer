'use client';

import { Question } from '@/lib/store';
import { useEffect, useState } from 'react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';

interface MainEditorProps {
    selectedQuestion: Question | null;
    onSave: (content: string) => void;
    onRetryAI: () => void;
}

export default function MainEditor({ selectedQuestion, onSave, onRetryAI }: MainEditorProps) {
    const [content, setContent] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (selectedQuestion) {
            console.log('📝 선택된 질문 데이터:', {
                id: selectedQuestion.id,
                title: selectedQuestion.title,
                content: selectedQuestion.content,
                improvedContent: selectedQuestion.improvedContent,
                analysis: selectedQuestion.analysis,
            });
            setContent(selectedQuestion.content || '');
            setIsEditing(false);
        }
    }, [selectedQuestion]);

    const handleSave = () => {
        console.log('💾 답변 저장 시도:', content);
        onSave(content);
        setIsEditing(false);
    };

    if (!selectedQuestion) {
        console.log('⚠️ 선택된 질문 없음');
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-gray-500">왼쪽에서 질문을 선택해주세요.</div>
            </div>
        );
    }

    return (
        <div className="flex-1 bg-white rounded-[20px] shadow-[0px_5px_15px_0px_rgba(0,0,0,0.04)] outline outline-1 outline-gray-50 p-8">
            {/* 질문 제목 */}
            <div className="pb-6 border-b border-gray-200">
                <h1 className="text-neutral-800 text-2xl font-bold">{selectedQuestion.title}</h1>
            </div>

            {/* 에디터 영역 */}
            <div className="mt-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-neutral-800 text-lg font-bold">내 답변</h2>
                    <div className="flex gap-2">
                        {isEditing ? (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        console.log('✏️ 편집 취소');
                                        setContent(selectedQuestion.content || '');
                                        setIsEditing(false);
                                    }}
                                >
                                    취소
                                </Button>
                                <Button onClick={handleSave}>저장</Button>
                            </>
                        ) : (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        console.log('✏️ 편집 시작');
                                        setIsEditing(true);
                                    }}
                                >
                                    편집
                                </Button>
                                <Button
                                    onClick={() => {
                                        console.log('🤖 AI 재분석 요청');
                                        onRetryAI();
                                    }}
                                >
                                    AI 재분석
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {isEditing ? (
                    <Textarea
                        value={content}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                            console.log('✍️ 답변 내용 변경:', e.target.value.length, '자');
                            setContent(e.target.value);
                        }}
                        className="min-h-[400px] text-neutral-700"
                        placeholder="답변을 입력해주세요..."
                    />
                ) : (
                    <div className="min-h-[400px] whitespace-pre-wrap text-neutral-700">
                        {content || '답변이 없습니다.'}
                    </div>
                )}
            </div>

            {/* AI 개선 답변 */}
            {selectedQuestion.improvedContent && (
                <div className="mt-12">
                    <h2 className="text-neutral-800 text-lg font-bold mb-4">AI 개선 답변</h2>
                    <div className="p-6 bg-blue-50 rounded-xl text-neutral-700 whitespace-pre-wrap">
                        {selectedQuestion.improvedContent}
                    </div>
                </div>
            )}
        </div>
    );
}
