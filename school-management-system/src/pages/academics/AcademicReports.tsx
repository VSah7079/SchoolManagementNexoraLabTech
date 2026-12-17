import { useState } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from "recharts";
import { FileText, Download, TrendingUp, AlertTriangle, Award, CheckCircle2, BookOpen, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "react-hot-toast";

// Mock academic progression charts
const ACADEMIC_CHART_DATA = [
    { name: "Unit Test 1", class9: 68, class10: 78, class11: 72, class12: 81 },
    { name: "Half Yearly", class9: 72, class10: 82, class11: 76, class12: 85 },
    { name: "Pre-Boards", class9: 78, class10: 86, class11: 82, class12: 89 }
];

const AcademicReports = () => {
    const [downloading, setDownloading] = useState<string | null>(null);

    const handleExport = (reportType: string, label: string) => {
        setDownloading(reportType);
        toast.loading(`Generating ${label}...`, { duration: 1500 });
        setTimeout(() => {
            setDownloading(null);
            toast.success(`${label} downloaded successfully!`);
        }, 1500);
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Academics</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Academic Reports</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <FileText size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Academic Performance Reports</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Examine cohort progression scores, passing distributions, and download institutional reports</p>
                    </div>
                </div>
            </div>

            {/* 1. ACADEMIC STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Overall Pass Rate</span>
                        <TrendingUp size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-emerald-700 mt-1">94.5% <span className="text-xs font-semibold text-slate-500">Average</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5 flex items-center gap-1">
                        <CheckCircle2 size={12} /> Syncs with half-yearly exams
                    </p>
                </div>

                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Highest Cohort</span>
                        <Award size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-blue-700 mt-1">Class 10-A</p>
                    <p className="text-xs text-slate-600 mt-0.5">Cohort Average: 89.6%</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Syllabus Flags</span>
                        <AlertTriangle size={16} className="text-amber-600" />
                    </div>
                    <p className="text-2xl font-black text-amber-700 mt-1">2 Subjects</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Remedial support required</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Board Readiness</span>
                        <BookOpen size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-purple-700 mt-1">92.4%</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Class 10 & 12 Cohort</p>
                </div>
            </div>

            {/* 2. PERFORMANCE CHARTS (Responsive Recharts) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3 mb-4 gap-2">
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm">Cohort Exam Progressions</h3>
                        <p className="text-xs text-slate-400">Class-wise historical scores across Unit Test 1, Half Yearly & Pre-Boards</p>
                    </div>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full w-fit">
                        Academic Year 2026–27
                    </span>
                </div>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={ACADEMIC_CHART_DATA} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                            <defs>
                                <linearGradient id="colorClass9" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25}/>
                                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorClass10" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25}/>
                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorClass11" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.25}/>
                                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorClass12" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.25}/>
                                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                            <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                            <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                            <RechartsTooltip 
                                contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 10, border: "none", fontSize: "12px" }}
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                formatter={(value: any) => [`${value}%`, "Average Score"]}
                            />
                            <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: "12px", fontWeight: "600" }} />
                            <Area type="monotone" dataKey="class9" stroke="#3B82F6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorClass9)" name="Class 9" />
                            <Area type="monotone" dataKey="class10" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorClass10)" name="Class 10" />
                            <Area type="monotone" dataKey="class11" stroke="#8B5CF6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorClass11)" name="Class 11" />
                            <Area type="monotone" dataKey="class12" stroke="#F59E0B" strokeWidth={2.5} fillOpacity={1} fill="url(#colorClass12)" name="Class 12" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 3. DOCUMENT EXPORT PANELS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="border-b border-slate-100 pb-3 mb-5">
                    <h3 className="font-bold text-slate-800 text-sm">Official Institutional Report Downloads</h3>
                    <p className="text-xs text-slate-400">Download cryptographically formatted academic performance audit dossiers</p>
                </div>
                
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Syllabus Completion Report */}
                    <div className="rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 bg-slate-50/50 hover:bg-slate-50 transition">
                        <div>
                            <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold mb-3">
                                <BookOpen size={18} />
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm">Syllabus Completion Report</h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Audit of subject lesson plan coverage and target milestones across faculty branches.</p>
                        </div>
                        <button
                            onClick={() => handleExport("syllabus", "Syllabus Completion Report")}
                            disabled={downloading === "syllabus"}
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 py-2.5 text-xs font-bold border border-slate-200 shadow-2xs transition cursor-pointer active:scale-95"
                        >
                            <Download size={14} className="text-blue-600" />
                            <span>{downloading === "syllabus" ? "Exporting..." : "Download PDF Report"}</span>
                        </button>
                    </div>

                    {/* Term Gradebooks */}
                    <div className="rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 bg-slate-50/50 hover:bg-slate-50 transition">
                        <div>
                            <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-3">
                                <Award size={18} />
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm">Term Examination Gradebooks</h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Class-wise rank listings, topper summaries, GPA averages, and subject score matrix.</p>
                        </div>
                        <button
                            onClick={() => handleExport("results", "Term Examination Gradebooks")}
                            disabled={downloading === "results"}
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 py-2.5 text-xs font-bold border border-slate-200 shadow-2xs transition cursor-pointer active:scale-95"
                        >
                            <Download size={14} className="text-emerald-600" />
                            <span>{downloading === "results" ? "Exporting..." : "Download Gradebook (CSV)"}</span>
                        </button>
                    </div>

                    {/* CBSE Compliance */}
                    <div className="rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 bg-slate-50/50 hover:bg-slate-50 transition">
                        <div>
                            <div className="h-9 w-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold mb-3">
                                <ShieldCheck size={18} />
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm">Board Compliance Audit Sheet</h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">National curriculum board compliance checklist verifying teaching hours & evaluations.</p>
                        </div>
                        <button
                            onClick={() => handleExport("compliance", "Board Compliance Audit Sheet")}
                            disabled={downloading === "compliance"}
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 py-2.5 text-xs font-bold border border-slate-200 shadow-2xs transition cursor-pointer active:scale-95"
                        >
                            <Download size={14} className="text-purple-600" />
                            <span>{downloading === "compliance" ? "Exporting..." : "Download Compliance PDF"}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* 4. BOTTOM 2-COLUMN OPERATIONAL GUIDANCE CARDS */}
            <div className="grid gap-4 md:grid-cols-2 pt-2">
                <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-wide">Cohort Progressions & Benchmarking</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Academic scores are compiled dynamically across all sections. Classes lagging behind national curriculum targets will trigger automated remedial alerts for Department Heads.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wide">Accreditation & Audit Readiness</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Generated reports comply with CBSE & state board criteria. All downloaded dossiers include verifiable institutional cryptographic watermarks.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AcademicReports;
