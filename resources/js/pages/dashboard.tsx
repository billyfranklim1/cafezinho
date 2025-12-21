import { Button } from '@/components/ui/button';
import { DonationList } from '@/components/donation-list';
import { StatsCard } from '@/components/stats-card';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem, type Donation } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { DollarSign, Calendar, Gift, RefreshCw, Link2, Copy, Check } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

interface DashboardProps {
    stats: {
        total_received: number;
        monthly_total: number;
        donations_count: number;
    };
    public_page_url: string;
    slug: string;
    donations: {
        data: Donation[];
        links: any[];
        meta: any;
    };
    flash?: {
        success?: string;
    };
    [key: string]: unknown;
}

export default function Dashboard() {
    const { props } = usePage<DashboardProps>();
    const { stats, donations, flash, public_page_url, slug } = props;
    const [isSyncing, setIsSyncing] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleSync = (e: FormEvent) => {
        e.preventDefault();
        setIsSyncing(true);

        router.post(
            '/dashboard/sync',
            {},
            {
                onFinish: () => setIsSyncing(false),
            }
        );
    };

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(public_page_url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Erro ao copiar link:', err);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                {flash?.success && (
                    <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400">
                        {flash.success}
                    </div>
                )}

                <div className="grid gap-4 md:grid-cols-3">
                    <StatsCard
                        title="Total Recebido"
                        value={stats.total_received}
                        icon={DollarSign}
                    />
                    <StatsCard
                        title="Total do Mês"
                        value={stats.monthly_total}
                        icon={Calendar}
                    />
                    <StatsCard
                        title="Total de Doações"
                        value={stats.donations_count}
                        icon={Gift}
                    />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Link2 className="h-5 w-5" />
                            Sua página pública
                        </CardTitle>
                        <CardDescription>
                            Compartilhe este link para receber doações
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2">
                            <Input
                                value={public_page_url}
                                readOnly
                                className="flex-1 font-mono text-sm"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleCopyLink}
                            >
                                {copied ? (
                                    <>
                                        <Check className="h-4 w-4 mr-2" />
                                        Copiado!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4 mr-2" />
                                        Copiar
                                    </>
                                )}
                            </Button>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                            Seu slug: <code className="bg-muted px-1 py-0.5 rounded">{slug}</code>
                        </p>
                    </CardContent>
                </Card>

                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Doações Recentes</h2>
                    <form onSubmit={handleSync}>
                        <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            disabled={isSyncing}
                        >
                            <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                            {isSyncing ? 'Sincronizando...' : 'Sincronizar'}
                        </Button>
                    </form>
                </div>

                <DonationList donations={donations.data} />
            </div>
        </AppLayout>
    );
}
