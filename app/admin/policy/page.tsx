'use client';

import DashboardHeader from '@/app/components/Admin/DashboardHeader';
import PolicyEditor from '@/app/components/Admin/Layout/PolicyEditor';
import AdminSidebar from '@/app/components/Admin/sidebar/AdminSidebar';
import AdminProtected from '@/app/hooks/adminProtected';
import Heading from '@/app/utils/Heading';
import { FC } from 'react';

const Page: FC = () => (
    <AdminProtected>
        <Heading
            title="Policy Page - LMS Admin"
            description="Manage the Policy page content"
            keywords="policy, admin, LMS"
        />
        <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
            <div className="w-[16%] shrink-0">
                <AdminSidebar />
            </div>
            <div className="flex-1 min-w-0 overflow-y-auto">
                <DashboardHeader />
                <PolicyEditor />
            </div>
        </div>
    </AdminProtected>
);

export default Page;
