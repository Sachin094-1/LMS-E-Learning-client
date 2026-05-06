'use client';

import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import { useEffect, useState } from "react";
import Loader from "./Loader/Loader";

// Custom wraps the entire app and shows a loader while the user session is
// being restored on page load. This prevents a flash of unauthenticated content.
//
// The mounted guard is critical: on the server isLoading is always false
// (RTK Query doesn't run during SSR), but on the client it becomes true
// immediately after mount as the query fires. Without the guard, the server
// renders children while the client renders <Loader />, causing a hydration
// mismatch. By rendering children on both server and first client render,
// we keep the trees in sync — the loader only appears after mount.
const Custom: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { isLoading } = useLoadUserQuery(undefined);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Before mount: render children on both server and client (trees match)
    // After mount: show loader while query is in flight, then children
    if (!mounted) return <>{children}</>;

    return isLoading ? <Loader /> : <>{children}</>;
};

export default Custom;
