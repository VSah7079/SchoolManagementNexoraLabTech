interface PageLoaderProps {
    text?: string;
}

const PageLoader = ({
    text = "Loading...",
}: PageLoaderProps) => {
    return (
        <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>

                <p className="text-sm text-slate-500">
                    {text}
                </p>
            </div>
        </div>
    );
};

export default PageLoader;