'use client';

import DashboardHeader from '@/app/components/Admin/DashboardHeader';
import AdminSidebar from '@/app/components/Admin/sidebar/AdminSidebar';
import AdminProtected from '@/app/hooks/adminProtected';
import Heading from '@/app/utils/Heading';
import { FC } from 'react';

const Page: FC = () => {
    return (
        <AdminProtected>
            <Heading title="Settings - LMS Admin" description="Admin settings" keywords="settings, admin, LMS" />
            <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
                <div className="w-[16%] shrink-0"><AdminSidebar /></div>
                <div className="flex-1 min-w-0 overflow-y-auto">
                    <DashboardHeader />
                    <div className="flex items-center justify-center h-64">
                        <p className="text-gray-400 font-Poppins text-[16px]">Settings — coming soon</p>
                    </div>
                </div>
            </div>
        </AdminProtected>
    );
};

export default Page;
