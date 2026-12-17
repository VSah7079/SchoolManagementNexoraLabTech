import { useEffect, useState } from "react";
import { FolderOpen, Search, Download, FileText, Play, ExternalLink, Calendar, User, Plus, Trash2, X } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { toast } from "react-hot-toast";
import api from "../../services/api";

interface StudyMaterialItem {
    id: string;
    subject: string;
    title: string;
    description: string;
    fileType: "PDF" | "PPT" | "VIDEO" | "LINK";
    fileSize?: string;
    uploadedBy: string;
    uploadedDate: string;
    url: string;
}

const INITIAL_MATERIALS: StudyMaterialItem[] = [
    {
        id: "mat1",
        subject: "Mathematics",
        title: "Quadratic Equations Formula Sheet & Notes",
        description: "Comprehensive notes covering quadratic formula, nature of roots, relations between coefficients, and 20 solved examples.",
        fileType: "PDF",
        fileSize: "2.4 MB",
        uploadedBy: "Mrs. Shanti Sharma",
        uploadedDate: "2026-08-19",
        url: "#"
    },
    {
        id: "mat2",
        subject: "Physics",
        title: "Electromagnetic Induction Lecture Slides",
        description: "Classroom presentation slides on magnetic flux, Faraday's experiments, eddy currents, and self/mutual inductance.",
        fileType: "PPT",
        fileSize: "4.8 MB",
        uploadedBy: "Mr. Raj Kumar",
        uploadedDate: "2026-08-17",
        url: "#"
    },
    {
        id: "mat3",
        subject: "Physics",
        title: "Lenz's Law & Direction Determination",
        description: "Visual animation video demonstrating how Lenz's law enforces conservation of energy in electromagnetic systems.",
        fileType: "VIDEO",
        uploadedBy: "Mr. Raj Kumar",
        uploadedDate: "2026-08-18",
        url: "https://youtube.com/mock-lenz-law"
    },
    {
        id: "mat4",
        subject: "Chemistry",
        title: "Periodic Classification of Elements Worksheet",
        description: "Worksheet featuring practice problems on periodic trends (atomic radius, ionization energy, electron affinity).",
        fileType: "PDF",
        fileSize: "1.1 MB",
        uploadedBy: "Mr. R.K. Verma",
        uploadedDate: "2026-08-15",
        url: "#"
    },
    {
        id: "mat5",
        subject: "English Literature",
        title: "Robert Frost: Life, Background & Themes",
        description: "Extensive biographical article detailing Robert Frost's poetic style, metaphors, and literary contributions.",
        fileType: "LINK",
        uploadedBy: "Ms. Priya Sen",
        uploadedDate: "2026-08-12",
        url: "https://poetryfoundation.org/mock-frost"
    },
    {
        id: "mat6",
        subject: "Computer Science",
        title: "SQLite Database Integration Cheat Sheet",
        description: "Code snippets and SQL query guides for Python SQLite3 integrations. Covers connection, cursor, table creation, and parameterized queries.",
        fileType: "PDF",
        fileSize: "850 KB",
        uploadedBy: "Mr. Amit Patel",
        uploadedDate: "2026-08-20",
        url: "#"
    }
];

