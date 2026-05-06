"use client";
import React, { FC } from "react";
import AdminSidebar from "../../components/Admin/sidebar/AdminSidebar";
import Heading from "../../../app/utils/Heading";
import CreateCourse from "../../components/Admin/Course/CreateCourse";
import AdminProtected from "../../hooks/adminProtected";
import DashboardHeader from "@/app/components/Admin/DashboardHeader";


type Props = { }


const Page: FC<Props> = () => {
  return (
    <AdminProtected>
      <Heading
        title="Create Course - LMS Admin"
        description="Create and publish a new course on LMS E-Learning"
        keywords="create course, admin, LMS"
      />
      <div className="flex h-screen">
        <div className="1500px:w-[16%] w-1/5">
          <AdminSidebar />
        </div>
        <div className="w-[85%] overflow-y-auto">
          <DashboardHeader />
          <CreateCourse />
        </div>
      </div>
    </AdminProtected>
  );
};

export default Page;
