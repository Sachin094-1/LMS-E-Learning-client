'use client'
import { ThemeSwitcher } from "@/app/utils/ThemeSwitcher";
import { FC, useState } from 'react';
import { IoMdNotificationsOutline } from "react-icons/io";

type Props = {}

const DashboardHeader: FC<Props> = () => {
    const [open, setOpen] = useState(false);

    const notifications = [
        { id: 1, message: "New user registered", time: "2 min ago", read: false },
        { id: 2, message: "New order placed", time: "10 min ago", read: false },
        { id: 3, message: "Course review submitted", time: "1 hr ago", read: true },
    ];

    const unreadCount = notifications.filter((n) => !n.read).length;

    return (
        <div className="w-full flex items-center justify-end p-6 fixed top-5 right-0 z-1">
            <ThemeSwitcher />

            <div className="relative cursor-pointer mr-2" onClick={() => setOpen(!open)}>
                <IoMdNotificationsOutline
                    size={28}
                    className="text-black dark:text-white"
                />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#3ccba0] text-white text-[10px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center">
                        {unreadCount}
                    </span>
                )}
            </div>

            {open && (
                <div className="absolute top-16 right-6 w-[320px] bg-white dark:bg-[#111c43] shadow-xl rounded-xl border border-gray-100 dark:border-[#ffffff1c] z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-[#ffffff1c]">
                        <h3 className="text-[15px] font-semibold text-black dark:text-white font-Poppins">
                            Notifications
                        </h3>
                        {unreadCount > 0 && (
                            <span className="text-[12px] text-[#3ccba0] font-Poppins">
                                {unreadCount} unread
                            </span>
                        )}
                    </div>

                    <div className="max-h-[300px] overflow-y-auto">
                        {notifications.length === 0 ? (
                            <p className="text-center text-gray-400 text-[13px] py-6 font-Poppins">
                                No notifications
                            </p>
                        ) : (
                            notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50 dark:border-[#ffffff0d] hover:bg-gray-50 dark:hover:bg-[#ffffff08] transition-colors cursor-pointer ${!notification.read ? "bg-[#f0fdf9] dark:bg-[#1a2a4a]" : ""
                                        }`}
                                >
                                    <span
                                        className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${!notification.read
                                            ? "bg-[#3ccba0]"
                                            : "bg-gray-300 dark:bg-gray-600"
                                            }`}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[13px] text-black dark:text-white font-Poppins leading-snug">
                                            {notification.message}
                                        </p>
                                        <p className="text-[11px] text-gray-400 mt-0.5 font-Poppins">
                                            {notification.time}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="px-4 py-2.5 text-center">
                        <button className="text-[12px] text-[#3ccba0] hover:underline font-Poppins">
                            Mark all as read
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardHeader;
