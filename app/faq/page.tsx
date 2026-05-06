'use client';

import Header from '@/app/components/Header';
import FAQ from '@/app/components/Route/FAQ';
import Heading from '@/app/utils/Heading';
import { FC, useState } from 'react';

const Page: FC = () => {
    const [open, setOpen] = useState(false);
    const [route, setRoute] = useState('Login');

    return (
        <>
            <Heading
                title="FAQ - LMS E-Learning"
                description="Frequently asked questions about our LMS platform"
                keywords="faq, LMS, e-learning"
            />
            <Header
                open={open}
                setOpen={setOpen}
                activeItem={4}
                route={route}
                setRoute={setRoute}
            />
            <div className="min-h-screen bg-white dark:bg-[#111c43]">
                {/* Hero section */}
                <div className="w-full bg-linear-to-br from-[#37a39a]/10 to-transparent dark:from-[#37a39a]/5 border-b border-gray-100 dark:border-[#ffffff0f] py-14">
                    <div className="w-[92%] mx-auto text-center">
                        <h1 className="font-Josefin font-bold text-[32px] 800px:text-[44px] text-black dark:text-white mb-3">
                            Frequently Asked <span className="text-[#37a39a]">Questions</span>
                        </h1>
                        <p className="font-Poppins text-[15px] text-gray-500 dark:text-gray-400 max-w-[480px] mx-auto">
                            Find answers to the most common questions about our platform
                        </p>
                    </div>
                </div>

                {/* FAQ accordion */}
                <FAQ />
            </div>
        </>
    );
};

export default Page;
