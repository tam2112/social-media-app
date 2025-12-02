// ScrollToTop.tsx
'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { animateScroll as scroll } from 'react-scroll';
import { twMerge } from 'tailwind-merge';
import { ChevronUpIcon } from 'lucide-react';

export default function ScrollToTop({ className, containerId }: { className?: string; containerId?: string }) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const scrollElement = containerId ? document.getElementById(containerId) : window;

        if (!scrollElement) return;

        // Đảm bảo event listener được gắn vào target hợp lệ
        const target = scrollElement as EventTarget; // <-- Ép kiểu EventTarget

        const toggleVisibility = () => {
            const scrollTop = scrollElement === window ? window.scrollY : (scrollElement as HTMLElement).scrollTop; // Đảm bảo lấy scrollTop của element

            setIsVisible(scrollTop > 50);
            console.log(scrollTop);
        };

        target.addEventListener('scroll', toggleVisibility); // <-- Dùng target

        return () => target.removeEventListener('scroll', toggleVisibility); // <-- Dùng target
    }, [containerId]);

    const scrollToTop = () => {
        scroll.scrollToTop({
            duration: 500,
            smooth: true,
            containerId,
        });
    };

    return (
        <div className={twMerge('fixed bottom-8 right-8 z-99999', className)}>
            <motion.button
                onClick={() => {
                    scrollToTop();
                }}
                className="size-11 flex items-center justify-center rounded-full bg-white border-2 border-indigo-600 shadow-lg hover:opacity-90 transition-opacity duration-300 cursor-pointer"
                aria-label="Go to top"
                initial={{ scale: 0 }}
                animate={{ scale: isVisible ? 1 : 0 }}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.1 }}
            >
                <ChevronUpIcon size={28} className="text-indigo-600" />
            </motion.button>
        </div>
    );
}
