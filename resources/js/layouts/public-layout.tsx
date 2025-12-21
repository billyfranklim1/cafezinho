import { Button } from '@/components/ui/button';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { type ReactNode } from 'react';
import { dashboard, home, login, register } from '@/routes';

interface PublicLayoutProps {
    children: ReactNode;
    title?: string;
}

export default function PublicLayout({ children, title }: PublicLayoutProps) {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            {title && <Head title={title} />}
            <div className="min-h-screen bg-background flex flex-col">
                <header className="border-b">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex h-16 items-center justify-between">
                            <Link href={home()} className="flex items-center">
                                <img 
                                    src="/logo-cafezinho.png" 
                                    alt="Cafezinho" 
                                    className="h-8 w-auto"
                                />
                            </Link>

                            <nav className="flex items-center gap-4">
                                {auth.user ? (
                                    <>
                                        <Button asChild variant="ghost">
                                            <Link href={dashboard()}>Dashboard</Link>
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button asChild variant="ghost">
                                            <Link href={login()}>Entrar</Link>
                                        </Button>
                                        <Button asChild>
                                            <Link href={register()}>Criar conta</Link>
                                        </Button>
                                    </>
                                )}
                            </nav>
                        </div>
                    </div>
                </header>

                <main className="flex-1">{children}</main>

                <footer className="border-t py-8">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col items-center gap-4 text-center text-sm text-muted-foreground">
                            <img 
                                src="/logo-cafezinho.png" 
                                alt="Cafezinho" 
                                className="h-6 w-auto opacity-70"
                            />
                            <p>© {new Date().getFullYear()} Cafezinho. Feito com ❤️ para criadores.</p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
