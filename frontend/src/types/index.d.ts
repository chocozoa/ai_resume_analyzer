declare module '@radix-ui/react-tabs' {
    import * as React from 'react';

    type PrimitiveDivProps = React.ComponentPropsWithoutRef<'div'>;
    type PrimitiveButtonProps = React.ComponentPropsWithoutRef<'button'>;

    interface TabsProps extends PrimitiveDivProps {
        defaultValue?: string;
        value?: string;
        onValueChange?: (value: string) => void;
        orientation?: 'horizontal' | 'vertical';
        dir?: 'ltr' | 'rtl';
        activationMode?: 'automatic' | 'manual';
    }

    interface TabsListProps extends PrimitiveDivProps {}

    interface TabsTriggerProps extends PrimitiveButtonProps {
        value: string;
        disabled?: boolean;
    }

    interface TabsContentProps extends PrimitiveDivProps {
        value: string;
        forceMount?: boolean;
    }

    const Root: React.FC<TabsProps>;
    const List: React.ForwardRefExoticComponent<TabsListProps & React.RefAttributes<HTMLDivElement>>;
    const Trigger: React.ForwardRefExoticComponent<TabsTriggerProps & React.RefAttributes<HTMLButtonElement>>;
    const Content: React.ForwardRefExoticComponent<TabsContentProps & React.RefAttributes<HTMLDivElement>>;

    export { Root, List, Trigger, Content };
}
