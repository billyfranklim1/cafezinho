import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import PublicLayout from '@/layouts/public-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Copy, Check, Clock, QrCode, Play, CheckCircle2, Sparkles } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

interface DonationPaymentPageProps {
    donation: {
        id: number;
        amount: number;
        formatted_amount: string;
        donor_name: string;
        message?: string;
    };
    pix_qr_code: {
        id: string;
        br_code: string;
        br_code_base64?: string;
        status: string;
        expires_at?: string;
    };
    creator: {
        name: string;
        slug: string;
        thank_you_message?: string | null;
    };
    is_development?: boolean;
    flash?: {
        success?: string;
        error?: string;
    };
}

export default function DonationPaymentPage({
    donation,
    pix_qr_code,
    creator,
    is_development = false,
    flash,
}: DonationPaymentPageProps) {
    const [copied, setCopied] = useState(false);
    const [copiedBrCode, setCopiedBrCode] = useState(false);
    const [confettiTriggered, setConfettiTriggered] = useState(false);
    const { post, processing } = useForm();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const isPaid = pix_qr_code.status === 'PAID';

    useEffect(() => {
        if (isPaid && !confettiTriggered) {
            setConfettiTriggered(true);
            triggerConfetti();
        }
    }, [isPaid, confettiTriggered]);

    const triggerConfetti = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.style.display = 'block';
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const confettiColors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899'];
        const confettiPieces: Array<{
            x: number;
            y: number;
            r: number;
            d: number;
            color: string;
            tilt: number;
            tiltAngleIncrement: number;
            tiltAngle: number;
        }> = [];

        const confettiCount = 150;

        for (let i = 0; i < confettiCount; i++) {
            confettiPieces.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                r: Math.random() * 6 + 4,
                d: Math.random() * confettiCount,
                color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
                tilt: Math.floor(Math.random() * 10) - 10,
                tiltAngleIncrement: Math.random() * 0.07 + 0.05,
                tiltAngle: 0,
            });
        }

        let animationId: number;
        let angle = 0;

        const draw = () => {
            if (!ctx) return;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            confettiPieces.forEach((p) => {
                ctx.beginPath();
                ctx.lineWidth = p.r / 2;
                ctx.strokeStyle = p.color;
                ctx.moveTo(p.x + p.tilt + p.r, p.y);
                ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
                ctx.stroke();

                p.tiltAngle += p.tiltAngleIncrement;
                p.y += (Math.cos(angle + p.d) + 3 + p.r / 2) / 2;
                p.tilt = Math.sin(p.tiltAngle - p.r / 3) * 15;
            });

            angle += 0.01;

            const stillFalling = confettiPieces.some((p) => p.y < canvas.height);
            if (stillFalling) {
                animationId = requestAnimationFrame(draw);
            } else {
                setTimeout(() => {
                    if (ctx && canvas) {
                        ctx.clearRect(0, 0, canvas.width, canvas.height);
                        canvas.style.display = 'none';
                    }
                }, 3000);
            }
        };

        draw();
    };

    const handleCopyBrCode = async () => {
        try {
            await navigator.clipboard.writeText(pix_qr_code.br_code);
            setCopiedBrCode(true);
            setTimeout(() => setCopiedBrCode(false), 2000);
        } catch (err) {
            console.error('Erro ao copiar:', err);
        }
    };

    const handleSimulatePayment = () => {
        post(`/donation/${donation.id}/simulate`, {
            onSuccess: () => {
                window.location.reload();
            },
        });
    };

    return (
        <PublicLayout title={isPaid ? 'Pagamento Confirmado!' : 'Pagamento da Doação'}>
            <Head title={isPaid ? 'Pagamento Confirmado!' : 'Pagamento da Doação'} />
            <canvas
                ref={canvasRef}
                className="fixed inset-0 pointer-events-none z-50"
                style={{ display: 'none' }}
            />
            <div className="mx-auto max-w-2xl px-4 py-12">
                <Card>
                    <CardHeader className="text-center">
                        {isPaid ? (
                            <>
                                <div className="mx-auto mb-4">
                                    <CheckCircle2 className="h-20 w-20 text-green-500" />
                                </div>
                                <CardTitle className="text-3xl text-green-600 dark:text-green-400">
                                    Pagamento Confirmado! 🎉
                                </CardTitle>
                                <CardDescription className="text-lg mt-2">
                                    Obrigado pela sua doação!
                                </CardDescription>
                            </>
                        ) : (
                            <>
                                <CardTitle className="text-2xl">Complete seu pagamento</CardTitle>
                                <CardDescription>
                                    Escaneie o QR Code ou copie o link para pagar via PIX
                                </CardDescription>
                            </>
                        )}
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="text-center space-y-2">
                            <p className="text-sm text-muted-foreground">Doação para</p>
                            <p className="text-xl font-semibold">{creator.name}</p>
                            <p className="text-3xl font-bold text-primary">{donation.formatted_amount}</p>
                        </div>

                        {donation.message && (
                            <div className="rounded-lg border p-4 bg-muted/50">
                                <p className="text-sm text-muted-foreground mb-1">Mensagem:</p>
                                <p className="text-sm">{donation.message}</p>
                            </div>
                        )}

                        {isPaid ? (
                            <div className="rounded-lg border-2 border-green-500 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 p-6">
                                <div className="text-center space-y-4">
                                    <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400">
                                        <Sparkles className="h-6 w-6 animate-pulse" />
                                        <span className="text-lg font-semibold">Sua doação foi confirmada!</span>
                                        <Sparkles className="h-6 w-6 animate-pulse" />
                                    </div>
                                    {creator.thank_you_message ? (
                                        <div className="rounded-lg bg-white/50 dark:bg-black/20 p-4 border border-green-200 dark:border-green-800">
                                            <p className="text-sm font-medium text-muted-foreground mb-2">
                                                Mensagem de {creator.name}:
                                            </p>
                                            <p className="text-base text-foreground whitespace-pre-wrap leading-relaxed">
                                                {creator.thank_you_message}
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">
                                            O criador <strong>{creator.name}</strong> recebeu sua doação e ficou muito feliz! 
                                            Sua contribuição faz toda a diferença.
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="flex flex-col items-center space-y-4">
                                    <div className="p-4 bg-white rounded-lg border-2 border-dashed border-gray-300">
                                        {pix_qr_code.br_code_base64 ? (
                                            <img
                                                src={pix_qr_code.br_code_base64}
                                                alt="QR Code PIX"
                                                className="w-64 h-64"
                                            />
                                        ) : (
                                            <div className="w-64 h-64 flex items-center justify-center">
                                                <QrCode className="w-32 h-32 text-muted-foreground animate-pulse" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="w-full space-y-3">
                                        <div>
                                            <label className="text-sm font-medium mb-2 block">
                                                Código PIX (Copia e Cola):
                                            </label>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    readOnly
                                                    value={pix_qr_code.br_code}
                                                    className="flex-1 px-3 py-2 text-sm border rounded-md bg-muted font-mono"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={handleCopyBrCode}
                                                >
                                                    {copiedBrCode ? (
                                                        <Check className="h-4 w-4 text-green-500" />
                                                    ) : (
                                                        <Copy className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                        <p className="text-xs text-center text-muted-foreground">
                                            Escaneie o QR Code acima ou copie o código PIX para pagar no app do seu banco
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4" />
                                        <span>Aguardando pagamento</span>
                                    </div>
                                    {pix_qr_code.expires_at && (
                                        <p className="text-xs">
                                            Expira em: {new Date(pix_qr_code.expires_at).toLocaleString('pt-BR')}
                                        </p>
                                    )}
                                </div>
                            </>
                        )}

                        {is_development && pix_qr_code.status === 'PENDING' && (
                            <div className="rounded-lg border-2 border-dashed border-yellow-500 bg-yellow-50 dark:bg-yellow-950 p-4">
                                <div className="text-center space-y-3">
                                    <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                                        Ambiente de Desenvolvimento
                                    </p>
                                    <p className="text-xs text-yellow-700 dark:text-yellow-300">
                                        Você pode simular o pagamento para testar o fluxo
                                    </p>
                                    <Button
                                        type="button"
                                        onClick={handleSimulatePayment}
                                        disabled={processing}
                                        className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
                                    >
                                        <Play className="mr-2 h-4 w-4" />
                                        {processing ? 'Simulando...' : 'Simular Pagamento'}
                                    </Button>
                                </div>
                            </div>
                        )}

                        {flash?.success && (
                            <div className="rounded-lg border border-green-500 bg-green-50 dark:bg-green-950 p-3">
                                <p className="text-sm text-green-800 dark:text-green-200 text-center">
                                    {flash.success}
                                </p>
                            </div>
                        )}

                        {flash?.error && (
                            <div className="rounded-lg border border-red-500 bg-red-50 dark:bg-red-950 p-3">
                                <p className="text-sm text-red-800 dark:text-red-200 text-center">
                                    {flash.error}
                                </p>
                            </div>
                        )}

                        <div className="border-t pt-4 space-y-2">
                            {isPaid ? (
                                <>
                                    <Button asChild className="w-full" size="lg">
                                        <Link href={`/coffee/${creator.slug}`}>
                                            Ver mais do {creator.name}
                                        </Link>
                                    </Button>
                                    <Button asChild className="w-full" variant="outline">
                                        <Link href="/">Ir para o início</Link>
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button asChild className="w-full" variant="outline">
                                        <Link href={`/coffee/${creator.slug}`}>Voltar para a página</Link>
                                    </Button>
                                    <Button asChild className="w-full" variant="ghost">
                                        <Link href="/">Ir para o início</Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </PublicLayout>
    );
}

