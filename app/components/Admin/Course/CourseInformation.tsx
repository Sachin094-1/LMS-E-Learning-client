'use client';

import { styles } from '@/app/styles/style';
import { useGetLayoutQuery } from '@/redux/features/layout/layoutApi';
import { FC } from 'react';
import toast from 'react-hot-toast';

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

type Props = {
    courseInfo: CourseInfo;
    setCourseInfo: (info: CourseInfo) => void;
    active: number;
    setActive: (active: number) => void;
};

const CourseInformation: FC<Props> = ({ courseInfo, setCourseInfo, active, setActive }) => {
    const set =
        (key: keyof CourseInfo) =>
            (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
                setCourseInfo({ ...courseInfo, [key]: e.target.value });

    // Fetch categories saved via the Categories admin editor
    const { data: layoutData } = useGetLayoutQuery('Categories');
    const categories: { _id: string; title: string }[] =
        (layoutData?.layout as { categories?: { _id: string; title: string }[] } | null)
            ?.categories ?? [];

    const handleThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => setCourseInfo({ ...courseInfo, thumbnail: reader.result as string });
        reader.readAsDataURL(file);
    };

    const handleNext = () => {
        const { name, description, price, tags, level, category, demoUrl } = courseInfo;
        if (!name || !description || !price || !tags || !level || !category || !demoUrl) {
            toast.error('Please fill in all required fields');
            return;
        }
        setActive(active + 1);
    };

    return (
        <div className="w-full">
            {/* Thumbnail */}
            <div className="mb-5">
                <label className={styles.label}>
                    Course Thumbnail <span className="text-red-500">*</span>
                </label>
                <div className="mt-2 flex items-center gap-4">
                    {courseInfo.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={courseInfo.thumbnail}
                            alt="thumbnail"
                            className="w-32 h-20 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
                        />
                    ) : (
                        <div className="w-32 h-20 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-400 text-[12px] font-Poppins">
                            No image
                        </div>
                    )}
                    <label className="cursor-pointer px-4 py-2 rounded-lg border border-[#37a39a] text-[#37a39a] text-[13px] font-Poppins hover:bg-[#37a39a] hover:text-white transition-colors">
                        Upload
                        <input type="file" accept="image/*" className="hidden" onChange={handleThumbnail} />
                    </label>
                </div>
            </div>

            <div className="mb-5">
                <label className={styles.label} htmlFor="name">
                    Course Name <span className="text-red-500">*</span>
                </label>
                <input
                    id="name"
                    type="text"
                    placeholder="MERN Stack Development with Expert Teaching"
                    value={courseInfo.name}
                    onChange={set('name')}
                    className={styles.input}
                />
            </div>

            <div className="mb-5">
                <label className={styles.label} htmlFor="description">
                    Course Description <span className="text-red-500">*</span>
                </label>
                <textarea
                    id="description"
                    rows={5}
                    placeholder="Write something amazing..."
                    value={courseInfo.description}
                    onChange={set('description')}
                    className={`${styles.input} h-auto! py-2 resize-none`}
                />
            </div>

            <div className="mb-5 flex gap-4">
                <div className="flex-1">
                    <label className={styles.label} htmlFor="price">
                        Price <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="price"
                        type="number"
                        placeholder="29"
                        value={courseInfo.price}
                        onChange={set('price')}
                        className={styles.input}
                    />
                </div>
                <div className="flex-1">
                    <label className={styles.label} htmlFor="estimatedPrice">
                        Estimated Price (optional)
                    </label>
                    <input
                        id="estimatedPrice"
                        type="number"
                        placeholder="79"
                        value={courseInfo.estimatedPrice}
                        onChange={set('estimatedPrice')}
                        className={styles.input}
                    />
                </div>
            </div>

            <div className="mb-5">
                <label className={styles.label} htmlFor="tags">
                    Course Tags <span className="text-red-500">*</span>
                </label>
                <input
                    id="tags"
                    type="text"
                    placeholder="MERN, Node.js, React, MongoDB"
                    value={courseInfo.tags}
                    onChange={set('tags')}
                    className={styles.input}
                />
            </div>

            <div className="mb-5">
                <label className={styles.label} htmlFor="category">
                    Course Category <span className="text-red-500">*</span>
                </label>
                <select
                    id="category"
                    value={courseInfo.category}
                    onChange={set('category')}
                    className={`${styles.input} cursor-pointer`}
                >
                    <option value="">Select a category</option>
                    {categories.length === 0 && (
                        <option disabled value="">
                            No categories found — add them in Admin › Categories
                        </option>
                    )}
                    {categories.map((cat) => (
                        <option key={cat._id} value={cat.title}>
                            {cat.title}
                        </option>
                    ))}
                </select>
                {categories.length === 0 && (
                    <p className="mt-1 text-[11px] font-Poppins text-amber-500">
                        No categories configured yet. Go to{' '}
                        <a
                            href="/admin/categories"
                            target="_blank"
                            rel="noreferrer"
                            className="underline hover:text-[#37a39a]"
                        >
                            Admin › Categories
                        </a>{' '}
                        to add some.
                    </p>
                )}
            </div>

            <div className="mb-5 flex gap-4">
                <div className="flex-1">
                    <label className={styles.label} htmlFor="level">
                        Course Level <span className="text-red-500">*</span>
                    </label>
                    <select
                        id="level"
                        value={courseInfo.level}
                        onChange={set('level')}
                        className={`${styles.input} cursor-pointer`}
                    >
                        <option value="">Select level</option>
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                    </select>
                </div>
                <div className="flex-1">
                    <label className={styles.label} htmlFor="demoUrl">
                        Demo URL <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="demoUrl"
                        type="text"
                        placeholder="https://youtube.com/..."
                        value={courseInfo.demoUrl}
                        onChange={set('demoUrl')}
                        className={styles.input}
                    />
                </div>
            </div>

            <div className="flex justify-end mt-8">
                <button onClick={handleNext} className={`${styles.button} w-auto! px-8`}>
                    Next →
                </button>
            </div>
        </div>
    );
};

export default CourseInformation;
