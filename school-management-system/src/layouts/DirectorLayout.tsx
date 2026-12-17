import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/sidebar/Sidebar";
import Header from "../components/header/Header";

const DirectorLayout = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* Sidebar Shell */}
            <Sidebar 
                collapsed={collapsed} 
                mobileOpen={mobileOpen} 
                setMobileOpen={setMobileOpen} 
            />

            {/* Main Section Shell */}
            <div 
                className={`flex flex-1 flex-col overflow-x-clip min-w-0 transition-all duration-300 ${
                    collapsed ? "lg:pl-20" : "lg:pl-64"
                }`}
            >
                {/* Header */}
                <Header 
                    collapsed={collapsed}
                    setCollapsed={setCollapsed}
                    setMobileOpen={setMobileOpen} 
                />

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto overflow-x-clip p-3 xs:p-4 sm:p-6 md:p-8 min-w-0">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DirectorLayout;