import React, { useRef } from "react";
import { Printer, X, CheckCircle2 } from "lucide-react";
import { useTenant, resolveSchoolAssetUrl, formatSchoolAddress } from "../../context/TenantProvider";

export interface OfficialReceiptData {
    receiptNumber: string;
    date: string;
    studentName: string;
    admissionNumber: string;
    className: string;
    section: string;
    fatherName?: string;
    phone?: string;
    feeTitle: string;
    amount: number;
    paymentMethod: string;
    transactionId?: string;
    schoolName?: string;
    schoolAddress?: string;
    schoolCode?: string;
    schoolPhone?: string;
    schoolLogo?: string;
}

interface Props {
    receipt: OfficialReceiptData | null;
    onClose: () => void;
}

// Convert number to Indian currency words
function numberToWords(num: number): string {
    const a = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
        "Seventeen", "Eighteen", "Nineteen"
    ];
    const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

    const inWords = (n: number): string => {
        if (n === 0) return "";
        if (n < 20) return a[n] + " ";
        if (n < 100) return b[Math.floor(n / 10)] + " " + a[n % 10] + " ";
        if (n < 1000) return a[Math.floor(n / 100)] + " Hundred " + inWords(n % 100);
        if (n < 100000) return inWords(Math.floor(n / 1000)) + "Thousand " + inWords(n % 1000);
        if (n < 10000000) return inWords(Math.floor(n / 100000)) + "Lakh " + inWords(n % 100000);
        return inWords(Math.floor(n / 10000000)) + "Crore " + inWords(n % 10000000);
    };

    if (num === 0) return "Zero Rupees Only";
    return inWords(Math.floor(num)).trim() + " Rupees Only";
}

