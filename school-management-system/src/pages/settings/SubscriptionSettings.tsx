import { useEffect, useState, type FormEvent } from "react";
import {
    CreditCard,
    Calendar,
    ShieldCheck,
    Sparkles,
    Loader2,
    CheckCircle2,
    Zap,
    Building2,
    Users,
    Clock,
    X,
    XCircle,
    Receipt,
    AlertTriangle
} from "lucide-react";
import api from "../../services/api";
import { useTenant } from "../../context/TenantProvider";
import toast from "react-hot-toast";

interface PlanItem {
    _id: string;
    name: string;
    slug: string;
    description: string;
    priceMonthly: number;
    priceYearly: number;
    maxStudents: number;
    maxTeachers: number;
    features: string[];
    isPopular?: boolean;
}

interface SchoolInvoice {
    _id: string;
    invoiceNumber: string;
    plan: string;
    amount: number;
    billingCycle: string;
    status: "PAID" | "PENDING" | "PENDING_APPROVAL" | "REJECTED" | "FAILED" | "CANCELLED";
    paymentMethod: string;
    transactionId: string;
    rejectionReason?: string;
    createdAt: string;
}

interface SubscriptionOverviewData {
    school: {
        _id: string;
        name: string;
        code: string;
        subdomain: string;
        subscriptionPlan: string;
        subscriptionStatus: string;
        subscriptionExpiresAt: string;
    };
    usage: {
        studentCount: number;
        teacherCount: number;
        maxStudents: number;
        maxTeachers: number;
    };
    plans: PlanItem[];
    invoices: SchoolInvoice[];
    paymentInfo: {
        platformName: string;
        supportEmail: string;
        supportPhone: string;
        upiId: string;
        bankDetails: string;
        razorpayEnabled: boolean;
    };
}

