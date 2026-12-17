import { useState } from "react";
import { Book, Search, Tag, MapPin } from "lucide-react";

interface LibraryBook {
    id: string;
    title: string;
    author: string;
    category: string;
    isbn: string;
    shelf: string;
    status: "AVAILABLE" | "BORROWED";
}

const LIBRARY_CATALOG: LibraryBook[] = [
    { id: "bk1", title: "Secondary School Mathematics", author: "R.S. Aggarwal", category: "Mathematics", isbn: "978-81-7709-381-4", shelf: "Shelf A3 - Mathematics", status: "AVAILABLE" },
    { id: "bk2", title: "Concepts of Physics Vol 1", author: "H.C. Verma", category: "Physics", isbn: "978-81-7709-182-0", shelf: "Shelf B1 - Physics", status: "BORROWED" },
    { id: "bk3", title: "Organic Chemistry Principles", author: "Morrison & Boyd", category: "Chemistry", isbn: "978-81-7709-002-3", shelf: "Shelf B4 - Chemistry", status: "AVAILABLE" },
    { id: "bk4", title: "Brief History of Time", author: "Stephen Hawking", category: "Science Reference", isbn: "978-05-5338-016-3", shelf: "Shelf D2 - General Sci", status: "AVAILABLE" },
    { id: "bk5", title: "Merchant of Venice", author: "William Shakespeare", category: "English Literature", isbn: "978-81-7709-510-2", shelf: "Shelf E1 - English Lit", status: "BORROWED" },
    { id: "bk6", title: "Introduction to Relational Databases", author: "C.J. Date", category: "Computer Science", isbn: "978-81-2030-951-8", shelf: "Shelf F2 - Comp Sci", status: "AVAILABLE" }
];

const MyBooks = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("ALL");

    const filteredBooks = LIBRARY_CATALOG.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             book.isbn.includes(searchQuery);
        const matchesCategory = categoryFilter === "ALL" || book.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const getCategories = () => {
        const categories = new Set(LIBRARY_CATALOG.map(b => b.category));
        return ["ALL", ...Array.from(categories)];
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-555 tracking-wider uppercase">
                Library / My Books
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <Book size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-805">Library Book Catalog</h1>
                        <p className="text-sm text-slate-500 mt-0.5">Search and check real-time availability of books, reference papers, and journals</p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="relative w-full md:max-w-xs">
                    <Search className="absolute top-2.5 left-3 text-slate-400" size={16} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by title, author, or ISBN..."
                        className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 bg-white shadow-sm"
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                    {getCategories().map(cat => (
                        <button
                            key={cat}
                            onClick={() => setCategoryFilter(cat)}
                            className={`px-3 py-1.5 rounded-lg text-xxs font-extrabold uppercase border cursor-pointer shrink-0 transition ${
                                categoryFilter === cat
                                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10"
                                    : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-700"
                            }`}
                        >
                            {cat === "ALL" ? "All Categories" : cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Books catalog grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredBooks.map((book) => (
                    <div 
                        key={book.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-350 transition duration-200 flex flex-col justify-between"
                    >
                        <div className="space-y-4">
                            {/* Card Top */}
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-slate-500 bg-slate-105 border border-slate-200 rounded px-2 py-0.5 font-mono">
                                    ISBN: {book.isbn}
                                </span>
                                <span className={`text-xxs font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                    book.status === "AVAILABLE"
                                        ? "bg-green-50 text-green-700 border border-green-200"
                                        : "bg-amber-50 text-amber-700 border border-amber-200"
                                }`}>
                                    {book.status === "AVAILABLE" ? "Available" : "Borrowed"}
                                </span>
                            </div>

                            {/* Book titles */}
                            <div>
                                <h3 className="font-bold text-slate-800 text-sm leading-snug">{book.title}</h3>
                                <p className="text-xxs text-slate-450 mt-1 font-semibold">Author: {book.author}</p>
                            </div>

                            {/* Specs */}
                            <div className="space-y-2 pt-3 border-t border-slate-100 text-xxs font-semibold text-slate-500">
                                <div className="flex items-center gap-1.5">
                                    <Tag size={12} className="text-slate-400" />
                                    <span>Subject: {book.category}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <MapPin size={12} className="text-slate-400" />
                                    <span>Location: {book.shelf}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MyBooks;