const OfficialFeeReceiptModal: React.FC<Props> = ({ receipt, onClose }) => {
    const printableRef = useRef<HTMLDivElement>(null);
    const { tenant } = useTenant();

    if (!receipt) return null;

    const handlePrint = () => {
        window.print();
    };

    const schoolName = receipt.schoolName || tenant?.name || "ABC PUBLIC SCHOOL";
    const schoolAddress = receipt.schoolAddress || formatSchoolAddress(tenant) || "Campus Address";
    const schoolPhone = receipt.schoolPhone || tenant?.phone || "";
    const schoolCode = receipt.schoolCode || tenant?.affiliationNo || tenant?.code || "";
    const schoolLogo = resolveSchoolAssetUrl(receipt.schoolLogo || tenant?.logo || tenant?.settings?.logoUrl);

    const formattedDate = receipt.date
        ? new Date(receipt.date).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric"
          })
        : new Date().toLocaleDateString("en-IN");

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto print:p-0 print:bg-white print:static">
            {/* Modal Box */}
            <div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto print:border-none print:shadow-none print:max-w-none">
                {/* Header Controls (Hidden during print) */}
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-3.5 print:hidden">
                    <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                            <CheckCircle2 size={16} />
                        </span>
                        <span className="text-sm font-bold text-slate-800">
                            Official Fee Receipt Preview
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition cursor-pointer"
                        >
                            <Printer size={14} /> Print / Save PDF
                        </button>
                        <button
                            onClick={onClose}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition cursor-pointer"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Printable Document Area */}
                <div
                    ref={printableRef}
                    id="official-receipt-print-area"
                    className="p-8 sm:p-10 font-sans text-slate-800 bg-white"
                >
                    {/* Top Watermark / Seal Info */}
                    <div className="flex items-center justify-between border-b-2 border-slate-800 pb-4">
                        <div className="space-y-1">
                            <div className="flex items-center gap-3">
                                {schoolLogo ? (
                                    <img
                                        src={schoolLogo}
                                        alt={`${schoolName} Logo`}
                                        className="h-12 w-12 rounded-xl object-contain border border-slate-200 bg-white p-1"
                                    />
                                ) : (
                                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white font-extrabold text-xl shadow-md">
                                        {schoolName.charAt(0)}
                                    </span>
                                )}
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight uppercase">
                                        {schoolName}
                                    </h1>
                                    <p className="text-[11px] font-semibold text-slate-500">
                                        {[
                                            tenant?.affiliationBoard ? `Affiliated to ${tenant.affiliationBoard}` : "Recognized Institution",
                                            schoolCode ? `Code: ${schoolCode}` : ""
                                        ].filter(Boolean).join(" • ")}
                                    </p>
                                </div>
                            </div>
                            <p className="text-xs text-slate-600 pt-1">
                                {[schoolAddress, schoolPhone ? `Ph: ${schoolPhone}` : ""].filter(Boolean).join(" • ")}
                            </p>
                        </div>
                        <div className="text-right">
                            <span className="inline-block rounded-md bg-emerald-50 border border-emerald-300 px-3 py-1 text-xs font-black tracking-wider text-emerald-800 uppercase shadow-2xs">
                                OFFICIAL FEE RECEIPT
                            </span>
                            <p className="text-[11px] font-mono text-slate-500 mt-1">
                                Student / Parent Copy
                            </p>
                        </div>
                    </div>

                    {/* Receipt Meta Bar */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-slate-200 bg-slate-50/60 -mx-8 sm:-mx-10 px-8 sm:px-10 text-xs">
                        <div>
                            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">
                                Receipt Number
                            </span>
                            <span className="font-mono font-extrabold text-blue-700 text-sm">
                                {receipt.receiptNumber}
                            </span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">
                                Payment Date
                            </span>
                            <span className="font-bold text-slate-800">
                                {formattedDate}
                            </span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">
                                Payment Method
                            </span>
                            <span className="font-bold text-slate-800 uppercase">
                                {receipt.paymentMethod}
                            </span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">
                                Transaction Ref
                            </span>
                            <span className="font-mono text-slate-700 text-[11px] truncate block">
                                {receipt.transactionId || "N/A"}
                            </span>
                        </div>
                    </div>

                    {/* Student Info Grid */}
                    <div className="my-6 rounded-xl border border-slate-200 p-4 bg-white text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-3 gap-x-6">
                            <div>
                                <span className="text-slate-400 font-semibold block">Student Name:</span>
                                <span className="text-sm font-bold text-slate-900">
                                    {receipt.studentName}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 font-semibold block">Admission No:</span>
                                <span className="font-mono font-bold text-slate-900">
                                    {receipt.admissionNumber}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 font-semibold block">Class & Section:</span>
                                <span className="font-bold text-slate-900">
                                    {receipt.className} - {receipt.section}
                                </span>
                            </div>
                            {receipt.fatherName && (
                                <div>
                                    <span className="text-slate-400 font-semibold block">Father / Guardian:</span>
                                    <span className="font-semibold text-slate-800">
                                        {receipt.fatherName}
                                    </span>
                                </div>
                            )}
                            {receipt.phone && (
                                <div>
                                    <span className="text-slate-400 font-semibold block">Contact No:</span>
                                    <span className="font-semibold text-slate-800">
                                        {receipt.phone}
                                    </span>
                                </div>
                            )}
                            <div>
                                <span className="text-slate-400 font-semibold block">Fee Category:</span>
                                <span className="font-semibold text-blue-700">
                                    {receipt.feeTitle}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Ledger Breakdown Table */}
                    <table className="w-full text-xs text-left border-collapse my-6">
                        <thead>
                            <tr className="border-y-2 border-slate-800 bg-slate-100 text-slate-700 font-bold uppercase tracking-wider text-[11px]">
                                <th className="py-2.5 px-3">S.No.</th>
                                <th className="py-2.5 px-3">Particulars / Fee Head</th>
                                <th className="py-2.5 px-3 text-right">Applicable Amount (₹)</th>
                                <th className="py-2.5 px-3 text-right">Amount Paid (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            <tr>
                                <td className="py-3 px-3 font-mono">01</td>
                                <td className="py-3 px-3">
                                    <span className="font-bold text-slate-800 block">{receipt.feeTitle}</span>
                                    <span className="text-[11px] text-slate-500">Regular academic session tuition & educational services</span>
                                </td>
                                <td className="py-3 px-3 text-right font-mono text-slate-600">
                                    ₹{receipt.amount.toLocaleString("en-IN")}
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                                    ₹{receipt.amount.toLocaleString("en-IN")}
                                </td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr className="border-t-2 border-slate-800 font-bold bg-slate-50 text-sm">
                                <td colSpan={3} className="py-3 px-3 text-right font-bold text-slate-800 uppercase">
                                    Total Amount Paid:
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-extrabold text-blue-700 text-base">
                                    ₹{receipt.amount.toLocaleString("en-IN")}
                                </td>
                            </tr>
                        </tfoot>
                    </table>

                    {/* Amount in words */}
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs mb-8">
                        <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider block">
                            Amount in Words:
                        </span>
                        <span className="font-bold text-slate-800 italic">
                            {numberToWords(receipt.amount)}
                        </span>
                    </div>

                    {/* Footer Verification, QR Code & Signatures */}
                    <div className="grid grid-cols-3 items-end pt-6 border-t border-slate-200 text-xs">
                        {/* Digital Verification QR Simulation */}
                        <div className="flex items-center gap-3">
                            <div className="h-16 w-16 p-1 border-2 border-slate-800 rounded bg-white flex flex-col justify-between">
                                <div className="grid grid-cols-4 gap-0.5">
                                    <div className="h-3 w-3 bg-slate-900"></div>
                                    <div className="h-3 w-3 bg-slate-300"></div>
                                    <div className="h-3 w-3 bg-slate-900"></div>
                                    <div className="h-3 w-3 bg-slate-900"></div>
                                </div>
                                <div className="text-[7px] font-mono text-center font-bold text-slate-500">
                                    VERIFIED
                                </div>
                            </div>
                            <div>
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.5 uppercase tracking-wide block w-fit">
                                    ✓ Authenticated
                                </span>
                                <span className="text-[10px] text-slate-400 mt-1 block">
                                    Scan to verify ledger
                                </span>
                            </div>
                        </div>

                        {/* Stamp */}
                        <div className="text-center">
                            <div className="inline-block border-2 border-dashed border-emerald-600 rounded-lg px-3 py-1.5 rotate-[-3deg] bg-emerald-50/50">
                                <span className="block text-emerald-700 font-black text-xs tracking-wider">
                                    PAID & RECONCILED
                                </span>
                                <span className="block text-[9px] text-emerald-600 font-semibold">
                                    ACCOUNTS DEPARTMENT
                                </span>
                            </div>
                        </div>

                        {/* Signature */}
                        <div className="text-right">
                            <div className="h-10 border-b border-slate-400 w-36 ml-auto mb-1 flex items-end justify-center">
                                <span className="font-serif italic text-xs text-slate-500">
                                    Authorized Signatory
                                </span>
                            </div>
                            <span className="text-[11px] font-bold text-slate-700 block">
                                Accounts Officer
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                                ABC Public School
                            </span>
                        </div>
                    </div>

                    {/* Disclaimer note */}
                    <div className="text-[10px] text-slate-400 mt-8 text-center border-t border-slate-100 pt-3">
                        This is a computer-generated fee receipt. Retain this invoice for academic verification, rebate, and tax documentation.
                    </div>
                </div>
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #official-receipt-print-area, #official-receipt-print-area * {
                        visibility: visible;
                    }
                    #official-receipt-print-area {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        margin: 0;
                        padding: 20px;
                        background: white !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default OfficialFeeReceiptModal;
