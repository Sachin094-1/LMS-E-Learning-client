'use client';

import DashboardHeader from '@/app/components/Admin/DashboardHeader';
import AdminSidebar from '@/app/components/Admin/sidebar/AdminSidebar';
import AllUsers from '@/app/components/Admin/Users/AllUsers';
import AdminProtected from '@/app/hooks/adminProtected';
import Heading from '@/app/utils/Heading';
import { FC } from 'react';

const Page: FC = () => {
    return (
        <AdminProtected>
            <Heading
                title="All Users - LMS Admin"
                description="Manage all registered users on LMS E-Learning"
                keywords="users, admin, LMS"
            />
            <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
                <div className="w-[16%] shrink-0">
                    <AdminSidebar />
                </div>
                <div className="flex-1 min-w-0 overflow-y-auto">
                    <DashboardHeader />
                    <AllUsers />
                </div>
            </div>
        </AdminProtected>
    );
};

export default Page;
