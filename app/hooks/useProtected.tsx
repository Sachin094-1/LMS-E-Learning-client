'use client';

import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import { redirect } from "next/navigation";
import React from "react";
import { useSelector } from "react-redux";

interface ProtectedProps {
    children: React.ReactNode;
}

export default function Protected({ children }: ProtectedProps) {
    const { isLoading } = useLoadUserQuery(undefined);
    const { user } = useSelector((state: any) => state.auth);

    // Still loading — don't redirect yet
    if (isLoading) return null;

    return user ? children : redirect("/");
}
