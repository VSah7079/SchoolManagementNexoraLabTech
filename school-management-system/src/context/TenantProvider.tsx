/* eslint-disable react-refresh/only-export-components */
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import api from "../services/api";
import { extractHostSubdomain } from "../utils/tenant";

export interface TenantSettings {
    themeColor: string;
    logoUrl?: string;
    customName?: string;
    tagline?: string;
}

export interface Tenant {
    _id?: string;
    id?: string;
    name: string;
    code: string;
    subdomain: string;
    logo?: string;
    tagline?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    pinCode?: string;
    country?: string;
    website?: string;
    affiliationBoard?: string;
    affiliationNo?: string;
    accreditation?: string;
    establishedYear?: number | null;
    principalName?: string;
    directorName?: string;
    principalSignatureUrl?: string;
    directorSignatureUrl?: string;
    description?: string;
    settings: TenantSettings;
    subscriptionPlan: string;
}

export const resolveSchoolAssetUrl = (pathOrUrl?: string | null): string => {
    const raw = (pathOrUrl || "").trim();
    if (!raw) return "";
    if (
        raw.startsWith("http://") ||
        raw.startsWith("https://") ||
        raw.startsWith("data:")
    ) {
        return raw;
    }
    const base = String(import.meta.env.VITE_API_BASE_URL || "");
    const origin = base.replace(/\/api\/v1\/?$/, "");
    return `${origin}${raw.startsWith("/") ? raw : `/${raw}`}`;
};

export const formatSchoolAddress = (
    tenant?: { address?: string; city?: string; state?: string; pinCode?: string } | null
): string => {
    if (!tenant) return "";
    const parts: string[] = [];
    const seen = new Set<string>();
    const addPart = (value?: string) => {
        const clean = (value || "").trim();
        if (!clean) return;
        const lower = clean.toLowerCase();
        if (seen.has(lower)) return;
        if (parts.some((existing) => existing.toLowerCase().includes(lower))) return;
        seen.add(lower);
        parts.push(clean);
    };
    addPart(tenant.address);
    addPart(tenant.city);
    const statePin = [tenant.state?.trim(), tenant.pinCode?.trim()]
        .filter(Boolean)
        .join(" - ");
    addPart(statePin);
    return parts.join(", ");
};

interface TenantContextType {
    tenant: Tenant | null;
    loading: boolean;
    error: string | null;
    subdomain: string | null;
    isPlatformRoot: boolean;
    reloadTenant: () => Promise<void>;
}

const TenantContext = createContext<TenantContextType | null>(null);

const adjustBrightness = (hex: string, percent: number): string => {
    let hexClean = hex.replace("#", "");
    if (hexClean.length === 3) {
        hexClean = hexClean[0] + hexClean[0] + hexClean[1] + hexClean[1] + hexClean[2] + hexClean[2];
    }

    let R = parseInt(hexClean.substring(0, 2), 16);
    let G = parseInt(hexClean.substring(2, 4), 16);
    let B = parseInt(hexClean.substring(4, 6), 16);

    R = Math.max(0, Math.min(255, R + (percent > 0 ? (255 - R) * (percent / 100) : R * (percent / 100))));
    G = Math.max(0, Math.min(255, G + (percent > 0 ? (255 - G) * (percent / 100) : G * (percent / 100))));
    B = Math.max(0, Math.min(255, B + (percent > 0 ? (255 - B) * (percent / 100) : B * (percent / 100))));

    const rHex = Math.round(R).toString(16).padStart(2, "0");
    const gHex = Math.round(G).toString(16).padStart(2, "0");
    const bHex = Math.round(B).toString(16).padStart(2, "0");

    return `#${rHex}${gHex}${bHex}`;
};

