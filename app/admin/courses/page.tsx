'use client';

import AllCourses from '@/app/components/Admin/Course/AllCourses';
import DashboardHeader from '@/app/components/Admin/DashboardHeader';
import AdminSidebar from '@/app/components/Admin/sidebar/AdminSidebar';
import AdminProtected from '@/app/hooks/adminProtected';
import Heading from '@/app/utils/Heading';
import { FC } from 'react';

const Page: FC = () => {
    return (
        <AdminProtected>
            <Heading
                title="Live Courses - LMS Admin"
                description="Manage all published courses on LMS E-Learning"
                keywords="courses, admin, LMS"
            />
            {/* Sidebar is position:fixed at left:0 width:16% — content must be offset with ml-[16%] */}
            <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
                <div className="w-[16%] shrink-0">
                    <AdminSidebar />
                </div>
                <div className="flex-1 min-w-0 overflow-y-auto">
                    <DashboardHeader />
                    <AllCourses />
                </div>
            </div>
        </AdminProtected>
    );
};

export default Page;