interface RazorpaySuccessResponse {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

type RazorpayCtor = new (options: Record<string, unknown>) => { open: () => void };

const getWindowRazorpay = (): RazorpayCtor | undefined =>
    (window as unknown as { Razorpay?: RazorpayCtor }).Razorpay;

const loadRazorpayScript = (): Promise<boolean> => {
    if (getWindowRazorpay()) return Promise.resolve(true);
    return new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

const getErrorMessage = (err: unknown, fallback: string): string => {
    if (typeof err === "object" && err !== null && "response" in err) {
        const resp = (err as { response?: { data?: { message?: string } } }).response;
        if (resp?.data?.message) return resp.data.message;
    }
    return fallback;
};

export default function SubscriptionSettings() {
    const { reloadTenant } = useTenant();
    const [overview, setOverview] = useState<SubscriptionOverviewData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">("YEARLY");
    const [renderTimestamp, setRenderTimestamp] = useState(() => Date.now());

    // Checkout Modal State
    const [selectedPlanForBuy, setSelectedPlanForBuy] = useState<PlanItem | null>(null);
    const [checkoutTab, setCheckoutTab] = useState<"RAZORPAY" | "MANUAL">("MANUAL");
    const [submitting, setSubmitting] = useState(false);
    const [manualForm, setManualForm] = useState({
        paymentMethod: "UPI",
        transactionId: "",
        notes: ""
    });

    const loadOverview = async () => {
        try {
            const res = await api.get<{ data: SubscriptionOverviewData }>("/finance/subscription-overview");
            setOverview(res.data.data);
            setRenderTimestamp(Date.now());
            setError("");
            if (res.data.data.paymentInfo.razorpayEnabled) {
                setCheckoutTab("RAZORPAY");
            }
        } catch (err: unknown) {
            setError(getErrorMessage(err, "Unable to load subscription details."));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        api.get<{ data: SubscriptionOverviewData }>("/finance/subscription-overview")
            .then((res) => {
                if (!active) return;
                setOverview(res.data.data);
                if (res.data.data.paymentInfo.razorpayEnabled) {
                    setCheckoutTab("RAZORPAY");
                }
            })
            .catch((err: unknown) => {
                if (!active) return;
                setError(getErrorMessage(err, "Unable to load subscription details."));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleRazorpayCheckout = async () => {
        if (!selectedPlanForBuy || !overview) return;
        setSubmitting(true);
        try {
            const loaded = await loadRazorpayScript();
            const RazorpayClass = getWindowRazorpay();
            if (!loaded || !RazorpayClass) {
                toast.error("Unable to load Razorpay checkout. Please use UPI / Bank Transfer instead.");
                setCheckoutTab("MANUAL");
                return;
            }

            const orderRes = await api.post<{
                data: {
                    orderId: string;
                    amount: number;
                    currency: string;
                    keyId: string;
                    planSlug: string;
                    planName: string;
                    billingCycle: "MONTHLY" | "YEARLY";
                };
            }>("/finance/subscription/create-order", {
                planSlug: selectedPlanForBuy.slug,
                billingCycle
            });

            const orderData = orderRes.data.data;

            const rzp = new RazorpayClass({
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: overview.paymentInfo.platformName || "Nexora Lab Technologies",
                description: `${orderData.planName} (${orderData.billingCycle})`,
                order_id: orderData.orderId,
                prefill: {
                    name: overview.school.name
                },
                theme: { color: "#2563eb" },
                handler: async (response: RazorpaySuccessResponse) => {
                    try {
                        await api.post("/finance/subscription/verify-payment", {
                            planSlug: orderData.planSlug,
                            billingCycle: orderData.billingCycle,
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature
                        });
                        toast.success(`Subscribed to ${orderData.planName}! Plan activated.`);
                        setSelectedPlanForBuy(null);
                        await loadOverview();
                        await reloadTenant();
                    } catch (err: unknown) {
                        toast.error(getErrorMessage(err, "Payment verification failed."));
                    }
                }
            });
            rzp.open();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Could not start online checkout."));
        } finally {
            setSubmitting(false);
        }
    };

    const handleManualRequestSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!selectedPlanForBuy || !manualForm.transactionId.trim()) {
            toast.error("Please enter your UPI / Bank UTR Transaction Reference.");
            return;
        }
        setSubmitting(true);
        try {
            await api.post("/finance/subscription/request-upgrade", {
                planSlug: selectedPlanForBuy.slug,
                billingCycle,
                paymentMethod: manualForm.paymentMethod,
                transactionId: manualForm.transactionId.trim(),
                notes: manualForm.notes.trim()
            });
            toast.success("Upgrade request submitted! Super Admin will verify your payment and activate the plan.");
            setSelectedPlanForBuy(null);
            setManualForm({ paymentMethod: "UPI", transactionId: "", notes: "" });
            await loadOverview();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to submit upgrade request."));
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (error || !overview) {
        return (
            <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <span>{error || "Unable to load subscription profile."}</span>
            </div>
        );
    }

    const { school, usage, plans, invoices, paymentInfo } = overview;
    const expiryDate = new Date(school.subscriptionExpiresAt);
    const daysLeft = Math.max(0, Math.ceil((expiryDate.getTime() - renderTimestamp) / (1000 * 60 * 60 * 24)));
    const pendingRequests = invoices.filter((i) => i.status === "PENDING_APPROVAL");
    const quotaPercent = usage.maxStudents > 0 ? Math.min(100, Math.round((usage.studentCount / usage.maxStudents) * 100)) : 0;

    return (
        <div className="space-y-6 max-w-7xl pb-12 font-sans">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Institution Admin</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Billing &amp; Cloud Subscriptions</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <CreditCard size={24} />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight truncate">
                            Institutional Cloud Subscription &amp; Licenses
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500">
                            Manage tenant SaaS plan, student quotas, online checkout, and payment approval status
                        </p>
                    </div>
                </div>

                <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold border shrink-0 self-start sm:self-center ${
                        daysLeft <= 0
                            ? "bg-rose-50 border-rose-200 text-rose-700"
                            : school.subscriptionStatus === "TRIAL"
                            ? "bg-amber-50 border-amber-200 text-amber-700"
                            : "bg-emerald-50 border-emerald-200 text-emerald-700"
                    }`}
                >
                    <span
                        className={`h-2 w-2 rounded-full ${
                            daysLeft <= 0 ? "bg-rose-500" : school.subscriptionStatus === "TRIAL" ? "bg-amber-500 animate-pulse" : "bg-emerald-500 animate-pulse"
                        }`}
                    />
                    {daysLeft <= 0 ? "Subscription Expired" : `${school.subscriptionPlan} (${school.subscriptionStatus})`}
                </span>
            </div>

            {/* Pending Approval Notice */}
            {pendingRequests.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-start gap-2.5">
                        <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                            <div className="font-extrabold">
                                {pendingRequests.length} Plan Upgrade Request{pendingRequests.length > 1 ? "s" : ""} Awaiting Super Admin Approval
                            </div>
                            <p className="text-amber-800 mt-0.5">
                                Latest reference: <span className="font-mono font-bold">{pendingRequests[0].transactionId}</span> ({pendingRequests[0].plan} • ₹{pendingRequests[0].amount.toLocaleString("en-IN")}). Your plan activates as soon as Super Admin verifies it.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* KPI Cards */}
            <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Current Package</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700"><Sparkles size={14} /></div>
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{school.subscriptionPlan} Tier</p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Status: {school.subscriptionStatus}</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">License Validity</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700"><Calendar size={14} /></div>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 mt-1 tabular-nums">{daysLeft} Days</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Expires {expiryDate.toLocaleDateString()}</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Student Quota</span>
                        <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700"><Users size={14} /></div>
                    </div>
                    <p className="text-2xl font-black text-purple-600 mt-1 tabular-nums">
                        {usage.studentCount.toLocaleString("en-IN")} / {usage.maxStudents.toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">{quotaPercent}% capacity used • {usage.teacherCount} Teachers</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Dedicated Tenant</span>
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700"><Building2 size={14} /></div>
                    </div>
                    <p className="text-xl sm:text-2xl font-black text-amber-700 mt-1 font-mono truncate">{school.subdomain || school.code}</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Code: {school.code}</p>
                </div>
            </div>

            {/* Available Plans + Billing Cycle Toggle */}
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-black text-slate-900">Upgrade or Renew Plan</h2>
                        <p className="text-xs text-slate-500">Choose billing cycle and select a plan to pay online or submit UPI/Bank verification</p>
                    </div>
                    <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold self-start sm:self-center">
                        <button
                            type="button"
                            onClick={() => setBillingCycle("MONTHLY")}
                            className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                                billingCycle === "MONTHLY" ? "bg-white text-blue-600 shadow-xs" : "text-slate-600"
                            }`}
                        >
                            Monthly
                        </button>
                        <button
                            type="button"
                            onClick={() => setBillingCycle("YEARLY")}
                            className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                                billingCycle === "YEARLY" ? "bg-white text-blue-600 shadow-xs" : "text-slate-600"
                            }`}
                        >
                            Yearly (Save More)
                        </button>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {plans
                        .filter((p) => p.slug !== "FREE")
                        .map((plan) => {
                            const price = billingCycle === "MONTHLY" ? plan.priceMonthly : plan.priceYearly;
                            const isCurrent = school.subscriptionPlan === plan.slug && school.subscriptionStatus === "ACTIVE";
                            return (
                                <div
                                    key={plan._id}
                                    className={`rounded-2xl border bg-white p-6 flex flex-col justify-between space-y-6 relative overflow-hidden transition hover:shadow-md ${
                                        plan.isPopular ? "border-2 border-blue-600 shadow-md" : "border-slate-200 shadow-xs"
                                    }`}
                                >
                                    {isCurrent && (
                                        <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-1 rounded-bl-xl">
                                            Current Plan
                                        </div>
                                    )}

                                    <div className="space-y-4">
                                        <div>
                                            <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 uppercase tracking-wider">
                                                {plan.slug}
                                            </span>
                                            <h3 className="text-xl font-black text-slate-900 mt-2">{plan.name}</h3>
                                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{plan.description}</p>
                                        </div>

                                        <div className="flex items-baseline gap-1 tabular-nums">
                                            <span className="text-3xl font-black text-slate-900">₹{price.toLocaleString("en-IN")}</span>
                                            <span className="text-xs font-bold text-slate-400">
                                                / {billingCycle === "MONTHLY" ? "month" : "year"}
                                            </span>
                                        </div>

                                        <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                                            <li className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                                                <span>Up to <strong>{plan.maxStudents.toLocaleString("en-IN")}</strong> Students &amp; <strong>{plan.maxTeachers}</strong> Teachers</span>
                                            </li>
                                            {plan.features.map((feat, idx) => (
                                                <li key={idx} className="flex items-center gap-2">
                                                    <CheckCircle2 size={14} className="text-blue-500 shrink-0" />
                                                    <span>{feat}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <button
                                        onClick={() => setSelectedPlanForBuy(plan)}
                                        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-xs transition cursor-pointer ${
                                            plan.isPopular
                                                ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20"
                                                : "bg-slate-900 hover:bg-slate-800 text-white"
                                        }`}
                                    >
                                        <Zap size={14} />
                                        <span>{isCurrent ? `Extend ${plan.name}` : `Buy / Upgrade to ${plan.name}`}</span>
                                    </button>
                                </div>
                            );
                        })}
                </div>
            </div>

