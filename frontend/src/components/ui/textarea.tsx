'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    autoHeight?: boolean;
}

// mergeRefs 유틸리티 함수
const mergeRefs = <T extends any>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T> => {
    return (value: T) => {
        refs.forEach((ref) => {
            if (typeof ref === 'function') {
                ref(value);
            } else if (ref != null) {
                (ref as React.MutableRefObject<T>).current = value;
            }
        });
    };
};

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, autoHeight = false, onChange, ...props }, ref) => {
        const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
        const combinedRef = mergeRefs(ref, textareaRef);

        // 텍스트 영역의 높이를 내용에 맞게 자동으로 조절하는 함수
        const adjustHeight = React.useCallback(() => {
            const textarea = textareaRef.current;
            if (textarea && autoHeight) {
                textarea.style.height = 'auto';
                textarea.style.height = `${textarea.scrollHeight}px`;
            }
        }, [autoHeight]);

        // onChange 이벤트 핸들러
        const handleChange = React.useCallback(
            (e: React.ChangeEvent<HTMLTextAreaElement>) => {
                if (onChange) {
                    onChange(e);
                }
                if (autoHeight) {
                    adjustHeight();
                }
            },
            [onChange, autoHeight, adjustHeight]
        );

        // 마운트 시 높이 조절
        React.useEffect(() => {
            if (autoHeight) {
                adjustHeight();
            }
        }, [props.value, autoHeight, adjustHeight]);

        return (
            <textarea
                className={cn(
                    'flex w-full rounded-md border border-input bg-transparent px-4 py-3 text-base leading-relaxed shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
                    autoHeight ? 'overflow-hidden' : 'min-h-[60px]',
                    className
                )}
                onChange={handleChange}
                ref={combinedRef}
                {...props}
            />
        );
    }
);

Textarea.displayName = 'Textarea';

export { Textarea };
