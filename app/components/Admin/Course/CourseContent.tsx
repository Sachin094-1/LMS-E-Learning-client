'use client';

import { styles } from '@/app/styles/style';
import { FC } from 'react';
import toast from 'react-hot-toast';
import { AiOutlineDelete, AiOutlinePlus } from 'react-icons/ai';

type ContentLink = { title: string; url: string };

export type CourseSection = {
    videoTitle: string;
    videoUrl: string;
    description: string;
    videoSection: string;
    videoLength: string;
    links: ContentLink[];
};

export const defaultSection = (): CourseSection => ({
    videoTitle: '',
    videoUrl: '',
    description: '',
    videoSection: 'Untitled Section',
    videoLength: '',
    links: [{ title: '', url: '' }],
});

type Props = {
    sections: CourseSection[];
    setSections: (s: CourseSection[]) => void;
    active: number;
    setActive: (active: number) => void;
};

const CourseContent: FC<Props> = ({ sections, setSections, active, setActive }) => {
    const updateSection = (idx: number, key: keyof CourseSection, value: string) => {
        const updated = sections.map((s, i) => (i === idx ? { ...s, [key]: value } : s));
        setSections(updated);
    };

    const updateLink = (sIdx: number, lIdx: number, key: keyof ContentLink, value: string) => {
        const updated = sections.map((s, i) => {
            if (i !== sIdx) return s;
            const links = s.links.map((l, j) => (j === lIdx ? { ...l, [key]: value } : l));
            return { ...s, links };
        });
        setSections(updated);
    };

    const addLink = (sIdx: number) => {
        const updated = sections.map((s, i) =>
            i === sIdx ? { ...s, links: [...s.links, { title: '', url: '' }] } : s,
        );
        setSections(updated);
    };

    const removeLink = (sIdx: number, lIdx: number) => {
        const updated = sections.map((s, i) =>
            i === sIdx ? { ...s, links: s.links.filter((_, j) => j !== lIdx) } : s,
        );
        setSections(updated);
    };

    const handleNext = () => {
        for (const s of sections) {
            if (!s.videoTitle || !s.videoUrl || !s.videoSection) {
                toast.error('Please fill in all required content fields');
                return;
            }
        }
        setActive(active + 1);
    };

    return (
        <div className="w-full">
            {sections.map((section, sIdx) => (
                <div
                    key={sIdx}
                    className="mb-6 p-5 rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]"
                >
                    <div className="mb-4">
                        <label className={styles.label}>
                            Section Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. Introduction"
                            value={section.videoSection}
                            onChange={(e) => updateSection(sIdx, 'videoSection', e.target.value)}
                            className={styles.input}
                        />
                    </div>

                    <div className="mb-4">
                        <label className={styles.label}>
                            Video Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. Introduction to the course"
                            value={section.videoTitle}
                            onChange={(e) => updateSection(sIdx, 'videoTitle', e.target.value)}
                            className={styles.input}
                        />
                    </div>

                    <div className="mb-4 flex gap-4">
                        <div className="flex-1">
                            <label className={styles.label}>
                                Video URL <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                placeholder="https://..."
                                value={section.videoUrl}
                                onChange={(e) => updateSection(sIdx, 'videoUrl', e.target.value)}
                                className={styles.input}
                            />
                        </div>
                        <div className="w-36">
                            <label className={styles.label}>Length (min)</label>
                            <input
                                type="number"
                                placeholder="15"
                                value={section.videoLength}
                                onChange={(e) => updateSection(sIdx, 'videoLength', e.target.value)}
                                className={styles.input}
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className={styles.label}>Description</label>
                        <textarea
                            rows={3}
                            placeholder="What will students learn in this video?"
                            value={section.description}
                            onChange={(e) => updateSection(sIdx, 'description', e.target.value)}
                    className={`${styles.input} h-auto! py-2 resize-none`}
                        />
                    </div>

                    <div className="mb-2">
                        <label className={`${styles.label} mb-2 block`}>Resource Links</label>
                        {section.links.map((link, lIdx) => (
                            <div key={lIdx} className="flex gap-2 mb-2">
                                <input
                                    type="text"
                                    placeholder="Link title"
                                    value={link.title}
                                    onChange={(e) => updateLink(sIdx, lIdx, 'title', e.target.value)}
                                    className={`${styles.input} flex-1`}
                                />
                                <input
                                    type="text"
                                    placeholder="https://..."
                                    value={link.url}
                                    onChange={(e) => updateLink(sIdx, lIdx, 'url', e.target.value)}
                                    className={`${styles.input} flex-1`}
                                />
                                {section.links.length > 1 && (
                                    <button
                                        onClick={() => removeLink(sIdx, lIdx)}
                                        className="text-red-400 hover:text-red-600 shrink-0"
                                        aria-label="Remove link"
                                    >
                                        <AiOutlineDelete size={18} />
                                    </button>
                                )}
                            </div>
                        ))}
                        <button
                            onClick={() => addLink(sIdx)}
                            className="flex items-center gap-1 text-[#37a39a] text-[13px] font-Poppins hover:underline mt-1"
                        >
                            <AiOutlinePlus size={14} /> Add Link
                        </button>
                    </div>

                    {sections.length > 1 && (
                        <div className="flex justify-end mt-3">
                            <button
                                onClick={() => setSections(sections.filter((_, i) => i !== sIdx))}
                                className="text-red-400 hover:text-red-600 text-[13px] font-Poppins flex items-center gap-1"
                            >
                                <AiOutlineDelete size={15} /> Remove Section
                            </button>
                        </div>
                    )}
                </div>
            ))}

            <button
                onClick={() => setSections([...sections, defaultSection()])}
                className="flex items-center gap-1 text-[#37a39a] text-[14px] font-Poppins hover:underline mb-8"
            >
                <AiOutlinePlus size={16} /> Add New Section
            </button>

            <div className="flex justify-between">
                <button
                    onClick={() => setActive(active - 1)}
                    className={`${styles.button} !w-auto px-8 !bg-gray-500`}
                >
                    ← Prev
                </button>
                <button onClick={handleNext} className={`${styles.button} !w-auto px-8`}>
                    Next →
                </button>
            </div>
        </div>
    );
};

export default CourseContent;
