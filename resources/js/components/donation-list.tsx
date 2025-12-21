import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { type Donation } from '@/types';
import { cn } from '@/lib/utils';

interface DonationListProps {
    donations: Donation[];
    className?: string;
}

const getStatusBadgeVariant = (status: Donation['status']) => {
    switch (status) {
        case 'paid':
            return 'default';
        case 'pending':
            return 'secondary';
        case 'cancelled':
        case 'expired':
            return 'destructive';
        case 'refunded':
            return 'outline';
        default:
            return 'outline';
    }
};

const getStatusLabel = (status: Donation['status']) => {
    const labels: Record<Donation['status'], string> = {
        pending: 'Pendente',
        paid: 'Pago',
        cancelled: 'Cancelado',
        expired: 'Expirado',
        refunded: 'Reembolsado',
    };
    return labels[status] || status;
};

export function DonationList({ donations, className }: DonationListProps) {
    if (donations.length === 0) {
        return (
            <Card className={className}>
                <CardContent className="py-8 text-center text-muted-foreground">
                    Nenhuma doação encontrada.
                </CardContent>
            </Card>
        );
    }

    return (
        <div className={cn('space-y-3', className)}>
            {donations.map((donation) => (
                <Card key={donation.id}>
                    <CardContent className="py-4">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium">
                                        {donation.donor_name || 'Anônimo'}
                                    </span>
                                    <Badge variant={getStatusBadgeVariant(donation.status)}>
                                        {getStatusLabel(donation.status)}
                                    </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {donation.created_at}
                                </p>
                                {donation.message && (
                                    <p className="mt-2 text-sm">{donation.message}</p>
                                )}
                            </div>
                            <div className="ml-4 text-right">
                                <div className="text-lg font-bold">
                                    {donation.formatted_amount || `R$ ${(donation.amount / 100).toFixed(2).replace('.', ',')}`}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
