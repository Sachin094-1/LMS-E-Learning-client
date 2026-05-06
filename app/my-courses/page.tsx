"use client";

import Header from "@/app/components/Header";
import Protected from "@/app/hooks/useProtected";
import Heading from "@/app/utils/Heading";
import { FC, useState } from "react";
import { useSelector } from "react-redux";
import Profile from "../profile/components/Profile/Profile";

const MyCourses: FC = () => {
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState("Login");
  const { user } = useSelector((state: any) => state.auth);

  return (
    <Protected>
      <Heading
        title="My Courses - LMS E-Learning"
        description="View and access all your enrolled courses"
        keywords="my courses, enrolled, learning, LMS"
      />
      <Header
        open={open}
        setOpen={setOpen}
        activeItem={5}
        route={route}
        setRoute={setRoute}
      />
      {/* Open profile with tab 3 (My Courses) active by default */}
      <Profile user={user} defaultTab={3} />
    </Protected>
  );
};

export default MyCourses;
