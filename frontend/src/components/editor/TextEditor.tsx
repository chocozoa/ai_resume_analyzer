'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FaSave, FaTimes, FaRedo, FaUndo, FaExclamationTriangle } from 'react-icons/fa';

interface TextEditorProps {
    initialText: string;
    onSave: (text: string) => void;
    onCancel: () => void;
    fieldType: 'original' | 'improved';
    questionId?: string;
    structureSuggestions?: string[];
}

const TextEditor: React.FC<TextEditorProps> = ({
    initialText,
    onSave,
    onCancel,
    fieldType,
    questionId,
    structureSuggestions = [],
}) => {
    const [text, setText] = useState(initialText);
    const [isEditing, setIsEditing] = useState(true);
    const [charCount, setCharCount] = useState(0);
    const [undoStack, setUndoStack] = useState<string[]>([initialText]);
    const [redoStack, setRedoStack] = useState<string[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // 문자 수 계산
    useEffect(() => {
        setCharCount(text.length);
    }, [text]);

    // 편집 시작 시 텍스트 영역에 포커스
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.focus();
        }
    }, [isEditing]);

    // 상태 변경 핸들러
    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newText = e.target.value;
        setText(newText);

        // 변경 사항 기록 (타이핑 지연 처리 생략)
        if (newText !== undoStack[currentIndex]) {
            // 새 상태를 추가하면 현재 이후의 redo 스택은 버림
            const newUndoStack = [...undoStack.slice(0, currentIndex + 1), newText];
            setUndoStack(newUndoStack);
            setRedoStack([]);
            setCurrentIndex(newUndoStack.length - 1);
        }
    };

    // 저장 핸들러
    const handleSave = () => {
        onSave(text);
        setIsEditing(false);
    };

    // 실행 취소
    const handleUndo = () => {
        if (currentIndex > 0) {
            const newIndex = currentIndex - 1;
            setText(undoStack[newIndex]);
            setCurrentIndex(newIndex);
        }
    };

    // 다시 실행
    const handleRedo = () => {
        if (currentIndex < undoStack.length - 1) {
            const newIndex = currentIndex + 1;
            setText(undoStack[newIndex]);
            setCurrentIndex(newIndex);
        }
    };

    // 구조 제안 적용
    const applyStructure = () => {
        if (structureSuggestions.length === 0) return;

        // 구조를 기반으로 텍스트 자동 생성
        let structuredText = '';
        structureSuggestions.forEach((suggestion, index) => {
            structuredText += `${suggestion}:\n\n`;

            // 각 섹션에 대한 가이드 텍스트 추가
            if (index < structureSuggestions.length - 1) {
                structuredText += '이 부분에 내용을 작성하세요.\n\n';
            } else {
                structuredText += '이 부분에 내용을 작성하세요.';
            }
        });

        setText(structuredText);

        // 변경 사항 기록
        const newUndoStack = [...undoStack.slice(0, currentIndex + 1), structuredText];
        setUndoStack(newUndoStack);
        setRedoStack([]);
        setCurrentIndex(newUndoStack.length - 1);
    };

    return (
        <div className="w-full h-full flex flex-col">
            <div className="bg-white dark:bg-gray-800 p-4 border dark:border-gray-700 rounded-lg shadow-md">
                {/* 에디터 헤더 */}
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                        {fieldType === 'original' ? '원본 자기소개서 편집' : 'AI 개선 자기소개서 편집'}
                    </h3>
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500 dark:text-gray-400">{charCount}자</span>
                        <button
                            onClick={handleUndo}
                            disabled={currentIndex <= 0}
                            className={`p-1.5 rounded-md ${
                                currentIndex <= 0
                                    ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                            title="실행 취소"
                        >
                            <FaUndo className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleRedo}
                            disabled={currentIndex >= undoStack.length - 1}
                            className={`p-1.5 rounded-md ${
                                currentIndex >= undoStack.length - 1
                                    ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                            title="다시 실행"
                        >
                            <FaRedo className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* 텍스트 에디터 */}
                <div className="mb-4">
                    <textarea
                        ref={textareaRef}
                        value={text}
                        onChange={handleTextChange}
                        className="w-full min-h-[400px] p-3 border dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-900 dark:text-gray-100"
                        placeholder="자기소개서 내용을 입력해주세요."
                    />
                </div>

                {/* 구조 제안 */}
                {structureSuggestions.length > 0 && (
                    <div className="mb-4">
                        <button
                            onClick={() => setShowSuggestions(!showSuggestions)}
                            className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center"
                        >
                            {showSuggestions ? '구조 제안 숨기기' : '구조 제안 보기'}
                            <span className="ml-1">{showSuggestions ? '▲' : '▼'}</span>
                        </button>

                        {showSuggestions && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3 }}
                                className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md"
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                                            추천 문단 구조
                                        </h4>
                                        <ul className="list-disc pl-5 space-y-1 text-sm text-blue-700 dark:text-blue-300">
                                            {structureSuggestions.map((suggestion, index) => (
                                                <li key={index}>{suggestion}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    <button
                                        onClick={applyStructure}
                                        className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded-md"
                                    >
                                        구조 적용하기
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </div>
                )}

                {/* 경고 메시지 (필요시) */}
                {charCount > 1000 && (
                    <div className="mb-4 p-2 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 text-sm rounded-md flex items-start">
                        <FaExclamationTriangle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                        <span>
                            글자 수가 너무 많습니다. 대부분의 자기소개서는 항목당 1,000자 이내로 작성하는 것이 좋습니다.
                        </span>
                    </div>
                )}

                {/* 에디터 푸터 */}
                <div className="flex justify-end space-x-3 mt-2">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        취소
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
                    >
                        <FaSave className="w-4 h-4 mr-2" />
                        저장
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TextEditor;