const StudyMaterials = () => {
    const { user } = useAuth();
    const role = user?.role || "DIRECTOR";
    const isTeacher = ["TEACHER", "DIRECTOR", "PRINCIPAL"].includes(role);

    const [materials, setMaterials] = useState<StudyMaterialItem[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("ALL");
    const [showUploadModal, setShowUploadModal] = useState(false);

    // Form fields
    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("Mathematics");
    const [description, setDescription] = useState("");
    const [fileType, setFileType] = useState<"PDF" | "PPT" | "VIDEO" | "LINK">("PDF");
    const [resourceUrl, setResourceUrl] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    useEffect(() => {
        const loadMaterials = async () => {
            try {
                const response = await api.get("/academics/study-materials");
                setMaterials((response.data.data || []).map((item: any) => ({
                    id: item._id,
                    subject: item.subject,
                    title: item.title,
                    description: item.description,
                    fileType: item.fileType,
                    fileSize: item.fileSize ? `${Math.round(item.fileSize / 1024)} KB` : undefined,
                    uploadedBy: item.teacherId?.name || "Teacher",
                    uploadedDate: item.createdAt?.slice(0, 10),
                    url: item.url
                })));
            } catch (error) {
                console.error("Study materials could not be loaded:", error);
                toast.error("Study materials could not be loaded.");
            }
        };
        void loadMaterials();
    }, []);

    const handleDownload = (title: string) => {
        toast.success(`Downloading: ${title}`);
    };

    const handleUploadMaterial = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !description) {
            toast.error("Please fill in all details");
            return;
        }

        try {
            let url = resourceUrl.trim();
            let fileName = "";
            let fileSize: number | undefined;
            if (fileType !== "VIDEO" && fileType !== "LINK") {
                if (!selectedFile) {
                    toast.error("Please select a file");
                    return;
                }
                const formData = new FormData();
                formData.append("file", selectedFile);
                const uploadResponse = await api.post("/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
                url = uploadResponse.data.data.url;
                fileName = uploadResponse.data.data.originalName;
                fileSize = uploadResponse.data.data.size;
            }
            if (!url) {
                toast.error("Please provide a resource URL");
                return;
            }
            const response = await api.post("/academics/study-materials", {
                subject, title, description, fileType, url, fileName, fileSize
            });
            const item = response.data.data;
            setMaterials(prev => [{
                id: item._id, subject: item.subject, title: item.title, description: item.description,
                fileType: item.fileType, fileSize: fileSize ? `${Math.round(fileSize / 1024)} KB` : undefined,
                uploadedBy: user?.name || "Teacher", uploadedDate: item.createdAt?.slice(0, 10), url: item.url
            }, ...prev]);
            toast.success(`Published Material: ${title}`);
            setShowUploadModal(false);
            setTitle("");
            setDescription("");
            setResourceUrl("");
            setSelectedFile(null);
        } catch (error) {
            console.error("Study material upload failed:", error);
            toast.error("Study material could not be published.");
        }
    };

    const handleDeleteMaterial = (id: string, title: string) => {
        const archiveMaterial = async () => {
            try {
                await api.delete(`/academics/study-materials/${id}`);
                setMaterials(prev => prev.filter(m => m.id !== id));
                toast.success(`Deleted Material: ${title}`);
            } catch (error) {
                console.error("Study material deletion failed:", error);
                toast.error("Study material could not be deleted.");
            }
        };
        void archiveMaterial();
    };

    const filteredMaterials = materials.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             item.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesSubject = selectedSubject === "ALL" || item.subject === selectedSubject;
        return matchesSearch && matchesSubject;
    });

    const getFileIcon = (type: string) => {
        switch (type) {
            case "PDF":
                return <div className="h-10 w-10 bg-red-50 text-red-650 rounded-lg flex items-center justify-center font-extrabold text-xs">PDF</div>;
            case "PPT":
                return <div className="h-10 w-10 bg-orange-50 text-orange-655 rounded-lg flex items-center justify-center font-extrabold text-xs">PPT</div>;
            case "VIDEO":
                return <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center"><Play size={18} /></div>;
            case "LINK":
                return <div className="h-10 w-10 bg-teal-50 text-teal-650 rounded-lg flex items-center justify-center"><ExternalLink size={18} /></div>;
            default:
                return <div className="h-10 w-10 bg-slate-50 text-slate-655 rounded-lg flex items-center justify-center"><FileText size={18} /></div>;
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-555 tracking-wider uppercase">
                Academics / Study Materials
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <FolderOpen size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-805">Study Materials Repository</h1>
                        <p className="text-sm text-slate-500 mt-0.5">Access reference documents, lecture slides, worksheets, and online links</p>
                    </div>
                </div>
                {isTeacher && (
                    <button
                        onClick={() => setShowUploadModal(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-2.5 text-xs transition cursor-pointer shadow-md shadow-blue-500/10"
                    >
                        <Plus size={16} /> Upload Material
                    </button>
                )}
            </div>

            {/* Search & Subject Filters */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="relative w-full md:max-w-sm">
                    <Search className="absolute top-2.5 left-3 text-slate-400" size={18} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search notes, chapters, topics..."
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 bg-white shadow-sm"
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                    {["ALL", "Mathematics", "Physics", "Chemistry", "English Literature", "Computer Science"].map(subj => (
                        <button
                            key={subj}
                            onClick={() => setSelectedSubject(subj)}
                            className={`px-3 py-1.5 rounded-lg text-xxs font-extrabold uppercase border cursor-pointer shrink-0 transition ${
                                selectedSubject === subj
                                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10"
                                    : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-700"
                            }`}
                        >
                            {subj === "ALL" ? "All Subjects" : subj}
                        </button>
                    ))}
                </div>
            </div>

            {/* Materials List Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredMaterials.length > 0 ? (
                    filteredMaterials.map((mat) => (
                        <div 
                            key={mat.id}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-slate-350 transition duration-200"
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 font-mono">
                                        {mat.subject}
                                    </span>
                                    {mat.fileSize && (
                                        <span className="text-xxs font-bold text-slate-400">
                                            Size: {mat.fileSize}
                                        </span>
                                    )}
                                </div>

                                <div className="flex gap-4 items-start">
                                    {getFileIcon(mat.fileType)}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-slate-800 text-sm truncate leading-snug" title={mat.title}>
                                            {mat.title}
                                        </h3>
                                        <p className="text-xxs text-slate-500 mt-1 line-clamp-3 leading-relaxed">
                                            {mat.description}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-101 text-xxs font-semibold text-slate-400">
                                    <div className="flex items-center gap-1.5 truncate">
                                        <User size={12} className="text-slate-350 shrink-0" />
                                        <span className="truncate">{mat.uploadedBy}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 justify-end">
                                        <Calendar size={12} className="text-slate-350 shrink-0" />
                                        <span>{mat.uploadedDate}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 pt-3 border-t border-slate-100 flex gap-2">
                                {mat.fileType === "VIDEO" || mat.fileType === "LINK" ? (
                                    <a
                                        href={mat.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold rounded-xl py-2 text-xs transition cursor-pointer"
                                    >
                                        <ExternalLink size={14} /> Open Link
                                    </a>
                                ) : (
                                    <button
                                        onClick={() => handleDownload(mat.title)}
                                        className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl py-2 text-xs transition cursor-pointer shadow-sm"
                                    >
                                        <Download size={14} /> Download File
                                    </button>
                                )}
                                {isTeacher && (
                                    <button
                                        onClick={() => handleDeleteMaterial(mat.id, mat.title)}
                                        className="p-2 border border-red-200 hover:bg-red-50 text-red-655 rounded-xl transition cursor-pointer"
                                        title="Delete study material"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-200">
                        <FolderOpen className="mx-auto text-slate-305 mb-3" size={40} />
                        <h4 className="font-bold text-slate-705">No Materials Found</h4>
                        <p className="text-xxs text-slate-400 mt-0.5">Adjust your filters or try a different search query.</p>
                    </div>
                )}
            </div>

            {/* Upload Material Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-202 bg-white p-6 shadow-xl space-y-5 relative animate-in zoom-in-95 duration-200">
                        <button onClick={() => setShowUploadModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-655 cursor-pointer">
                            <X size={20} />
                        </button>
                        <div>
                            <h3 className="font-bold text-slate-800 text-lg">Upload Study Material</h3>
                            <p className="text-xs text-slate-500 mt-0.5">Share slide decks, references, sheets, or URL links with students.</p>
                        </div>
                        <form onSubmit={handleUploadMaterial} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-700">Course Subject</label>
                                <select
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50 cursor-pointer font-semibold"
                                >
                                    <option value="Mathematics">Mathematics</option>
                                    <option value="Physics">Physics</option>
                                    <option value="Chemistry">Chemistry</option>
                                    <option value="English Literature">English Literature</option>
                                    <option value="Computer Science">Computer Science</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-700">Material Title</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g., Chapter 4 Quadratic Formula Sheet"
                                    required
                                    className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-700">Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Explain what reference topics this material covers..."
                                    rows={3}
                                    required
                                    className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50 resize-none"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-705">Material Format Type</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {(["PDF", "PPT", "VIDEO", "LINK"] as const).map(type => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setFileType(type)}
                                            className={`py-2 border rounded-lg text-xxs font-extrabold cursor-pointer transition ${
                                                fileType === type
                                                    ? "border-blue-600 bg-blue-50/20 text-blue-600"
                                                    : "border-slate-202 bg-white text-slate-455 hover:bg-slate-50"
                                            }`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {fileType === "VIDEO" || fileType === "LINK" ? (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">URL Link Address</label>
                                    <input
                                        type="url"
                                        value={resourceUrl}
                                        onChange={(e) => setResourceUrl(e.target.value)}
                                        placeholder="https://example.com/reference"
                                        required
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 font-sans">Upload File</label>
                                    <input
                                        type="file"
                                        onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                        required
                                        className="w-full text-xs border border-slate-202 rounded-xl p-2.5 focus:outline-none focus:border-blue-500 bg-slate-50/50 cursor-pointer"
                                    />
                                </div>
                            )}
                            <div className="flex gap-3 justify-end pt-2">
                                <button type="button" onClick={() => setShowUploadModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-650 cursor-pointer">
                                    Cancel
                                </button>
                                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-5 py-2 text-xs transition cursor-pointer shadow-md shadow-blue-500/20">
                                    Upload & Publish
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudyMaterials;
