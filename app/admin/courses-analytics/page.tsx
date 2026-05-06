'use client';

import AnalyticsPage, { AnalyticsSection } from '@/app/components/Admin/Analytics/AnalyticsPage';
import { normaliseAnalytics } from '@/app/components/Admin/Analytics/normaliseAnalytics';
import DashboardHeader from '@/app/components/Admin/DashboardHeader';
import AdminSidebar from '@/app/components/Admin/sidebar/AdminSidebar';
import AdminProtected from '@/app/hooks/adminProtected';
import Heading from '@/app/utils/Heading';
import { useGetCoursesAnalyticsQuery, useGetOrdersAnalyticsQuery } from '@/redux/features/courses/coursesApi';
import { FC } from 'react';

const CoursesAnalyticsContent: FC = () => {
    const {
        data: coursesData,
        isLoading: coursesLoading,
        isError: coursesError,
    } = useGetCoursesAnalyticsQuery(undefined);

    const {
        data: ordersData,
        isLoading: ordersLoading,
        isError: ordersError,
    } = useGetOrdersAnalyticsQuery(undefined);

    const sections: AnalyticsSection[] = [
        {
            title: 'Course Creations',
            subtitle: 'New courses published per month',
            data: normaliseAnalytics(coursesData),
            color: '#37a39a',
            variant: 'area',
            isLoading: coursesLoading,
            isError: coursesError,
        },
        {
            title: 'Course Orders',
            subtitle: 'Purchases & enrolments per month',
            data: normaliseAnalytics(ordersData),
            color: '#6366f1',
            variant: 'bar',
            isLoading: ordersLoading,
            isError: ordersError,
        },
    ];

    return <AnalyticsPage pageTitle="Courses Analytics" sections={sections} />;
};

const Page: FC = () => (
    <AdminProtected>
        <Heading
            title="Courses Analytics - LMS Admin"
            description="View courses and orders analytics"
            keywords="analytics, courses, orders, admin, LMS"
        />
        <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
            <div className="w-[16%] shrink-0">
                <AdminSidebar />
            </div>
            <div className="flex-1 min-w-0 overflow-y-auto">
                <DashboardHeader />
                <CoursesAnalyticsContent />
            </div>
        </div>
    </AdminProtected>
);

export default Page;
