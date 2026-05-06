'use client';

import DashboardHeader from '@/app/components/Admin/DashboardHeader';
import FaqEditor from '@/app/components/Admin/Layout/FaqEditor';
import AdminSidebar from '@/app/components/Admin/sidebar/AdminSidebar';
import AdminProtected from '@/app/hooks/adminProtected';
import Heading from '@/app/utils/Heading';
import { FC } from 'react';

const Page: FC = () => {
    return (
        <AdminProtected>
            <Heading
                title="FAQ - LMS Admin"
                description="Manage frequently asked questions for the LMS platform"
                keywords="faq, admin, LMS"
            />
            <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
                <div className="w-[16%] shrink-0">
                    <AdminSidebar />
                </div>
                <div className="flex-1 min-w-0 overflow-y-auto">
                    <DashboardHeader />
                    <FaqEditor />
                </div>
            </div>
        </AdminProtected>
    );
};

export default Page;
