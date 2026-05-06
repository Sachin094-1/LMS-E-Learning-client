'use client';

import AnalyticsPage, { AnalyticsSection } from '@/app/components/Admin/Analytics/AnalyticsPage';
import { normaliseAnalytics } from '@/app/components/Admin/Analytics/normaliseAnalytics';
import DashboardHeader from '@/app/components/Admin/DashboardHeader';
import AdminSidebar from '@/app/components/Admin/sidebar/AdminSidebar';
import AdminProtected from '@/app/hooks/adminProtected';
import Heading from '@/app/utils/Heading';
import { useGetUsersAnalyticsQuery } from '@/redux/features/user/userApi';
import { FC } from 'react';

const UsersAnalyticsContent: FC = () => {
    const {
        data: usersData,
        isLoading: usersLoading,
        isError: usersError,
    } = useGetUsersAnalyticsQuery(undefined);

    const sections: AnalyticsSection[] = [
        {
            title: 'User Registrations',
            subtitle: 'New users registered per month',
            data: normaliseAnalytics(usersData),
            color: '#f59e0b',
            variant: 'area',
            isLoading: usersLoading,
            isError: usersError,
        },
    ];

    return <AnalyticsPage pageTitle="Users Analytics" sections={sections} />;
};

const Page: FC = () => (
    <AdminProtected>
        <Heading
            title="Users Analytics - LMS Admin"
            description="View user registration and growth analytics"
            keywords="analytics, users, registrations, admin, LMS"
        />
        <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
            <div className="w-[16%] shrink-0">
                <AdminSidebar />
            </div>
            <div className="flex-1 min-w-0 overflow-y-auto">
                <DashboardHeader />
                <UsersAnalyticsContent />
            </div>
        </div>
    </AdminProtected>
);

export default Page;
