import { Button } from '@/components/ui/button';
import PublicLayout from '@/layouts/public-layout';
import { dashboard, login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Heart, DollarSign, Users } from 'lucide-react';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage<SharedData>().props;

    return (
        <PublicLayout title="Cafezinho - Receba doações dos seus apoiadores">
            <Head title="Cafezinho - Receba doações dos seus apoiadores" />
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <div className="text-center">
                    <div className="mb-6 inline-flex items-center justify-center">
                        <img 
                            src="/logo-cafezinho.png" 
                            alt="Cafezinho" 
                            className="h-20 w-auto"
                        />
                    </div>
                    <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
                        Receba doações dos seus{' '}
                        <span className="text-primary">apoiadores</span>
                    </h1>
                    <p className="mb-8 text-lg text-muted-foreground sm:text-xl">
                        Crie sua página personalizada e comece a receber doações via PIX de forma
                        simples e segura.
                    </p>
                    <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                        {auth.user ? (
                            <Button asChild size="lg">
                                <Link href={dashboard()}>Acessar Dashboard</Link>
                            </Button>
                        ) : (
                            <>
                                <Button asChild size="lg">
                                    <Link href={register()}>Criar conta grátis</Link>
                                </Button>
                                <Button asChild size="lg" variant="outline">
                                    <Link href={login()}>Já tenho conta</Link>
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-lg border p-6">
                        <div className="mb-4 inline-flex items-center justify-center rounded-lg bg-primary/10 p-2">
                            <DollarSign className="h-6 w-6 text-primary" />
                        </div>
                        <h3 className="mb-2 text-xl font-semibold">Doações via PIX</h3>
                        <p className="text-muted-foreground">
                            Receba doações instantaneamente via PIX. Processamento rápido e seguro.
                        </p>
                    </div>

                    <div className="rounded-lg border p-6">
                        <div className="mb-4 inline-flex items-center justify-center rounded-lg bg-primary/10 p-2">
                            <Users className="h-6 w-6 text-primary" />
                        </div>
                        <h3 className="mb-2 text-xl font-semibold">Página Personalizada</h3>
                        <p className="text-muted-foreground">
                            Crie sua página única com seu nome, foto e bio. Compartilhe facilmente
                            com seus seguidores.
                        </p>
                    </div>

                    <div className="rounded-lg border p-6 sm:col-span-2 lg:col-span-1">
                        <div className="mb-4 inline-flex items-center justify-center rounded-lg bg-primary/10 p-2">
                            <Heart className="h-6 w-6 text-primary" />
                        </div>
                        <h3 className="mb-2 text-xl font-semibold">Gratuito para Sempre</h3>
                        <p className="text-muted-foreground">
                            Sem taxas ocultas. Você recebe 100% das doações diretamente na sua
                            conta.
                        </p>
                    </div>
                </div>

                <div className="mt-20 rounded-lg border bg-muted/50 p-8 text-center">
                    <h2 className="mb-4 text-2xl font-bold">Como funciona?</h2>
                    <div className="mx-auto max-w-3xl">
                        <ol className="grid gap-6 text-left sm:grid-cols-3">
                            <li>
                                <div className="mb-2 flex items-center gap-2">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                                        1
                                    </span>
                                    <h3 className="font-semibold">Crie sua conta</h3>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Cadastre-se gratuitamente e personalize seu perfil
                                </p>
                            </li>
                            <li>
                                <div className="mb-2 flex items-center gap-2">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                                        2
                                    </span>
                                    <h3 className="font-semibold">Compartilhe seu link</h3>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Compartilhe sua página única com seus seguidores
                                </p>
                            </li>
                            <li>
                                <div className="mb-2 flex items-center gap-2">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                                        3
                                    </span>
                                    <h3 className="font-semibold">Receba doações</h3>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Acompanhe suas doações no dashboard em tempo real
                                </p>
                            </li>
                        </ol>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}