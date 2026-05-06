import Link from 'next/link';
import { FC } from 'react';

export const navItemsData = [
    { name: "Home",    url: "/" },
    { name: "Courses", url: "/courses" },
    { name: "About",   url: "/about" },
    { name: "Policy",  url: "/policy" },
    { name: "FAQ",     url: "/faq" },
];

type Props = {
    activeItem: number;
    isMobile: boolean;
}

const NavItems: FC<Props> = ({ activeItem, isMobile }) => {
    if (isMobile) {
        return (
            <nav aria-label="Mobile navigation" className="flex flex-col px-4 gap-1">
                {navItemsData.map((item, index) => (
                    <Link
                        href={item.url}
                        key={item.url}
                        aria-current={activeItem === index ? "page" : undefined}
                        className={`block py-3 px-3 rounded-lg font-Poppins text-[16px] font-normal transition-colors ${
                            activeItem === index
                                ? "text-[#37a39a] bg-[#37a39a]/10 font-medium"
                                : "text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                    >
                        {item.name}
                    </Link>
                ))}
            </nav>
        );
    }

    return (
        <nav aria-label="Main navigation" className="hidden 800px:flex items-center">
            {navItemsData.map((item, index) => (
                <Link
                    href={item.url}
                    key={item.url}
                    aria-current={activeItem === index ? "page" : undefined}
                    className={`px-5 font-Poppins text-[16px] font-normal transition-colors hover:text-[#37a39a] dark:hover:text-[#37a39a] ${
                        activeItem === index
                            ? "text-[#37a39a] dark:text-[#37a39a] font-medium"
                            : "text-black dark:text-white"
                    }`}
                >
                    {item.name}
                </Link>
            ))}
        </nav>
    );
};

export default NavItems;
