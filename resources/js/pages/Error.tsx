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
            <div className="flex min-h-screen items-center justify-center bg-nila-900 px-6 text-kapas-100">
                <main className="flex items-center gap-4 text-kapas-300">
                    <span className="border-r border-kapas-300/30 pr-4 text-lg font-medium text-kapas-100">
                        {error.status}
                    </span>
                    <p className="text-sm">{error.message}</p>
                </main>
            </div>
        </>
    );
}
