import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import api from "../services/api";

interface TenantSettings {
    themeColor: string;
    logoUrl?: string;
    customName?: string;
}

interface Tenant {
    name: string;
    code: string;
    subdomain: string;
    logo?: string;
    settings: TenantSettings;
    subscriptionPlan: string;
}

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

    const rHex = Math.round(R).toString(16).padStart(2, '0');
    const gHex = Math.round(G).toString(16).padStart(2, '0');
    const bHex = Math.round(B).toString(16).padStart(2, '0');

    return `#${rHex}${gHex}${bHex}`;
};

const applyThemeColor = (hex: string) => {
    if (!hex) return;
    try {
        // Set CSS variables for Tailwind integration
        document.documentElement.style.setProperty('--color-blue-500', hex);
        document.documentElement.style.setProperty('--color-blue-600', hex);
        document.documentElement.style.setProperty('--color-blue-700', adjustBrightness(hex, -20));
        document.documentElement.style.setProperty('--color-blue-50', adjustBrightness(hex, 90));
    } catch (e) {
        console.error("Failed to apply theme color:", e);
    }
};

export const TenantProvider = ({ children }: { children: ReactNode }) => {
    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [subdomain, setSubdomain] = useState<string | null>(null);
    const [isPlatformRoot, setIsPlatformRoot] = useState(true);

    const detectSubdomain = () => {
        const hostname = window.location.hostname;
        const parts = hostname.split(".");
        if (parts.length >= 3) {
            const first = parts[0].toLowerCase();
            if (first !== "www" && first !== "localhost" && first !== "127") {
                return first;
            }
        }
        return localStorage.getItem("tenantSubdomain") || null;
    };

    const fetchTenantProfile = async () => {
        const sub = detectSubdomain();
        setSubdomain(sub);

        if (!sub) {
            setIsPlatformRoot(true);
            setTenant(null);
            setLoading(false);
            return;
        }

        setIsPlatformRoot(false);
        try {
            const response = await api.get<{ data: Tenant }>("/auth/school-profile");
            const data = response.data.data;
            setTenant(data);
            
            // Apply school branding
            if (data.settings?.themeColor) {
                applyThemeColor(data.settings.themeColor);
            }
            setError(null);
        } catch (err: any) {
            console.error("Failed to load school tenant:", err);
            setError(err.response?.data?.message || "School organization not found.");
            setTenant(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTenantProfile();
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
