'use client'
import Image from "next/image";
import { FC, useEffect, useState } from "react";
import { AiOutlineCamera } from "react-icons/ai";
import avatarIcon from "../../../../public/assets/avatar.png";
import { styles } from "@/app/styles/style";
import { useEditProfileMutation, useUpdateAvatarMutation } from "@/redux/features/auth/authApi";
import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import toast from "react-hot-toast";

type Props = {
    avatar: string | null;
    user: any;
};

const ProfileInfo: FC<Props> = ({ avatar, user }) => {
    const [name, setName] = useState(user?.name || "");
    const [localAvatar, setLocalAvatar] = useState<string | null>(null);
    const [loadUser, setLoadUser] = useState(false);
    const [updateAvatar, { isSuccess: avatarSuccess, error: avatarError }] = useUpdateAvatarMutation();
    const [editProfile, { isSuccess: profileSuccess, error: profileError }] = useEditProfileMutation();
    const { } = useLoadUserQuery(undefined, { skip: !loadUser });

    useEffect(() => {
        if (avatarSuccess) {
            setLoadUser(true);
            toast.success("Avatar updated successfully!");
        }
        if (avatarError) {
            const err = avatarError as any;
            toast.error(err?.data?.message || "Failed to update avatar");
        }
    }, [avatarSuccess, avatarError]);

    useEffect(() => {
        if (profileSuccess || avatarSuccess) {
            setLoadUser(true);
            toast.success("Profile updated successfully!");
        }
        if (profileError || avatarError) {
            const err = profileError as any;
            toast.error(err?.data?.message || "Failed to update profile");
        }
    }, [profileSuccess, profileError]);

    const imageHandler = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async () => {
            const base64 = reader.result as string;
            setLocalAvatar(base64); // 
            await updateAvatar(base64);
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        if (name !== "") {
            await editProfile({
                name: name,
            });
        }
    };
    const avatarSrc =
        localAvatar ||
        (user?.avatar?.url || null) ||
        (avatar || null) ||
        avatarIcon;

    return (
        <div className="w-full flex flex-col items-center">
            <div className="relative mt-10">
                <Image
                    src={avatarSrc}
                    alt="profile avatar"
                    width={120}
                    height={120}
                    className="w-[120px] h-[120px] rounded-full object-cover border-4 border-[#37a39a] cursor-pointer"
                />
                <label
                    htmlFor="avatar"
                    className="absolute bottom-1 right-1 w-[32px] h-[32px] bg-[#37a39a] rounded-full flex items-center justify-center cursor-pointer"
                >
                    <AiOutlineCamera size={18} className="text-white" />
                </label>
                <input
                    type="file"
                    id="avatar"
                    accept="image/*"
                    className="hidden"
                    onChange={imageHandler}
                />
            </div>
            <form onSubmit={handleSubmit} className="w-full 800px:w-[50%] mt-8 px-4">
                <div className="mb-5">
                    <label className={styles.label} htmlFor="name">
                        Full Name
                    </label>
                    <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={styles.input}
                        placeholder="Your name"
                    />
                </div>

                <div className="mb-5">
                    <label className={styles.label} htmlFor="email">
                        Email Address
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={user?.email || ""}
                        readOnly
                        className={`${styles.input} cursor-not-allowed opacity-60`}
                    />
                </div>

                <button
                    type="submit"
                    className={`${styles.button} mt-2`}
                    disabled={!name.trim() || name === user?.name}
                >
                    Update Profile
                </button>
            </form>
        </div>
    );
};

export default ProfileInfo;
