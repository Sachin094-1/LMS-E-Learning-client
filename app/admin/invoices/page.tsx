'use client';

import DashboardHeader from '@/app/components/Admin/DashboardHeader';
import AdminSidebar from '@/app/components/Admin/sidebar/AdminSidebar';
import AdminProtected from '@/app/hooks/adminProtected';
import Heading from '@/app/utils/Heading';
import { FC } from 'react';
import InvoicesManager from '../../components/Admin/Invoices/InvoicesManager';

const Page: FC = () => (
    <AdminProtected>
        <Heading
            title="Invoices - LMS Admin"
            description="View and manage all course purchase invoices"
            keywords="invoices, orders, payments, admin, LMS"
        />
        <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
            <div className="w-[16%] shrink-0">
                <AdminSidebar />
            </div>
            <div className="flex-1 min-w-0 overflow-y-auto">
                <DashboardHeader />
                <InvoicesManager />
            </div>
        </div>
    </AdminProtected>
);

export default Page;
