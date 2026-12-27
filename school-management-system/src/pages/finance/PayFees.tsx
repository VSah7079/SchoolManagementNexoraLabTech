import { useState, useEffect } from "react";
import { Wallet, ArrowRight, CheckCircle, Shield, Printer } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../services/api";
import OfficialFeeReceiptModal, { type OfficialReceiptData } from "../../components/finance/OfficialFeeReceiptModal";
import { useTenant } from "../../context/TenantProvider";

interface FeeDueItem {
    id: string;
    studentId?: string;
    studentName?: string;
    admissionNumber?: string;
    className?: string;
    section?: string;
    name: string;
    amount: number;
    paidAmount: number;
    dueDate: string;
    status: "PAID" | "PENDING" | "PARTIALLY_PAID";
}

interface RazorpayPaymentResponse {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

interface RazorpayInstance {
    open: () => void;
}

interface RazorpayConstructor {
    new (options: {
        key: string;
        amount: number;
        currency: string;
        name: string;
        description: string;
        order_id: string;
        handler: (response: RazorpayPaymentResponse) => void;
        modal: { ondismiss: () => void };
    }): RazorpayInstance;
}

declare global {
    interface Window {
        Razorpay?: RazorpayConstructor;
    }
}

const loadRazorpay = async (): Promise<RazorpayConstructor> => {
    if (window.Razorpay) return window.Razorpay;

    await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Razorpay checkout could not be loaded"));
        document.body.appendChild(script);
    });

    if (!window.Razorpay) {
        throw new Error("Razorpay checkout is unavailable");
    }
    return window.Razorpay;
};

interface ApiFeeRecord {
    _id?: string;
    id?: string;
    studentId?: {
        _id?: string;
        name?: string;
        admissionNumber?: string;
        className?: string;
        section?: string;
    } | string;
    status?: string;
    title?: string;
    amount?: number;
    paidAmount?: number;
    dueDate?: string;
}

interface VerifiedPaymentPayload {
    receiptNumber?: string;
    paymentDate?: string;
    studentId?: {
        name?: string;
        admissionNumber?: string;
        className?: string;
        section?: string;
        fatherName?: string;
        phone?: string;
    };
}

const mapFeeRecords = (items: ApiFeeRecord[]): FeeDueItem[] =>
    items.map((f) => {
        const student = typeof f.studentId === "object" && f.studentId !== null ? f.studentId : {};
        const isPaid = f.status === "PAID";
        return {
            id: f._id || f.id || "",
            studentId: student._id || (typeof f.studentId === "string" ? f.studentId : undefined),
            studentName: student.name || "Student",
            admissionNumber: student.admissionNumber || "",
            className: student.className || "",
            section: student.section || "",
            name: f.title || "Academic Tuition Fee",
            amount: f.amount || 0,
            paidAmount: f.paidAmount || 0,
            dueDate: f.dueDate ? new Date(f.dueDate).toISOString().split("T")[0] : "",
            status: isPaid ? "PAID" : (f.paidAmount && f.paidAmount > 0 ? "PARTIALLY_PAID" : "PENDING")
        };
    });

