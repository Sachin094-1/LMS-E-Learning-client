'use client';

import { styles } from '@/app/styles/style';
import { useCreateCourseMutation } from '@/redux/features/courses/coursesApi';
import { useRouter } from 'next/navigation';
import { FC, useState } from 'react';
import toast from 'react-hot-toast';
import CourseContent, { CourseSection, defaultSection } from './CourseContent';
import CourseInformation from './CourseInformation';
import CourseOptions from './CourseOptions';
import CoursePreview from './CoursePreview';

type Benefit = { title: string };
type Prerequisite = { title: string };

type CourseInfo = {
    name: string;
    description: string;
    price: string;
    estimatedPrice: string;
    tags: string;
    level: string;
    category: string;
    demoUrl: string;
    thumbnail: string;
};

const STEPS = ['Course Info', 'Course Options', 'Course Content', 'Preview'];

const StepBar: FC<{ active: number }> = ({ active }) => (
    <div className="w-full flex items-center justify-center mb-10">
        {STEPS.map((label, idx) => (
            <div key={idx} className="flex items-center">
                <div className="flex flex-col items-center">
                    <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-[14px] font-semibold font-Poppins border-2 transition-colors ${
                            idx <= active
                                ? 'bg-[#37a39a] border-[#37a39a] text-white'
                                : 'border-gray-300 dark:border-gray-600 text-gray-400'
                        }`}
                    >
                        {idx + 1}
                    </div>
                    <span
                        className={`mt-1 text-[11px] font-Poppins whitespace-nowrap ${
                            idx <= active ? 'text-[#37a39a]' : 'text-gray-400'
                        }`}
                    >
                        {label}
                    </span>
                </div>
                {idx < STEPS.length - 1 && (
                    <div
                        className={`h-[2px] w-16 mx-1 mb-5 transition-colors ${
                            idx < active ? 'bg-[#37a39a]' : 'bg-gray-200 dark:bg-gray-700'
                        }`}
                    />
                )}
            </div>
        ))}
    </div>
);

const CreateCourse: FC = () => {
    const router = useRouter();
    const [activeStep, setActiveStep] = useState(0);

    const [courseInfo, setCourseInfo] = useState<CourseInfo>({
        name: '',
        description: '',
        price: '',
        estimatedPrice: '',
        tags: '',
        level: '',
        category: '',
        demoUrl: '',
        thumbnail: '',
    });

    const [benefits, setBenefits] = useState<Benefit[]>([{ title: '' }]);
    const [prerequisites, setPrerequisites] = useState<Prerequisite[]>([{ title: '' }]);
    const [sections, setSections] = useState<CourseSection[]>([defaultSection()]);

    const [createCourse, { isLoading }] = useCreateCourseMutation();

    const handleSubmit = async () => {
        // Map frontend shape to the shape the server expects
        const courseData = {
            name: courseInfo.name,
            description: courseInfo.description,
            price: Number(courseInfo.price),
            estimatedPrice: courseInfo.estimatedPrice ? Number(courseInfo.estimatedPrice) : undefined,
            tags: courseInfo.tags,
            level: courseInfo.level,
            category: courseInfo.category,
            demoUrl: courseInfo.demoUrl,
            thumbnail: courseInfo.thumbnail,
            benefits,
            prerequisites,
            courseData: sections.map((s) => ({
                title: s.videoTitle,
                videoUrl: s.videoUrl,
                description: s.description,
                videoSection: s.videoSection,
                videoLength: s.videoLength ? Number(s.videoLength) : 0,
                Links: s.links,
            })),
        };

        try {
            await createCourse(courseData).unwrap();
            toast.success('Course created successfully!');
            router.push('/admin/courses');
        } catch (err: unknown) {
            const message =
                err && typeof err === "object" && "data" in err
                    ? (err as { data?: { message?: string } }).data?.message
                    : undefined;
            toast.error(message ?? 'Failed to create course. Please try again.');
        }
    };

    return (
        <div className="w-full min-h-screen bg-white dark:bg-[#111c43] p-8">
            <h1 className={`${styles.title} text-left! mb-8`}>Create Course</h1>

            <StepBar active={activeStep} />

            <div className="max-w-3xl mx-auto">
                {activeStep === 0 && (
                    <CourseInformation
                        courseInfo={courseInfo}
                        setCourseInfo={setCourseInfo}
                        active={activeStep}
                        setActive={setActiveStep}
                    />
                )}
                {activeStep === 1 && (
                    <CourseOptions
                        benefits={benefits}
                        setBenefits={setBenefits}
                        prerequisites={prerequisites}
                        setPrerequisites={setPrerequisites}
                        active={activeStep}
                        setActive={setActiveStep}
                    />
                )}
                {activeStep === 2 && (
                    <CourseContent
                        sections={sections}
                        setSections={setSections}
                        active={activeStep}
                        setActive={setActiveStep}
                    />
                )}
                {activeStep === 3 && (
                    <CoursePreview
                        active={activeStep}
                        setActive={setActiveStep}
                        courseInfo={courseInfo}
                        benefits={benefits}
                        prerequisites={prerequisites}
                        sections={sections}
                        handleCourseCreate={handleSubmit}
                        isSubmitting={isLoading}
                    />
                )}
            </div>
        </div>
    );
};

export default CreateCourse;
