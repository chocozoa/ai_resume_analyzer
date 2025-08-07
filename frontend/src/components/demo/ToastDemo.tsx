'use client';

import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export function ToastDemo() {
    const { toast } = useToast();

    return (
        <div className="grid gap-2">
            <Button
                variant="outline"
                onClick={() => {
                    toast({
                        title: '기본 토스트',
                        description: '이것은 기본 알림 메시지입니다.',
                    });
                }}
            >
                기본 토스트 표시
            </Button>

            <Button
                variant="outline"
                onClick={() => {
                    toast({
                        variant: 'destructive',
                        title: '에러 발생',
                        description: '작업 중 오류가 발생했습니다.',
                    });
                }}
            >
                에러 토스트 표시
            </Button>

            <Button
                variant="outline"
                onClick={() => {
                    toast({
                        variant: 'success',
                        title: '성공',
                        description: '작업이 성공적으로 완료되었습니다.',
                    });
                }}
            >
                성공 토스트 표시
            </Button>
        </div>
    );
}