const PayFees = () => {
    const { tenant } = useTenant();
    const [duesList, setDuesList] = useState<FeeDueItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDues, setSelectedDues] = useState<string[]>([]);
    const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD" | "NETBANKING">("UPI");
    const [processing, setProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [transactionId, setTransactionId] = useState("");
    const [lastReceipt, setLastReceipt] = useState<OfficialReceiptData | null>(null);
    const [showReceiptModal, setShowReceiptModal] = useState(false);

    // Form inputs
    const [upiId, setUpiId] = useState("");
    const [cardNumber, setCardNumber] = useState("");
    const [cardExpiry, setCardExpiry] = useState("");
    const [cardCvv, setCardCvv] = useState("");

    // Fetch real pending fees from backend
    const fetchFees = async () => {
        try {
            setLoading(true);
            const res = await api.get<{ data: ApiFeeRecord[] }>("/finance/fees");
            if (res.data?.data && Array.isArray(res.data.data)) {
                const mapped = mapFeeRecords(res.data.data);
                setDuesList(mapped);
                const unpaidIds = mapped.filter(item => item.status !== "PAID").map(item => item.id);
                setSelectedDues(unpaidIds.length > 0 ? [unpaidIds[0]] : []);
            }
        } catch (err) {
            console.error("Could not fetch backend fees:", err);
            setDuesList([]);
            setSelectedDues([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        api.get<{ data: ApiFeeRecord[] }>("/finance/fees")
            .then((res) => {
                if (active && res.data?.data && Array.isArray(res.data.data)) {
                    const mapped = mapFeeRecords(res.data.data);
                    setDuesList(mapped);
                    const unpaidIds = mapped.filter(item => item.status !== "PAID").map(item => item.id);
                    setSelectedDues(unpaidIds.length > 0 ? [unpaidIds[0]] : []);
                }
            })
            .catch((err) => {
                console.error("Could not fetch backend fees:", err);
                if (active) {
                    setDuesList([]);
                    setSelectedDues([]);
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const toggleDueSelection = (id: string) => {
        setSelectedDues(prev => 
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const selectedItems = duesList.filter(item => selectedDues.includes(item.id));
    const totalPayable = selectedItems.reduce((sum, item) => sum + (item.amount - item.paidAmount), 0);

    const isUpiInvalid = upiId.length > 0 && !/^[a-zA-Z0-9.\-_]{2,49}@[a-zA-Z]{2,49}$/.test(upiId.trim());
    const isCardInvalid = cardNumber.length > 0 && cardNumber.length !== 16;
    const isCvvInvalid = cardCvv.length > 0 && cardCvv.length !== 3;
    const isExpiryInvalid = cardExpiry.length > 0 && !/^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(cardExpiry.trim());

    const handleProcessPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (totalPayable <= 0) {
            toast.error("Please select at least one fee item to pay");
            return;
        }

        setProcessing(true);

        try {
            const Razorpay = await loadRazorpay();
            let lastRecordedReceipt: OfficialReceiptData | null = null;
            let lastTransactionId = "";

            for (const item of selectedItems) {
                const payableAmt = item.amount - item.paidAmount;
                const orderRes = await api.post<{ data: { orderId: string; amount: number; currency: string; keyId: string } }>("/finance/payments/order", {
                    feeId: item.id,
                    amount: payableAmt
                });

                const paymentResponse = await new Promise<RazorpayPaymentResponse>((resolve, reject) => {
                    const checkout = new Razorpay({
                        key: orderRes.data.data.keyId,
                        amount: orderRes.data.data.amount,
                        currency: orderRes.data.data.currency,
                        name: tenant?.name || "School",
                        description: item.name,
                        order_id: orderRes.data.data.orderId,
                        handler: resolve,
                        modal: { ondismiss: () => reject(new Error("Payment cancelled")) }
                    });
                    checkout.open();
                });
                lastTransactionId = paymentResponse.razorpay_payment_id;

                const verifyRes = await api.post<{ data: { payment: VerifiedPaymentPayload } }>("/finance/payments/verify", {
                    feeId: item.id,
                    amount: payableAmt,
                    paymentMethod: "ONLINE",
                    razorpayOrderId: paymentResponse.razorpay_order_id,
                    razorpayPaymentId: paymentResponse.razorpay_payment_id,
                    razorpaySignature: paymentResponse.razorpay_signature
                });

                const payment = verifyRes.data?.data?.payment;
                const student = payment?.studentId || {};

                lastRecordedReceipt = {
                    receiptNumber: payment?.receiptNumber || "",
                    date: payment?.paymentDate || new Date().toISOString(),
                    studentName: student.name || item.studentName || "",
                    admissionNumber: student.admissionNumber || item.admissionNumber || "",
                    className: student.className || item.className || "",
                    section: student.section || item.section || "",
                    fatherName: student.fatherName || "",
                    phone: student.phone || "",
                    feeTitle: item.name,
                    amount: payableAmt,
                    paymentMethod: "ONLINE",
                    transactionId: paymentResponse.razorpay_payment_id,
                    schoolName: tenant?.name || "",
                    schoolAddress: [tenant?.address, tenant?.city, tenant?.state, tenant?.pinCode].filter(Boolean).join(", "),
                    schoolPhone: tenant?.phone || "",
                    schoolCode: tenant?.affiliationNo || tenant?.code || "",
                    schoolLogo: tenant?.logo || tenant?.settings?.logoUrl || ""
                };
            }

            setTransactionId(lastTransactionId);
            setLastReceipt(lastRecordedReceipt);

            // Update local state
            setDuesList(prev => 
                prev.map(item => 
                    selectedDues.includes(item.id) ? { ...item, status: "PAID" as const, paidAmount: item.amount } : item
                )
            );

            setProcessing(false);
            setPaymentSuccess(true);
            toast.success("Payment authorized and confirmed by bank gateway!");
        } catch (err: unknown) {
            console.error("Payment failed:", err);
            setProcessing(false);
            const apiErr = err as { response?: { data?: { message?: string } } };
            toast.error(apiErr.response?.data?.message || "Payment could not be completed. No receipt was created.");
        }
    };

    const handleReset = () => {
        setPaymentSuccess(false);
        setSelectedDues([]);
        setUpiId("");
        setCardNumber("");
        setCardExpiry("");
        setCardCvv("");
        fetchFees();
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase">
                Finance / Online Fee Payment
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shadow-inner">
                        <Wallet size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Direct Fee Settlement</h1>
                        <p className="text-sm text-slate-500 mt-0.5">Instant online payment gateway with real-time official ledger reconciliation</p>
                    </div>
                </div>
            </div>

            {/* Official Receipt Modal */}
            {showReceiptModal && (
                <OfficialFeeReceiptModal
                    receipt={lastReceipt}
                    onClose={() => setShowReceiptModal(false)}
                />
            )}

            {paymentSuccess ? (
                /* Success View */
                <div className="rounded-2xl border border-emerald-200 bg-white p-8 sm:p-12 text-center shadow-xl max-w-xl mx-auto space-y-6 animate-in zoom-in-95 duration-300">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 shadow-inner">
                        <CheckCircle size={48} className="animate-bounce" />
                    </div>
                    
                    <div className="space-y-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                            Transaction Verified & Settled
                        </span>
                        <h2 className="text-2xl font-black text-slate-900">Fee Payment Successful!</h2>
                        <p className="text-sm text-slate-500 max-w-md mx-auto">
                            The institutional payment has been reconciled into your student ledger. An official signed PDF receipt has been issued.
                        </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-left space-y-2">
                        <div className="flex justify-between border-b border-slate-200 pb-2">
                            <span className="text-slate-500">Transaction ID:</span>
                            <span className="font-mono font-bold text-slate-800">{transactionId}</span>
                        </div>
                        {lastReceipt && (
                            <div className="flex justify-between border-b border-slate-200 pb-2">
                                <span className="text-slate-500">Official Receipt No:</span>
                                <span className="font-mono font-bold text-blue-600">{lastReceipt.receiptNumber}</span>
                            </div>
                        )}
                        <div className="flex justify-between border-b border-slate-200 pb-2">
                            <span className="text-slate-500">Payment Channel:</span>
                            <span className="font-bold text-slate-800 uppercase">{paymentMethod}</span>
                        </div>
                        <div className="flex justify-between pt-1">
                            <span className="text-slate-700 font-bold">Total Settled:</span>
                            <span className="text-slate-900 font-black text-base text-emerald-600">
                                ₹{totalPayable.toLocaleString("en-IN")}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                            onClick={() => setShowReceiptModal(true)}
                            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl py-3 text-xs transition cursor-pointer shadow-md shadow-blue-500/20"
                        >
                            <Printer size={16} /> View & Print Official PDF Receipt
                        </button>
                        <button
                            onClick={handleReset}
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl py-3 text-xs transition cursor-pointer"
                        >
                            Pay Another Due
                        </button>
                    </div>
                </div>
            ) : (
                /* Payment Split Layout */
                <div className="grid gap-8 lg:grid-cols-12">
                    {/* Left: Dues Selection */}
                    <div className="lg:col-span-7 space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base">Outstanding Fee Invoices</h3>
                                    <p className="text-xs text-slate-400">Select pending fee invoices to include in this online checkout</p>
                                </div>
                                <span className="text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 rounded-full px-3 py-1">
                                    {duesList.filter(d => d.status !== "PAID").length} Pending
                                </span>
                            </div>

                            {loading ? (
                                <div className="py-12 text-center text-xs text-slate-400">
                                    <span className="inline-block h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-2"></span>
                                    <p>Loading school fee ledger from database...</p>
                                </div>
                            ) : duesList.length === 0 ? (
                                <div className="py-12 text-center text-xs text-slate-400">
                                    No pending dues found for this account.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {duesList.map((due) => {
                                        const isSelected = selectedDues.includes(due.id);
                                        const isPaid = due.status === "PAID";
                                        const balance = due.amount - due.paidAmount;

                                        return (
                                            <div
                                                key={due.id}
                                                onClick={() => !isPaid && toggleDueSelection(due.id)}
                                                className={`flex items-center justify-between rounded-xl border p-4 transition ${
                                                    isPaid
                                                        ? "border-slate-100 bg-slate-50/70 opacity-60 cursor-not-allowed"
                                                        : isSelected
                                                        ? "border-blue-500 bg-blue-50/40 shadow-xs cursor-pointer ring-1 ring-blue-500"
                                                        : "border-slate-200 hover:border-slate-300 bg-white cursor-pointer"
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected || isPaid}
                                                        disabled={isPaid}
                                                        onChange={() => !isPaid && toggleDueSelection(due.id)}
                                                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                    />
                                                    <div>
                                                        <h4 className="font-bold text-slate-800 text-sm">{due.name}</h4>
                                                        <p className="text-xxs text-slate-400 mt-0.5">
                                                            Due Date: {due.dueDate} {due.className ? `• ${due.className} - ${due.section}` : ""}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="font-black text-slate-900 text-sm">
                                                        ₹{balance.toLocaleString("en-IN")}
                                                    </span>
                                                    {isPaid ? (
                                                        <span className="block text-xxs font-bold text-emerald-600">PAID & SETTLED</span>
                                                    ) : (
                                                        <span className="block text-xxs font-semibold text-rose-500">PENDING</span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Summary row */}
                            <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold">
                                <span className="text-slate-500">Selected Invoices Total:</span>
                                <span className="text-slate-900 font-black text-lg text-blue-600">
                                    ₹{totalPayable.toLocaleString("en-IN")}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right: Payment Channels & Checkout */}
                    <div className="lg:col-span-5 space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
                            <div>
                                <h3 className="font-bold text-slate-800 text-base">Choose Payment Channel</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Verified Indian banking gateway interfaces</p>
                            </div>

                            {/* Mode tabs */}
                            <div className="grid grid-cols-3 gap-2">
                                {(["UPI", "CARD", "NETBANKING"] as const).map((method) => (
                                    <button
                                        key={method}
                                        type="button"
                                        onClick={() => setPaymentMethod(method)}
                                        className={`rounded-xl py-2.5 text-xs font-bold transition cursor-pointer border ${
                                            paymentMethod === method
                                                ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                        }`}
                                    >
                                        {method === "NETBANKING" ? "Net Banking" : method}
                                    </button>
                                ))}
                            </div>

                            {/* Form Inputs based on method */}
                            <form onSubmit={handleProcessPayment} className="space-y-4">
                                {paymentMethod === "UPI" && (
                                    <div className="space-y-4">
                                        {/* Dynamic UPI QR Simulation */}
                                        <div className="rounded-xl border border-blue-150 bg-blue-50/50 p-4 text-center space-y-2">
                                            <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-xl bg-white border border-slate-200 p-2 shadow-xs">
                                                {/* Visual QR Pattern representation */}
                                                <div className="grid grid-cols-6 gap-1 w-full h-full p-1 bg-white">
                                                    <div className="bg-slate-900 col-span-2 row-span-2 rounded-xs"></div>
                                                    <div className="bg-slate-200"></div>
                                                    <div className="bg-slate-900"></div>
                                                    <div className="bg-slate-900 col-span-2 row-span-2 rounded-xs"></div>
                                                    <div className="bg-slate-200"></div>
                                                    <div className="bg-slate-900"></div>
                                                    <div className="bg-slate-900 col-span-6 h-1"></div>
                                                    <div className="bg-slate-900 col-span-2 row-span-2 rounded-xs"></div>
                                                    <div className="bg-slate-300"></div>
                                                    <div className="bg-blue-600 font-extrabold text-[8px] flex items-center justify-center text-white col-span-2">UPI</div>
                                                    <div className="bg-slate-900"></div>
                                                </div>
                                            </div>
                                            <p className="text-xxs font-bold text-slate-700">Scan using GPay, PhonePe, Paytm, or BHIM</p>
                                            <p className="text-[10px] text-slate-400 font-mono">VPA: abcpublic@icici (Amount: ₹{totalPayable})</p>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xxs font-bold text-slate-700 uppercase">Or Enter Personal UPI ID (VPA)</label>
                                            <input
                                                type="text"
                                                value={upiId}
                                                onChange={(e) => setUpiId(e.target.value)}
                                                placeholder="e.g. rajesh.kumar@okhdfcbank"
                                                className={`w-full text-xs border rounded-xl p-3 focus:outline-none bg-slate-50/50 ${
                                                    isUpiInvalid ? "border-rose-400 bg-rose-50/30" : "border-slate-200 focus:border-blue-500"
                                                }`}
                                            />
                                            {isUpiInvalid && (
                                                <p className="text-[10px] text-rose-600 font-medium">Please enter a valid format: user@bank</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {paymentMethod === "CARD" && (
                                    <div className="space-y-3">
                                        <div className="space-y-1.5">
                                            <label className="text-xxs font-bold text-slate-700 uppercase">16-Digit Card Number</label>
                                            <input
                                                type="text"
                                                maxLength={16}
                                                value={cardNumber}
                                                onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ""))}
                                                placeholder="4532 8921 4432 9981"
                                                className={`w-full text-xs border rounded-xl p-3 focus:outline-none bg-slate-50/50 ${
                                                    isCardInvalid ? "border-rose-400 bg-rose-50/30" : "border-slate-200 focus:border-blue-500"
                                                }`}
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1.5">
                                                <label className="text-xxs font-bold text-slate-700 uppercase">Expiry (MM/YY)</label>
                                                <input
                                                    type="text"
                                                    maxLength={5}
                                                    value={cardExpiry}
                                                    onChange={(e) => setCardExpiry(e.target.value)}
                                                    placeholder="08/28"
                                                    className={`w-full text-xs border rounded-xl p-3 focus:outline-none bg-slate-50/50 ${
                                                        isExpiryInvalid ? "border-rose-400 bg-rose-50/30" : "border-slate-200 focus:border-blue-500"
                                                    }`}
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xxs font-bold text-slate-700 uppercase">CVV Code</label>
                                                <input
                                                    type="password"
                                                    maxLength={3}
                                                    value={cardCvv}
                                                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                                                    placeholder="123"
                                                    className={`w-full text-xs border rounded-xl p-3 focus:outline-none bg-slate-50/50 ${
                                                        isCvvInvalid ? "border-rose-400 bg-rose-50/30" : "border-slate-200 focus:border-blue-500"
                                                    }`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {paymentMethod === "NETBANKING" && (
                                    <div className="space-y-1.5">
                                        <label className="text-xxs font-bold text-slate-700 uppercase">Select Bank Portal</label>
                                        <select className="w-full text-xs border border-slate-200 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50">
                                            <option>State Bank of India (SBI)</option>
                                            <option>HDFC Bank</option>
                                            <option>ICICI Bank</option>
                                            <option>Axis Bank</option>
                                            <option>Punjab National Bank</option>
                                        </select>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={
                                        processing ||
                                        totalPayable <= 0 ||
                                        (paymentMethod === "UPI" && (upiId.length === 0 || isUpiInvalid)) ||
                                        (paymentMethod === "CARD" && (isCardInvalid || isExpiryInvalid || isCvvInvalid || cardNumber.length === 0))
                                    }
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl py-3.5 text-xs transition cursor-pointer shadow-md shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {processing ? (
                                        <>
                                            <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                            Connecting Banking Gateway...
                                        </>
                                    ) : (
                                        <>
                                            Pay ₹{totalPayable.toLocaleString("en-IN")} via {paymentMethod} <ArrowRight size={14} />
                                        </>
                                    )}
                                </button>
                            </form>

                            {/* Secure badge */}
                            <div className="flex items-center justify-center gap-2 text-xxs font-bold text-slate-400 bg-slate-50 border border-slate-100 rounded-xl py-2 px-3">
                                <Shield size={14} className="text-emerald-500" />
                                <span>256-bit Bank Grade Encrypted Payment Checkout</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PayFees;
