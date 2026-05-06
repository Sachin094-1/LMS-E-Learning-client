'use client';

import Header from '@/app/components/Header';
import CoursesPage from '@/app/components/Route/CoursesPage';
import Heading from '@/app/utils/Heading';
import { useSearchParams } from 'next/navigation';
import { FC, Suspense, useState } from 'react';

// ─── Inner component reads search params ──────────────────────────────────────

const CoursesInner: FC<{
    setOpen: (v: boolean) => void;
    setRoute: (v: string) => void;
}> = ({ setOpen, setRoute }) => {
    const searchParams = useSearchParams();
    const initialCategory = searchParams?.get('category') ?? '';

    const openLoginModal = () => {
        setRoute('Login');
        setOpen(true);
    };

    return (
        <CoursesPage
            initialCategory={initialCategory}
            onOpenLogin={openLoginModal}
        />
    );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

const Page: FC = () => {
    const [open, setOpen] = useState(false);
    const [route, setRoute] = useState('Login');

    return (
        <>
            <Heading
                title="Courses - LMS E-Learning"
                description="Browse all available courses on the LMS platform"
                keywords="courses, e-learning, online courses, LMS"
            />
            <Header
                open={open}
                setOpen={setOpen}
                activeItem={1}
                route={route}
                setRoute={setRoute}
            />
            <Suspense fallback={null}>
                <CoursesInner
                    setOpen={setOpen}
                    setRoute={setRoute}
                />
            </Suspense>
        </>
    );
};

export default Page;
