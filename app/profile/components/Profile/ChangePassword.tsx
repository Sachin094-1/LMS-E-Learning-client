'use client'
import { FC, useEffect, useState } from "react";
import { styles } from "@/app/styles/style";
import { useUpdatePasswordMutation } from "@/redux/features/auth/authApi";
import toast from "react-hot-toast";

const ChangePassword: FC = () => {
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [updatePassword, { isSuccess, error, isLoading }] = useUpdatePasswordMutation();

    useEffect(() => {
        if (isSuccess) {
            toast.success("Password changed successfully!");
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        }
        if (error) {
            const err = error as any;
            toast.error(err?.data?.message || "Failed to change password");
        }
    }, [isSuccess, error]);

    const passwordChangeHandler = async (e: any) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            toast.error("New password and confirm password do not match");
            return;
        }
        if (newPassword.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }

        await updatePassword({ oldPassword, newPassword });
    };

    return (
        <div className="w-full flex flex-col items-center">
            <h1 className={`${styles.title} mt-10`}>Change Password</h1>

            <form
                onSubmit={passwordChangeHandler}
                className="w-full 800px:w-[50%] mt-8 px-4"
            >
                <div className="mb-5">
                    <label className={styles.label} htmlFor="oldPassword">
                        Current Password
                    </label>
                    <input
                        id="oldPassword"
                        type="password"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        placeholder="Enter current password"
                        className={styles.input}
                        required
                    />
                </div>

                <div className="mb-5">
                    <label className={styles.label} htmlFor="newPassword">
                        New Password
                    </label>
                    <input
                        id="newPassword"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className={styles.input}
                        required
                    />
                </div>

                <div className="mb-5">
                    <label className={styles.label} htmlFor="confirmPassword">
                        Confirm New Password
                    </label>
                    <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className={`${styles.input} ${confirmPassword && newPassword !== confirmPassword
                                ? "border-red-500"
                                : ""
                            }`}
                        required
                    />
                    {confirmPassword && newPassword !== confirmPassword && (
                        <span className="text-red-500 text-sm pt-1 block">
                            Passwords do not match
                        </span>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={
                        isLoading ||
                        !oldPassword ||
                        !newPassword ||
                        !confirmPassword ||
                        newPassword !== confirmPassword
                    }
                    className={`${styles.button} mt-2 disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                    {isLoading ? "Updating..." : "Update Password"}
                </button>
            </form>
        </div>
    );
};

export default ChangePassword;
