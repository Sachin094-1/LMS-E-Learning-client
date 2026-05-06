'use client';

import { styles } from '@/app/styles/style';
import { useEditCourseMutation, useGetSingleCourseQuery } from '@/redux/features/courses/coursesApi';
import { useRouter } from 'next/navigation';
import { FC, useEffect, useState } from 'react';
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

type Props = { courseId: string };

const EditCourse: FC<Props> = ({ courseId }) => {
    const router = useRouter();
    const [activeStep, setActiveStep] = useState(0);

    const { data, isLoading: isFetching } = useGetSingleCourseQuery(courseId);
    const [editCourse, { isLoading }] = useEditCourseMutation();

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

    // Populate form once course data loads
    useEffect(() => {
        if (!data?.course) return;
        const c = data.course;

        setCourseInfo({
            name: c.name ?? '',
            description: c.description ?? '',
            price: String(c.price ?? ''),
            estimatedPrice: c.estimatedPrice ? String(c.estimatedPrice) : '',
            tags: c.tags ?? '',
            level: c.level ?? '',
            category: c.category ?? '',
            demoUrl: c.demoUrl ?? '',
            thumbnail: c.thumbnail?.url ?? '',
        });

        if (c.benefits?.length) setBenefits(c.benefits);
        if (c.prerequisites?.length) setPrerequisites(c.prerequisites);
        if (c.courseData?.length) {
            setSections(
                c.courseData.map((d: any) => ({
                    videoTitle: d.title ?? '',
                    videoUrl: d.videoUrl ?? '',
                    description: d.description ?? '',
                    videoSection: d.videoSection ?? 'Untitled Section',
                    videoLength: d.videoLength ? String(d.videoLength) : '',
                    links: d.Links ?? [{ title: '', url: '' }],
                })),
            );
        }
    }, [data]);

    const handleSubmit = async () => {
        const courseData = {
            name: courseInfo.name,
            description: courseInfo.description,
            price: Number(courseInfo.price),
            estimatedPrice: courseInfo.estimatedPrice ? Number(courseInfo.estimatedPrice) : undefined,
            tags: courseInfo.tags,
            level: courseInfo.level,
            category: courseInfo.category,
            demoUrl: courseInfo.demoUrl,
            // Only send thumbnail if it's a new base64 upload; skip if it's already a URL
            thumbnail: courseInfo.thumbnail.startsWith('data:') ? courseInfo.thumbnail : undefined,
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
            await editCourse({ id: courseId, data: courseData }).unwrap();
            toast.success('Course updated successfully!');
            router.push('/admin/courses');
        } catch (err: any) {
            toast.error(err?.data?.message || 'Failed to update course. Please try again.');
        }
    };

    if (isFetching) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-[#37a39a] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-white dark:bg-[#111c43] p-8">
            <h1 className={`${styles.title} text-left! mb-8`}>Edit Course</h1>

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

export default EditCourse;
