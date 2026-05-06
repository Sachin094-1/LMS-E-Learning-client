import Image from "next/image";
import Link from "next/link";
import { FC } from "react";
import { AiOutlineLogout } from "react-icons/ai";
import { MdOutlineAdminPanelSettings, MdOutlineOndemandVideo } from "react-icons/md";
import { RiLockPasswordLine } from "react-icons/ri";
import avatarDefault from "../../../../public/assets/avatar.png";

type Props = {
    user: any;
    active: number;
    avatar: string | null;
    setActive: (active: number) => void;
    logOutHandler: any;
}

const SideBarProfile: FC<Props> = ({ user, active, avatar, setActive, logOutHandler }) => {
    const itemClass = (tab: number) =>
        `w-full flex items-center px-3 py-4 cursor-pointer transition-colors rounded-lg ${
            active === tab
                ? "bg-[#37a39a]/10 text-[#37a39a]"
                : "text-black dark:text-white hover:bg-gray-100 dark:hover:bg-[#1a2a4a]"
        }`;

    return (
        <div className="w-full p-2 space-y-1">
            {/* My Account */}
            <div className={itemClass(1)} onClick={() => setActive(1)}>
                <Image
                    src={user?.avatar?.url || avatar || avatarDefault}
                    alt="profile"
                    width={30}
                    height={30}
                    className="w-[22px] h-[22px] 800px:w-[28px] 800px:h-[28px] cursor-pointer rounded-full shrink-0"
                />
                <h5 className="pl-2 800px:block hidden font-Poppins text-[14px] font-medium">
                    My Account
                </h5>
            </div>

            {/* Change Password */}
            <div className={itemClass(2)} onClick={() => setActive(2)}>
                <RiLockPasswordLine size={20} className="shrink-0" />
                <h5 className="pl-2 800px:block hidden font-Poppins text-[14px] font-medium">
                    Change Password
                </h5>
            </div>

            {/* Enrolled Courses */}
            <div className={itemClass(3)} onClick={() => setActive(3)}>
                <MdOutlineOndemandVideo size={20} className="shrink-0" />
                <h5 className="pl-2 800px:block hidden font-Poppins text-[14px] font-medium">
                    My Courses
                </h5>
                {(user?.courses?.length ?? 0) > 0 && (
                    <span className="ml-auto 800px:flex hidden items-center justify-center w-5 h-5 rounded-full bg-[#37a39a] text-white text-[10px] font-bold font-Poppins shrink-0">
                        {user.courses.length}
                    </span>
                )}
            </div>

            {/* Admin Dashboard */}
            {user?.role === "admin" && (
                <Link
                    href="/admin"
                    className={`w-full flex items-center px-3 py-4 cursor-pointer transition-colors rounded-lg text-black dark:text-white hover:bg-gray-100 dark:hover:bg-[#1a2a4a]`}
                >
                    <MdOutlineAdminPanelSettings size={20} className="shrink-0" />
                    <h5 className="pl-2 800px:block hidden font-Poppins text-[14px] font-medium">
                        Admin Dashboard
                    </h5>
                </Link>
            )}

            {/* Log Out */}
            <div
                className="w-full flex items-center px-3 py-4 cursor-pointer transition-colors rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                onClick={logOutHandler}
            >
                <AiOutlineLogout size={20} className="shrink-0" />
                <h5 className="pl-2 800px:block hidden font-Poppins text-[14px] font-medium">
                    Log Out
                </h5>
            </div>
        </div>
    );
};

export default SideBarProfile;
