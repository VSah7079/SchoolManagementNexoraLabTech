interface TableLoaderProps {
    rows?: number;
    columns?: number;
}

const TableLoader = ({
    rows = 5,
    columns = 6,
}: TableLoaderProps) => {
    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full">
                <thead>
                    <tr className="border-b">
                        {Array.from({ length: columns }).map((_, index) => (
                            <th key={index} className="p-4">
                                <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {Array.from({ length: rows }).map((_, rowIndex) => (
                        <tr key={rowIndex} className="border-b">
                            {Array.from({ length: columns }).map((_, colIndex) => (
                                <td key={colIndex} className="p-4">
                                    <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TableLoader;