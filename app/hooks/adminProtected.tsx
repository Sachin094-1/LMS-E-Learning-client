'use client';

import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import { redirect } from "next/navigation";
import React from "react";
import { useSelector } from "react-redux";

interface ProtectedProps {
    children: React.ReactNode;
}

export default function AdminProtected({ children }: ProtectedProps) {
    // Wait for the user query to finish before making an auth decision.
    // Without this, user is "" on first render and the redirect fires immediately.
    const { isLoading } = useLoadUserQuery(undefined);
    const { user } = useSelector((state: any) => state.auth);

    // Still loading — don't redirect yet, show nothing
    if (isLoading) return null;

    const isAdmin = user?.role === "admin";

    return isAdmin ? children : redirect("/");
}
