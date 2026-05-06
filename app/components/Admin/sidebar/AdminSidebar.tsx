'use client'
import { JSX } from "@emotion/react/jsx-runtime";
import { Box, IconButton, Typography } from "@mui/material";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { FC, useEffect, useState } from "react";
import { Menu, MenuItem, ProSidebar } from "react-pro-sidebar";
import "react-pro-sidebar/dist/css/styles.css";
import { useSelector } from "react-redux";
import avatarDefault from "../../../../public/assets/avatar.png";
import {
    ArrowBackIos,
    ArrowForwardIos,
    BarChartOutlined,
    ExitToAppOutlined,
    HomeOutlined,
    ManageHistoryOutlined,
    MapOutlined,
    OndemandVideoOutlined,
    PeopleOutlined,
    QuizOutlined,
    ReceiptOutlined,
    SettingsOutlined,
    VideoCallOutlined,
    WebOutlined,
    WysiwygOutlined,
} from "./Icon";

type ItemProps = {
    title: string;
    to: string;
    icon: JSX.Element;
    selected: string;
    setSelected: (title: string) => void;
};

const Item: FC<ItemProps> = ({ title, to, icon, selected, setSelected }) => {
    return (
        <MenuItem
            active={selected === title}
            onClick={() => setSelected(title)}
            icon={icon}
        >
            <Typography className="text-[16px]! font-Poppins!">{title}</Typography>
            <Link href={to} />
        </MenuItem>
    );
};

