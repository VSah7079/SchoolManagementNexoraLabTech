import type { ReactNode } from "react";
import PageHeader from "./PageHeader";

interface PageContainerProps {
    title: string;
    subtitle?: string;
    action?: ReactNode;
    children: ReactNode;
}

const PageContainer = ({
    title,
    subtitle,
    action,
    children,
}: PageContainerProps) => {
    return (
        <div className="space-y-6">
            <PageHeader
                title={title}
                subtitle={subtitle}
                action={action}
            />

            <div>{children}</div>
        </div>
    );
};

export default PageContainer;