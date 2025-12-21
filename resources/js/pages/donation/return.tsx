import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PublicLayout from '@/layouts/public-layout';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, Clock, XCircle, AlertCircle } from 'lucide-react';

interface DonationReturnPageProps {
    status: string;
    donation?: {
        id: number;
        amount: string;
        status: string;
    };
}

export default function DonationReturnPage({ status, donation }: DonationReturnPageProps) {
    const getStatusConfig = () => {
        switch (status) {
            case 'paid':
                return {
                    icon: CheckCircle2,
                    title: 'Doação confirmada!',
                    message: 'Obrigado pela sua doação! Seu pagamento foi confirmado.',
                    color: 'text-green-600',
                    badge: 'paid',
                };
            case 'pending':
                return {
                    icon: Clock,
                    title: 'Pagamento pendente',
                    message:
                        'Sua doação está aguardando confirmação. Complete o pagamento para finalizar a doação.',
                    color: 'text-yellow-600',
                    badge: 'pending',
                };
            case 'cancelled':
                return {
                    icon: XCircle,
                    title: 'Doação cancelada',
                    message: 'A doação foi cancelada. Você pode fazer uma nova doação se desejar.',
                    color: 'text-red-600',
                    badge: 'cancelled',
                };
            case 'expired':
                return {
                    icon: AlertCircle,
                    title: 'Doação expirada',
                    message:
                        'O prazo para pagamento expirou. Você pode fazer uma nova doação se desejar.',
                    color: 'text-gray-600',
                    badge: 'expired',
                };
            default:
                return {
                    icon: AlertCircle,
                    title: 'Status desconhecido',
                    message: 'Não foi possível determinar o status da doação.',
                    color: 'text-gray-600',
                    badge: 'pending',
                };
        }
    };

    const config = getStatusConfig();
    const Icon = config.icon;

    const getBadgeVariant = (badgeStatus: string) => {
        switch (badgeStatus) {
            case 'paid':
                return 'default';
            case 'pending':
                return 'secondary';
            case 'cancelled':
            case 'expired':
                return 'destructive';
            default:
                return 'outline';
        }
    };

    return (
        <PublicLayout title="Status da Doação">
            <Head title="Status da Doação" />
            <div className="flex min-h-[calc(100vh-200px)] items-center justify-center p-4">
                <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4">
                        <Icon className={`h-16 w-16 ${config.color}`} />
                    </div>
                    <CardTitle className="text-2xl">{config.title}</CardTitle>
                    {donation && (
                        <Badge variant={getBadgeVariant(config.badge)} className="mt-2 mx-auto">
                            {config.badge}
                        </Badge>
                    )}
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-center text-muted-foreground">{config.message}</p>

                    {donation && (
                        <div className="rounded-lg border p-4 bg-muted/50">
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium">Valor:</span>
                                <span className="text-lg font-bold">{donation.amount}</span>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col gap-2">
                        <Button asChild className="w-full">
                            <Link href="/">Voltar para o início</Link>
                        </Button>
                        {donation && status !== 'paid' && (
                            <Button asChild variant="outline" className="w-full">
                                <Link href={`/coffee/${donation.id}`}>Tentar novamente</Link>
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
            </div>
        </PublicLayout>
    );
}