const applyThemeColor = (hex: string) => {
    if (!hex) return;
    try {
        document.documentElement.style.setProperty("--color-blue-500", hex);
        document.documentElement.style.setProperty("--color-blue-600", hex);
        document.documentElement.style.setProperty("--color-blue-700", adjustBrightness(hex, -20));
        document.documentElement.style.setProperty("--color-blue-50", adjustBrightness(hex, 90));
    } catch (e) {
        console.error("Failed to apply theme color:", e);
    }
};

const shouldLoadTenant = (): { activeSub: string | null; hasSessionSchool: boolean } => {
    const hostSub = extractHostSubdomain(window.location.hostname);
    const storedSub = localStorage.getItem("tenantSubdomain");
    const superAdminSchoolId = localStorage.getItem("superadmin_school_id");
    const token = localStorage.getItem("token");
    let userSchoolId = "";
    try {
        const rawUser = localStorage.getItem("user");
        if (rawUser) {
            const parsed = JSON.parse(rawUser) as { schoolId?: string; role?: string };
            userSchoolId = parsed.schoolId || "";
        }
    } catch {
        userSchoolId = "";
    }
    const activeSub = hostSub || storedSub || null;
    const hasSessionSchool = Boolean(activeSub || superAdminSchoolId || (token && userSchoolId));
    return { activeSub, hasSessionSchool };
};

export const TenantProvider = ({ children }: { children: ReactNode }) => {
    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [loading, setLoading] = useState<boolean>(() => shouldLoadTenant().hasSessionSchool);
    const [error, setError] = useState<string | null>(null);
    const [subdomain, setSubdomain] = useState<string | null>(() => shouldLoadTenant().activeSub);
    const [isPlatformRoot, setIsPlatformRoot] = useState<boolean>(
        () => !extractHostSubdomain(window.location.hostname)
    );

    const fetchTenantProfile = useCallback(async () => {
        const hostSub = extractHostSubdomain(window.location.hostname);
        const { activeSub, hasSessionSchool } = shouldLoadTenant();

        setIsPlatformRoot(!hostSub);
        setSubdomain(activeSub);

        if (!hasSessionSchool) {
            setTenant(null);
            setLoading(false);
            return;
        }

        try {
            const response = await api.get<{ data: Tenant }>("/auth/school-profile");
            const data = response.data.data;
            setTenant(data);

            if (data.subdomain && !localStorage.getItem("tenantSubdomain")) {
                localStorage.setItem("tenantSubdomain", data.subdomain);
            }
            if (data.settings?.themeColor) {
                applyThemeColor(data.settings.themeColor);
            }
            setError(null);
        } catch (err: unknown) {
            console.error("Failed to load school tenant:", err);
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setError(axiosErr.response?.data?.message || "School organization not found.");
            setTenant(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const { hasSessionSchool } = shouldLoadTenant();
        if (!hasSessionSchool) {
            return;
        }

        let cancelled = false;
        api.get<{ data: Tenant }>("/auth/school-profile")
            .then((response) => {
                if (cancelled) return;
                const data = response.data.data;
                setTenant(data);
                if (data.subdomain && !localStorage.getItem("tenantSubdomain")) {
                    localStorage.setItem("tenantSubdomain", data.subdomain);
                }
                if (data.settings?.themeColor) {
                    applyThemeColor(data.settings.themeColor);
                }
                setError(null);
            })
            .catch((err: unknown) => {
                if (cancelled) return;
                console.error("Failed to load school tenant:", err);
                const axiosErr = err as { response?: { data?: { message?: string } } };
                setError(axiosErr.response?.data?.message || "School organization not found.");
                setTenant(null);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <TenantContext.Provider
            value={{
                tenant,
                loading,
                error,
                subdomain,
                isPlatformRoot,
                reloadTenant: fetchTenantProfile,
            }}
        >
            {children}
        </TenantContext.Provider>
    );
};

export const useTenant = () => {
    const context = useContext(TenantContext);
    if (!context) {
        throw new Error("useTenant must be used within TenantProvider");
    }
    return context;
};
