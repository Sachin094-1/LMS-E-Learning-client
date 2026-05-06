'use client'
import { useLogOutMutation } from "@/redux/features/auth/authApi";
import { signOut } from "next-auth/react";
import { redirect } from "next/navigation";
import { FC, useEffect, useState } from "react";
import ChangePassword from "./ChangePassword";
import MyCourses from "./MyCourses";
import ProfileInfo from "./ProfileInfo";
import SideBarProfile from './SideBarProfile';

type Props = {
    user: any;
    defaultTab?: number;
}

const Profile: FC<Props> = ({ user, defaultTab = 1 }) => {
    const [scroll, setScroll] = useState(false);
    const [avatar] = useState(null);
    const [active, setActive] = useState(defaultTab);
    const [logOut] = useLogOutMutation();
    const [mounted, setMounted] = useState(false);

    const logOutHandler = async () => {
        await logOut(undefined);
        await signOut();
        redirect("/");
    };

    useEffect(() => {
        setMounted(true);
        const handleScroll = () => setScroll(window.scrollY > 85);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const stickyTop = mounted ? (scroll ? "top-[120px]" : "top-[30px]") : "top-[30px]";

    return (
        <div className="w-[85%] flex mx-auto">
            <div className={`w-[60px] 800px:w-[310px] h-[450px] dark:bg-slate-900 bg-opacity-90 border bg-white dark:border-[#ffffff1d] rounded-[5px] shadow-xl dark:shadow-sm mt-[80px] mb-[80px] sticky ${stickyTop} left-[30px]`}>
                <SideBarProfile
                    user={user}
                    active={active}
                    avatar={avatar}
                    setActive={setActive}
                    logOutHandler={logOutHandler}
                />
            </div>

            {active === 1 && (
                <div className="w-full h-full bg-transparent mt-[80px]">
                    <ProfileInfo avatar={avatar} user={user} />
                </div>
            )}
            {active === 2 && (
                <div className="w-full h-full bg-transparent mt-[80px]">
                    <ChangePassword />
                </div>
            )}
            {active === 3 && (
                <div className="w-full h-full bg-transparent mt-[80px]">
                    <MyCourses user={user} />
                </div>
            )}
        </div>
    );
};

export default Profile;
