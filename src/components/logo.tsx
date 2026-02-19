import Link from 'next/link';
import { BookOpenText } from 'lucide-react';

export const Logo = () => {
    return (
        <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <BookOpenText className="w-8 h-8 text-blue-500" strokeWidth={2.5} />
            <span className="font-bold text-2xl text-blue-500 font-headline tracking-tighter">
                SuperNote.ai
            </span>
        </Link>
    );
};
