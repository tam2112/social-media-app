import Background from '@/components/auth/common/Background';
import Branding from '@/components/auth/common/Branding';

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex flex-col md:flex-row">
            <Background />
            <Branding />
            <div className="flex-1 flex items-center justify-center p-6 sm:p-10">{children}</div>
        </div>
    );
}
