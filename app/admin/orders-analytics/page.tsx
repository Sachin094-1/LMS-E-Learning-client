'use client';

import AnalyticsPage, { AnalyticsSection } from '@/app/components/Admin/Analytics/AnalyticsPage';
import { normaliseAnalytics } from '@/app/components/Admin/Analytics/normaliseAnalytics';
import DashboardHeader from '@/app/components/Admin/DashboardHeader';
import AdminSidebar from '@/app/components/Admin/sidebar/AdminSidebar';
import AdminProtected from '@/app/hooks/adminProtected';
import Heading from '@/app/utils/Heading';
import {
    useGetOrdersAnalyticsQuery,
    useGetRevenueAnalyticsQuery,
} from '@/redux/features/courses/coursesApi';
import { FC } from 'react';

const OrdersAnalyticsContent: FC = () => {
    const {
        data: ordersData,
        isLoading: ordersLoading,
        isError: ordersError,
    } = useGetOrdersAnalyticsQuery(undefined);

    const {
        data: revenueData,
        isLoading: revenueLoading,
        isError: revenueError,
    } = useGetRevenueAnalyticsQuery(undefined);

    const sections: AnalyticsSection[] = [
        {
            title: 'Course Orders',
            subtitle: 'Total purchases & enrolments per month',
            data: normaliseAnalytics(ordersData),
            color: '#6366f1',
            variant: 'bar',
            isLoading: ordersLoading,
            isError: ordersError,
        },
        {
            title: 'Revenue (USD)',
            subtitle: 'Total revenue collected via Stripe per month',
            data: normaliseAnalytics(revenueData),
            color: '#37a39a',
            variant: 'area',
            isLoading: revenueLoading,
            isError: revenueError,
            isCurrency: true,
        },
    ];

    return <AnalyticsPage pageTitle="Orders & Revenue Analytics" sections={sections} />;
};

const Page: FC = () => (
    <AdminProtected>
        <Heading
            title="Orders & Revenue Analytics - LMS Admin"
            description="View orders and revenue analytics"
            keywords="analytics, orders, revenue, stripe, admin, LMS"
        />
        <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
            <div className="w-[16%] shrink-0">
                <AdminSidebar />
            </div>
            <div className="flex-1 min-w-0 overflow-y-auto">
                <DashboardHeader />
                <OrdersAnalyticsContent />
            </div>
        </div>
    </AdminProtected>
);

export default Page;