const AdminSidebar: FC = () => {
    const { user } = useSelector((state: any) => state.auth);
    const [logout, setlogout] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [selected, setSelected] = useState("Dashboard");
    const [mounted, setMounted] = useState(false);
    const { theme, setTheme } = useTheme();

    useEffect(() => setMounted(true), []);

    if (!mounted) return null;

    const isDark = theme === "dark";

    return (
        <Box
            sx={{
                "& .pro-sidebar-inner": {
                    background: isDark ? "#111c43 !important" : "#fff !important",
                },
                "& .pro-icon-wrapper": {
                    backgroundColor: "transparent !important",
                },
                "& .pro-inner-item": {
                    padding: "5px 35px 5px 20px !important",
                    opacity: 1,
                },
                "& .pro-inner-item:hover": {
                    color: "#868dfb !important",
                },
                "& .pro-menu-item.active": {
                    color: "#6870fa !important",
                },
                "& .pro-inner-item .pro-item-content": {
                    color: isDark ? "#ffffffc1" : "#000",
                },
            }}
            className="sticky! top-0! left-0! h-screen! overflow-y-auto!"
        >
            <ProSidebar
                collapsed={isCollapsed}
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    height: "100vh",
                    width: isCollapsed ? "0%" : "16%",
                }}
            >
                <Menu iconShape="square">
                    <MenuItem
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        icon={isCollapsed ? <ArrowForwardIos /> : undefined}
                        style={{ margin: "10px 0 20px 0" }}
                    >
                        {!isCollapsed && (
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", ml: "15px" }}>
                                <Link href="/">
                                    <Typography
                                        variant="h6"
                                        sx={{ color: isDark ? "#ffffffc1" : "#000", fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
                                    >
                                        LMS Admin
                                    </Typography>
                                </Link>
                                <IconButton onClick={() => setIsCollapsed(!isCollapsed)}>
                                    <ArrowBackIos style={{ color: isDark ? "#ffffffc1" : "#000" }} />
                                </IconButton>
                            </Box>
                        )}
                    </MenuItem>

                    {!isCollapsed && (
                        <Box sx={{ mb: "25px" }}>
                            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                                <Image
                                    src={user?.avatar?.url || avatarDefault}
                                    alt="profile"
                                    width={80}
                                    height={80}
                                    className="rounded-full border-4 border-[#5b6fe6] cursor-pointer"
                                />
                            </Box>
                            <Box sx={{ textAlign: "center", mt: "10px" }}>
                                <Typography
                                    variant="h5"
                                    sx={{ color: isDark ? "#ffffffc1" : "#000", fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
                                >
                                    {user?.name}
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{ color: isDark ? "#ffffffc1" : "#000", fontFamily: "Poppins, sans-serif", textTransform: "capitalize" }}
                                >
                                    {user?.role}
                                </Typography>
                            </Box>
                        </Box>
                    )}

                    {/* Nav items */}
                    <Box sx={{ paddingLeft: isCollapsed ? undefined : "10%" }}>
                        <Item
                            title="Dashboard"
                            to="/admin"
                            icon={<HomeOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />

                        <Typography
                            variant="h6"
                            sx={{ color: "#868dfb", m: "15px 0 5px 20px", fontFamily: "Poppins, sans-serif" }}
                            className={isCollapsed ? "hidden!" : ""}
                        >
                            Data
                        </Typography>
                        <Item
                            title="Users"
                            to="/admin/users"
                            icon={<PeopleOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />
                        <Item
                            title="Invoices"
                            to="/admin/invoices"
                            icon={<ReceiptOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />

                        <Typography
                            variant="h6"
                            sx={{ color: "#868dfb", m: "15px 0 5px 20px", fontFamily: "Poppins, sans-serif" }}
                            className={isCollapsed ? "hidden!" : ""}
                        >
                            Content
                        </Typography>
                        <Item
                            title="Create Course"
                            to="/admin/create-course"
                            icon={<VideoCallOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />
                        <Item
                            title="Live Courses"
                            to="/admin/courses"
                            icon={<OndemandVideoOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />

                        <Typography
                            variant="h6"
                            sx={{ color: "#868dfb", m: "15px 0 5px 20px", fontFamily: "Poppins, sans-serif" }}
                            className={isCollapsed ? "hidden!" : ""}
                        >
                            Customization
                        </Typography>
                        <Item
                            title="Hero"
                            to="/admin/hero"
                            icon={<WebOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />
                        <Item
                            title="FAQ"
                            to="/admin/faq"
                            icon={<QuizOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />
                        <Item
                            title="Categories"
                            to="/admin/categories"
                            icon={<WysiwygOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />
                        <Item
                            title="About Page"
                            to="/admin/about"
                            icon={<WebOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />
                        <Item
                            title="Policy Page"
                            to="/admin/policy"
                            icon={<WysiwygOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />

                        <Typography
                            variant="h6"
                            sx={{ color: "#868dfb", m: "15px 0 5px 20px", fontFamily: "Poppins, sans-serif" }}
                            className={isCollapsed ? "hidden!" : ""}
                        >
                            Controllers
                        </Typography>
                        <Item
                            title="Manage Team"
                            to="/admin/team"
                            icon={<PeopleOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />

                        <Typography
                            variant="h6"
                            sx={{ color: "#868dfb", m: "15px 0 5px 20px", fontFamily: "Poppins, sans-serif" }}
                            className={isCollapsed ? "hidden!" : ""}
                        >
                            Analytics
                        </Typography>
                        <Item
                            title="Courses Analytics"
                            to="/admin/courses-analytics"
                            icon={<BarChartOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />
                        <Item
                            title="Orders Analytics"
                            to="/admin/orders-analytics"
                            icon={<MapOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />
                        <Item
                            title="Users Analytics"
                            to="/admin/users-analytics"
                            icon={<ManageHistoryOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />

                        <Typography
                            variant="h6"
                            sx={{ color: "#868dfb", m: "15px 0 5px 20px", fontFamily: "Poppins, sans-serif" }}
                            className={isCollapsed ? "hidden!" : ""}
                        >
                            Extras
                        </Typography>
                        <Item
                            title="Settings"
                            to="/admin/settings"
                            icon={<SettingsOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />
                        <Item
                            title="Logout"
                            to="/"
                            icon={<ExitToAppOutlined />}
                            selected={selected}
                            setSelected={setSelected}
                        />
                    </Box>
                </Menu>
            </ProSidebar>
        </Box>
    );
};

export default AdminSidebar;

