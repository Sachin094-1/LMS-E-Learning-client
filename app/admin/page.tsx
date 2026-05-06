'use client';

import DashboardHero from "../components/Admin/DashboardHero";
import AdminSidebar from "../components/Admin/sidebar/AdminSidebar";
import AdminProtected from "../hooks/adminProtected";
import Heading from "../utils/Heading";

const Page = () => {
    return (
        <AdminProtected>
            <Heading
                title="Dashboard - LMS Admin"
                description="LMS platform admin dashboard with analytics overview"
                keywords="dashboard, analytics, admin, LMS"
            />
            <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
                <div className="w-[16%] shrink-0">
                    <AdminSidebar />
                </div>
                <div className="flex-1 min-w-0 overflow-y-auto">
                    <DashboardHero />
                </div>
            </div>
        </AdminProtected>
    );
};

export default Page;
