'use client'
import { styles } from '@/app/styles/style';
import { useActivationMutation } from '@/redux/features/auth/authApi';
import { FC, useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { VscWorkspaceTrusted, VscWorkspaceUntrusted } from 'react-icons/vsc';
import { useSelector } from 'react-redux';

type Props = {
    setRoute: (route: string) => void;
}

type VerifyNumber = {
    "0": string;
    "1": string;
    "2": string;
    "3": string;
};

const Verification: FC<Props> = ({ setRoute }) => {
    const { token } = useSelector((state: any) => state.auth);
    const [activation, { isSuccess, error }] = useActivationMutation();
    const [invalidError, setInvalidError] = useState<boolean>(false);

    useEffect(() => {
        if (isSuccess) {
            toast.success("Account activated successfully");
            setRoute("Login");
        };
        if (error) {
            if ("data" in error) {
                const errorData = error as any;
                toast.error(errorData.data.message);
                setInvalidError(true);
            } else {
                console.log('An error occured:', error);
            }
        }
    }, [isSuccess, error]);


    const inputRefs = [
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
    ];

    const [verifyNumber, setVerifyNumber] = useState<VerifyNumber>({
        "0": "",
        "1": "",
        "2": "",
        "3": "",
    });

    const verificationHandler = async () => {
        const verificationNumber = Object.values(verifyNumber).join("");
        if (verificationNumber.length !== 4) {
            setInvalidError(true);
            // toast.error("Please enter the complete 4-digit code");
            return;
        }
        await activation({
            activation_token: token,
            activation_code: verificationNumber,
        });
    };

    const handleInputChange = (index: number, value: string) => {
        setInvalidError(false);
        const newVerifyNumber = { ...verifyNumber, [index]: value };
        setVerifyNumber(newVerifyNumber);

        if (value === "" && index > 0) {
            inputRefs[index - 1].current?.focus();
        } else if (value.length === 1 && index < 3) {
            inputRefs[index + 1].current?.focus();
        }
    };

    return (
        <div className="px-6 py-4">
            <h1 className={`${styles.title}`}>
                Verify your account
            </h1>
            <br />

            {/* Icon */}
            <div className="w-full flex items-center justify-center mt-2">
                <div className="w-[80px] h-[80px] rounded-full bg-[#497DF2] flex items-center justify-center">
                    <VscWorkspaceUntrusted size={40} color="white" />
                </div>
            </div>
            <br />

            {/* OTP inputs */}
            <div className="m-auto flex items-center justify-around ">
                {Object.keys(verifyNumber).map((key, index) => (
                    <input type="text"
                        key={key}
                        ref={inputRefs[index]}
                        placeholder=''
                        inputMode="numeric"
                        maxLength={1}
                        value={verifyNumber[key as keyof VerifyNumber]}
                        onChange={(e) => handleInputChange(index, e.target.value)}
                        className={`w-[60px] h-[60px] text-center text-[24px] font-Poppins font-[600] rounded-lg border-2 outline-none bg-transparent text-black dark:text-white transition-colors ${invalidError
                            ? " shake border-red-500 "
                            : " dark:border-white-600 border-[#0000004a]"
                            }`}
                    />
                ))}
            </div>
            <br />
            <br />

            {/* Submit */}
            <div className="w-full flex justify-center mt-2">
                <button
                    className={`${styles.button} w-full`}
                    onClick={verificationHandler}
                >
                    Verify OTP
                </button>
            </div>
            <br />

            <p className="text-center font-Poppins text-[14px] text-black dark:text-white">
                Go back to sign in?{" "}
                <span
                    className="text-[#37a39a] cursor-pointer hover:underline"
                    onClick={() => setRoute("Login")}
                >
                    Sign in
                </span>
            </p>
        </div>
    );
};

export default Verification;