            {/* School Invoices & Approval Request History */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Receipt className="h-4 w-4 text-blue-600" />
                        <h3 className="font-black text-slate-900 text-sm">Billing History &amp; Plan Requests</h3>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">{invoices.length} Records</span>
                </div>

                {invoices.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                        No billing transactions or upgrade requests recorded yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-slate-50 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-200 whitespace-nowrap">
                                    <th className="px-5 py-3">Ref #</th>
                                    <th className="px-5 py-3">Plan / Cycle</th>
                                    <th className="px-5 py-3">Amount</th>
                                    <th className="px-5 py-3">Method &amp; UTR</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3 text-right">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {invoices.map((inv) => (
                                    <tr key={inv._id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 font-mono font-bold text-slate-900 whitespace-nowrap">{inv.invoiceNumber}</td>
                                        <td className="px-5 py-3.5 whitespace-nowrap">
                                            <span className="font-bold text-slate-800">{inv.plan}</span>
                                            <span className="text-[10px] text-slate-400 block">{inv.billingCycle}</span>
                                        </td>
                                        <td className="px-5 py-3.5 font-black text-slate-900 tabular-nums whitespace-nowrap">
                                            ₹{inv.amount.toLocaleString("en-IN")}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="font-bold text-slate-700">{inv.paymentMethod}</div>
                                            <div className="text-[10px] font-mono text-slate-400">{inv.transactionId}</div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                                    inv.status === "PAID"
                                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                        : inv.status === "PENDING_APPROVAL"
                                                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                                                        : inv.status === "REJECTED"
                                                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                                                        : "bg-slate-100 text-slate-600 border border-slate-200"
                                                }`}
                                            >
                                                {inv.status === "REJECTED" && <XCircle className="h-3 w-3" />}
                                                {inv.status.replace("_", " ")}
                                            </span>
                                            {inv.status === "REJECTED" && inv.rejectionReason && (
                                                <div className="text-[10px] text-rose-600 mt-1">{inv.rejectionReason}</div>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-right text-slate-500 tabular-nums whitespace-nowrap">
                                            {new Date(inv.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Checkout / Upgrade Request Modal */}
            {selectedPlanForBuy && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <div className="w-full max-w-lg max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="text-base sm:text-lg font-black text-slate-900">
                                    Activate {selectedPlanForBuy.name}
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                                    {billingCycle} Billing • Payable Amount:{" "}
                                    <strong className="text-blue-700">
                                        ₹{(billingCycle === "MONTHLY" ? selectedPlanForBuy.priceMonthly : selectedPlanForBuy.priceYearly).toLocaleString("en-IN")}
                                    </strong>
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedPlanForBuy(null)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
                            {/* Payment Method Switch */}
                            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 font-bold">
                                <button
                                    type="button"
                                    onClick={() => setCheckoutTab("RAZORPAY")}
                                    disabled={!paymentInfo.razorpayEnabled}
                                    className={`py-2 px-3 rounded-lg transition cursor-pointer disabled:opacity-50 ${
                                        checkoutTab === "RAZORPAY" ? "bg-white text-blue-600 shadow-xs" : "text-slate-600"
                                    }`}
                                >
                                    Online (Razorpay)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCheckoutTab("MANUAL")}
                                    className={`py-2 px-3 rounded-lg transition cursor-pointer ${
                                        checkoutTab === "MANUAL" ? "bg-white text-blue-600 shadow-xs" : "text-slate-600"
                                    }`}
                                >
                                    UPI / Bank Transfer
                                </button>
                            </div>

                            {checkoutTab === "RAZORPAY" && paymentInfo.razorpayEnabled ? (
                                <div className="space-y-4 p-4 rounded-2xl bg-blue-50/60 border border-blue-200">
                                    <div className="flex items-start gap-2.5 text-blue-900">
                                        <ShieldCheck className="h-5 w-5 text-blue-600 shrink-0" />
                                        <div>
                                            <div className="font-bold">Instant Activation via Razorpay</div>
                                            <p className="text-[11px] text-blue-800 mt-0.5 leading-relaxed">
                                                Pay via UPI, NetBanking, or Corporate Card. Your invoice and {selectedPlanForBuy.name} license activate immediately upon verification.
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleRazorpayCheckout}
                                        disabled={submitting}
                                        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                                        <span>
                                            Pay ₹{(billingCycle === "MONTHLY" ? selectedPlanForBuy.priceMonthly : selectedPlanForBuy.priceYearly).toLocaleString("en-IN")} Now
                                        </span>
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleManualRequestSubmit} className="space-y-4">
                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                                        <div className="font-black text-slate-900 uppercase tracking-wider text-[10px]">
                                            Pay to {paymentInfo.platformName}
                                        </div>
                                        {paymentInfo.upiId ? (
                                            <div>
                                                <span className="text-slate-500">UPI ID:</span>{" "}
                                                <span className="font-mono font-bold text-blue-700 select-all">{paymentInfo.upiId}</span>
                                            </div>
                                        ) : null}
                                        {paymentInfo.bankDetails ? (
                                            <div className="whitespace-pre-line text-slate-700">{paymentInfo.bankDetails}</div>
                                        ) : null}
                                        {!paymentInfo.upiId && !paymentInfo.bankDetails && (
                                            <div className="text-slate-600">
                                                Transfer via UPI/NEFT or contact {paymentInfo.supportPhone} ({paymentInfo.supportEmail}), then submit your UTR reference below for Super Admin approval.
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                                            Payment Method *
                                        </label>
                                        <select
                                            value={manualForm.paymentMethod}
                                            onChange={(e) => setManualForm({ ...manualForm, paymentMethod: e.target.value })}
                                            className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold"
                                        >
                                            <option value="UPI">UPI / PhonePe / GPay</option>
                                            <option value="BANK_TRANSFER">Bank NEFT / IMPS / RTGS</option>
                                            <option value="CHEQUE">Cheque</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                                            Transaction ID / UTR Reference # *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. 412398765432 or NEFT-99221"
                                            value={manualForm.transactionId}
                                            onChange={(e) => setManualForm({ ...manualForm, transactionId: e.target.value })}
                                            className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-mono"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                                            Remarks (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Sender name / transfer date"
                                            value={manualForm.notes}
                                            onChange={(e) => setManualForm({ ...manualForm, notes: e.target.value })}
                                            className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Payment for Super Admin Approval"}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
