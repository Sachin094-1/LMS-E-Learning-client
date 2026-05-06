'use client'
import { useSocialAuthMutation } from "@/redux/features/auth/authApi";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { FC, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiOutlineMenuAlt3, HiOutlineX } from "react-icons/hi";
import { HiOutlineUserCircle } from "react-icons/hi2";
import { useSelector } from "react-redux";
import avatar from "../../public/assets/avatar.png";
import Login from "../components/Auth/Login";
import SignUp from "../components/Auth/SignUp";
import Verification from "../components/Auth/Verification";
import CustomModal from "../utils/CustomModal";
import NavItems from "../utils/NavItems";
import { ThemeSwitcher } from "../utils/ThemeSwitcher";


type Props = {
    open: boolean;
    setOpen: (open: boolean) => void;
    activeItem: number;
    route: string;
    setRoute: (route: string) => void;
};

const Header: FC<Props> = ({ setOpen, activeItem, route, open, setRoute }) => {
    const [active, setActive] = useState(false);
    const [openSidebar, setOpenSidebar] = useState(false);
    const { user } = useSelector((state: any) => state.auth);
    const { data } = useSession();
    const [socialAuth, { isSuccess, error }] = useSocialAuthMutation();

    useEffect(() => {
        if (!user) {
            if (data) {
                socialAuth({
                    email: data?.user?.email,
                    name: data?.user?.name,
                    avatar: data.user?.image,
                });
            }
        }
        if (isSuccess) {
            toast.success("Login Successfully");
        }
        if (error) {
            const err = error as any;
            toast.error(err?.data?.message || "Social login failed");
        }
    }, [data, user, socialAuth, isSuccess, error]);

    const handleClose = (e: React.MouseEvent<HTMLDivElement>) => {
        if ((e.target as HTMLElement).id === "screen") {
            setOpenSidebar(false);
        }
    };

    useEffect(() => {
        const handleScroll = () => setActive(window.scrollY > 85);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <div className="w-full relative">
            <div
                className={`w-full h-[80px] z-80 transition-all duration-300 ${active
                    ? "fixed top-0 left-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-[#ffffff1c] shadow-sm"
                    : "relative bg-transparent"
                    }`}
            >
                <div className="w-[95%] 800px:w-[92%] mx-auto h-full flex items-center justify-between">
                    <Link
                        href="/"
                        className="text-[22px] font-Poppins font-semibold text-black dark:text-white tracking-tight hover:text-[#37a39a] dark:hover:text-[#37a39a] transition-colors"
                    >
                        LMS <span className="text-[#37a39a]">E-Learning</span>
                    </Link>


                    <div className="flex items-center gap-2">

                        <NavItems activeItem={activeItem} isMobile={false} />


                        <ThemeSwitcher />


                        <button
                            className="800px:hidden p-1 rounded-md text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            onClick={() => setOpenSidebar(true)}
                            aria-label="Open menu"
                        >
                            <HiOutlineMenuAlt3 size={24} />
                        </button>
                        {
                            user ? (
                                <Link href={"/profile"}>
                                    <Image
                                        src={user?.avatar?.url || avatar}
                                        alt="profile"
                                        width={30}
                                        height={30}
                                        className="w-[30px] h-[30px] rounded-full cursor-pointer"
                                        style={{ border: activeItem === 5 ? "2px solid #ffc107" : "none"}}
                                    />
                                </Link>
                            ) : (
                                <HiOutlineUserCircle
                                    size={25}
                                    className="p-1 rounded-md text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                    onClick={() => setOpen(true)}
                                />
                            )
                        }
                    </div>
                </div>
            </div>


            {openSidebar && (
                <div
                    className="fixed inset-0 z-9999 bg-black/40 backdrop-blur-sm"
                    id="screen"
                    onClick={handleClose}
                >

                    <div className="fixed top-0 right-0 h-full w-[72%] max-w-[320px] bg-white dark:bg-slate-900 shadow-2xl flex flex-col z-99999 transition-transform duration-300">

                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
                            <Link
                                href="/"
                                className="text-[20px] font-Poppins font-semibold text-black dark:text-white"
                                onClick={() => setOpenSidebar(false)}
                            >
                                LMS <span className="text-[#37a39a]">E-Learning</span>
                            </Link>
                            <button
                                onClick={() => setOpenSidebar(false)}
                                className="p-1 rounded-md text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                aria-label="Close menu"
                            >
                                <HiOutlineX size={22} />
                            </button>
                        </div>


                        <div className="flex-1 overflow-y-auto py-4">
                            <NavItems activeItem={activeItem} isMobile={true} />
                        </div>


                        <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-700">
                            {user ? (
                                <Link
                                    href="/profile"
                                    className="flex items-center gap-2 text-black dark:text-white hover:text-[#37a39a] dark:hover:text-[#37a39a] transition-colors font-Poppins text-[15px]"
                                    onClick={() => setOpenSidebar(false)}
                                >
                                    <Image
                                        src={user?.avatar?.url || avatar}
                                        alt="profile"
                                        width={22}
                                        height={22}
                                        className="w-[22px] h-[22px] rounded-full"
                                    />
                                    My Profile
                                </Link>
                            ) : (
                                <button
                                    className="flex items-center gap-2 text-black dark:text-white hover:text-[#37a39a] dark:hover:text-[#37a39a] transition-colors font-Poppins text-[15px]"
                                    onClick={() => { setOpen(true); setOpenSidebar(false); }}
                                >
                                    <HiOutlineUserCircle size={22} />
                                    My Account
                                </button>
                            )}
                            <p className="mt-4 text-[12px] text-gray-400 font-Poppins">
                                © 2026 LMS E-Learning
                            </p>
                        </div>
                    </div>
                </div>
            )} {
                route === "Login" && (
                    <>
                        {
                            open && (
                                <CustomModal
                                    open={open}
                                    setOpen={setOpen}
                                    setRoute={setRoute}
                                    activeItem={activeItem}
                                    component={Login}
                                />
                            )
                        }
                    </>
                )
            }

            {
                route === "Sign-Up" && (
                    <>
                        {
                            open && (
                                <CustomModal
                                    open={open}
                                    setOpen={setOpen}
                                    setRoute={setRoute}
                                    activeItem={activeItem}
                                    component={SignUp}
                                />
                            )
                        }
                    </>
                )
            }
            {
                route === "Verification" && (
                    <>
                        {
                            open && (
                                <CustomModal
                                    open={open}
                                    setOpen={setOpen}
                                    setRoute={setRoute}
                                    activeItem={activeItem}
                                    component={Verification}
                                />
                            )
                        }
                    </>
                )
            }
        </div>

    );
};

export default Header;
