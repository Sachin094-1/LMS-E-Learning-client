'use client';

import { FC } from 'react';
import { useParams } from 'next/navigation';
import AdminProtected from '@/app/hooks/adminProtected';
import Heading from '@/app/utils/Heading';
import AdminSidebar from '@/app/components/Admin/sidebar/AdminSidebar';
import DashboardHeader from '@/app/components/Admin/DashboardHeader';
import EditCourse from '@/app/components/Admin/Course/EditCourse';

const Page: FC = () => {
    const params = useParams();
    const id = params?.id as string;

    return (
        <AdminProtected>
            <Heading
                title="Edit Course - LMS Admin"
                description="Edit and update a course on LMS E-Learning"
                keywords="edit course, admin, LMS"
            />
            <div className="flex h-screen">
                <div className="1500px:w-[16%] w-1/5">
                    <AdminSidebar />
                </div>
                <div className="w-[85%] overflow-y-auto">
                    <DashboardHeader />
                    <EditCourse courseId={id} />
                </div>
            </div>
        </AdminProtected>
    );
};

export default Page;
