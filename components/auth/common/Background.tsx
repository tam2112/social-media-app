import { assets } from '@/public/assets';
import Image from 'next/image';

export default function Background() {
    return <Image src={assets.bgImage} alt="bg" className="absolute top-0 left-0 -z-1 w-full h-full object-cover" />;
}
