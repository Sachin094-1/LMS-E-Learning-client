"use client";

import DashboardHeader from "@/app/components/Admin/DashboardHeader";
import CategoriesEditor from "@/app/components/Admin/Layout/CategoriesEditor";
import AdminSidebar from "@/app/components/Admin/sidebar/AdminSidebar";
import AdminProtected from "@/app/hooks/adminProtected";
import Heading from "@/app/utils/Heading";
import { FC } from "react";

const Page: FC = () => {
  return (
    <AdminProtected>
      <Heading
        title="Categories - LMS Admin"
        description="Manage course categories for the LMS platform"
        keywords="categories, admin, LMS"
      />
      <div className="flex min-h-screen bg-white dark:bg-[#111c43]">
        <div className="w-[16%] shrink-0">
          <AdminSidebar />
        </div>
        <div className="flex-1 min-w-0 overflow-y-auto">
          <DashboardHeader />
          <CategoriesEditor />
        </div>
      </div>
    </AdminProtected>
  );
};

export default Page;
