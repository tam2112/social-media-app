'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { animateScroll as scroll } from 'react-scroll';
import { twMerge } from 'tailwind-merge';
import { ChevronDownIcon } from 'lucide-react';

export default function ScrollToBottom({ className, containerId }: { className?: string; containerId?: string }) {
    // Chúng ta có thể sử dụng useState để ẩn/hiện nút khi ở cuối trang,
    // nhưng thường ScrollToBottom sẽ luôn hiển thị khi không ở cuối trang
    const [isVisible, setIsVisible] = useState(true);

    // Logic để xác định vị trí cuộn: Ẩn nút khi đã ở cuối trang (bottom)
    useEffect(() => {
        const scrollElement = containerId ? document.getElementById(containerId) : window;

        if (!scrollElement) return;

        const target = scrollElement as EventTarget;

        const toggleVisibility = () => {
            const isWindow = scrollElement === window;
            const element = isWindow ? document.documentElement : (scrollElement as HTMLElement);

            const scrollTop = isWindow ? window.scrollY : element.scrollTop;
            const scrollHeight = isWindow ? element.scrollHeight : element.scrollHeight;
            const clientHeight = isWindow ? element.clientHeight : element.clientHeight;

            // Kiểm tra xem đã cuộn đến cuối (trong vòng 50px) chưa
            const isAtBottom = scrollTop + clientHeight >= scrollHeight - 50;

            setIsVisible(!isAtBottom);
        };

        // Kích hoạt lần đầu và lắng nghe sự kiện cuộn
        toggleVisibility();
        target.addEventListener('scroll', toggleVisibility);

        return () => target.removeEventListener('scroll', toggleVisibility);
    }, [containerId]);

    // Hàm cuộn xuống cuối trang
    const scrollToBottom = () => {
        scroll.scrollToBottom({
            duration: 500,
            smooth: true,
            // Sử dụng containerId để nhắm mục tiêu phần tử cuộn
            containerId: containerId,
        });
    };

    return (
        <div className={twMerge('fixed bottom-24 right-24 z-99999', className)}>
            <motion.button
                onClick={scrollToBottom}
                className="size-11 flex items-center justify-center rounded-full bg-white border-2 border-indigo-600 shadow-lg hover:opacity-90 transition-opacity duration-300 cursor-pointer"
                aria-label="Go to bottom"
                initial={{ scale: 0 }}
                animate={{ scale: isVisible ? 1 : 0 }}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.1 }}
            >
                <ChevronDownIcon size={28} className="text-indigo-600" />
            </motion.button>
        </div>
    );
}
