import Responsive from '@/components/client/home/Responsive';

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        // eslint-disable-next-line react/no-children-prop
        <Responsive children={children} />
    );
}
