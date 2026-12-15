import { Head } from '@inertiajs/react';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <>
            <Head title={`${error.status} — Fills Code`} />
            <div className="flex min-h-screen items-center justify-center bg-[#08090D] px-6 text-[#F4F5FA]">
                <main className="flex items-center gap-4 text-[#A5A9B7]">
                    <span className="border-r border-white/15 pr-4 text-lg font-medium text-[#F4F5FA]">
                        {error.status}
                    </span>
                    <p className="text-sm">{error.message}</p>
                </main>
            </div>
        </>
    );
}
