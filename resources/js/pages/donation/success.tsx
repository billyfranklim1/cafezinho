import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PublicLayout from '@/layouts/public-layout';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';

interface DonationSuccessPageProps {
    thank_you_message?: string | null;
}

export default function DonationSuccessPage({ thank_you_message }: DonationSuccessPageProps) {
    return (
        <PublicLayout title="Doação Confirmada">
            <Head title="Doação Confirmada" />
            <div className="flex min-h-[calc(100vh-200px)] items-center justify-center p-4">
                <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4">
                        <CheckCircle2 className="h-16 w-16 text-green-600" />
                    </div>
                    <CardTitle className="text-2xl">Obrigado pela sua doação!</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {thank_you_message ? (
                        <p className="text-center text-foreground whitespace-pre-wrap">
                            {thank_you_message}
                        </p>
                    ) : (
                        <p className="text-center text-muted-foreground">
                            Seu pagamento foi confirmado com sucesso. Sua doação faz toda a diferença!
                        </p>
                    )}

                    <div className="flex flex-col gap-2">
                        <Button asChild className="w-full">
                            <Link href="/">Voltar para o início</Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
            </div>
        </PublicLayout>
    );
}
