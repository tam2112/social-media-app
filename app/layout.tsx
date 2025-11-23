import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Toaster } from 'react-hot-toast';

const outfit = Outfit({
    subsets: ['latin'],
    weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
    variable: '--font-outfit',
});

export const metadata: Metadata = {
    title: 'Social Media App 🚀',
    description:
        'Say hello to PingUp — the place where posts ping, conversations pop, and connections grow! Share your moments, interact with friends, and discover new stories every day.',
    openGraph: {
        title: 'Social Media App 🚀',
        description:
            'Say hello to PingUp — the place where posts ping, conversations pop, and connections grow! Share your moments, interact with friends, and discover new stories every day.',
        images: [
            {
                url: 'https://plus.unsplash.com/premium_photo-1684979565865-3539a542296e?q=80&w=1183&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
                width: 1170,
                height: 1088,
                alt: 'Alt',
            },
        ],
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <AuthProvider>
            <html lang="en" suppressHydrationWarning>
                <body className={`${outfit.variable} font-outfit antialiased`}>
                    <Toaster />
                    {children}
                </body>
            </html>
        </AuthProvider>
    );
}
