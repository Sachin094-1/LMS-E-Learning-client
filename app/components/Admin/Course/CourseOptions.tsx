'use client';

import { FC } from 'react';
import { styles } from '@/app/styles/style';
import { AiOutlinePlus, AiOutlineDelete } from 'react-icons/ai';
import toast from 'react-hot-toast';

type Benefit = { title: string };
type Prerequisite = { title: string };

type Props = {
    benefits: Benefit[];
    setBenefits: (b: Benefit[]) => void;
    prerequisites: Prerequisite[];
    setPrerequisites: (p: Prerequisite[]) => void;
    active: number;
    setActive: (active: number) => void;
};

const CourseOptions: FC<Props> = ({
    benefits,
    setBenefits,
    prerequisites,
    setPrerequisites,
    active,
    setActive,
}) => {
    const handleBenefitChange = (idx: number, value: string) => {
        const updated = [...benefits];
        updated[idx] = { title: value };
        setBenefits(updated);
    };

    const handlePrerequisiteChange = (idx: number, value: string) => {
        const updated = [...prerequisites];
        updated[idx] = { title: value };
        setPrerequisites(updated);
    };

    const handleNext = () => {
        const emptyBenefit = benefits.some((b) => !b.title.trim());
        const emptyPrereq = prerequisites.some((p) => !p.title.trim());
        if (emptyBenefit || emptyPrereq) {
            toast.error('Please fill in all benefit and prerequisite fields');
            return;
        }
        setActive(active + 1);
    };

    return (
        <div className="w-full">
            {/* Benefits */}
            <div className="mb-8">
                <label className={`${styles.label} mb-3 block`}>
                    What are the benefits for students in this course?{' '}
                    <span className="text-red-500">*</span>
                </label>
                {benefits.map((b, idx) => (
                    <div key={idx} className="flex items-center gap-2 mb-3">
                        <input
                            type="text"
                            placeholder={`Benefit ${idx + 1}`}
                            value={b.title}
                            onChange={(e) => handleBenefitChange(idx, e.target.value)}
                            className={styles.input}
                        />
                        {benefits.length > 1 && (
                            <button
                                onClick={() => setBenefits(benefits.filter((_, i) => i !== idx))}
                                className="text-red-400 hover:text-red-600 transition-colors flex-shrink-0"
                                aria-label="Remove benefit"
                            >
                                <AiOutlineDelete size={20} />
                            </button>
                        )}
                    </div>
                ))}
                <button
                    onClick={() => setBenefits([...benefits, { title: '' }])}
                    className="flex items-center gap-1 text-[#37a39a] text-[14px] font-Poppins hover:underline mt-1"
                >
                    <AiOutlinePlus size={16} /> Add Benefit
                </button>
            </div>

            {/* Prerequisites */}
            <div className="mb-8">
                <label className={`${styles.label} mb-3 block`}>
                    What are the prerequisites for starting this course?{' '}
                    <span className="text-red-500">*</span>
                </label>
                {prerequisites.map((p, idx) => (
                    <div key={idx} className="flex items-center gap-2 mb-3">
                        <input
                            type="text"
                            placeholder={`Prerequisite ${idx + 1}`}
                            value={p.title}
                            onChange={(e) => handlePrerequisiteChange(idx, e.target.value)}
                            className={styles.input}
                        />
                        {prerequisites.length > 1 && (
                            <button
                                onClick={() => setPrerequisites(prerequisites.filter((_, i) => i !== idx))}
                                className="text-red-400 hover:text-red-600 transition-colors flex-shrink-0"
                                aria-label="Remove prerequisite"
                            >
                                <AiOutlineDelete size={20} />
                            </button>
                        )}
                    </div>
                ))}
                <button
                    onClick={() => setPrerequisites([...prerequisites, { title: '' }])}
                    className="flex items-center gap-1 text-[#37a39a] text-[14px] font-Poppins hover:underline mt-1"
                >
                    <AiOutlinePlus size={16} /> Add Prerequisite
                </button>
            </div>

            <div className="flex justify-between mt-8">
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

export default CourseOptions;
