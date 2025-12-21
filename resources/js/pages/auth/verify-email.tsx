// Components
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import PublicLayout from '@/layouts/public-layout';
import { logout } from '@/routes';
import { send } from '@/routes/verification';
import { Form, Head } from '@inertiajs/react';

export default function VerifyEmail({ status }: { status?: string }) {
    return (
        <PublicLayout title="Verificar email">
            <Head title="Verificação de email" />
            <div className="flex min-h-[calc(100vh-200px)] items-center justify-center p-4">
                <Card className="w-full max-w-md">
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl">Verificar email</CardTitle>
                        <CardDescription>
                            Por favor, verifique seu endereço de email clicando no link que acabamos de enviar para você.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>

            {status === 'verification-link-sent' && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">
                    Um novo link de verificação foi enviado para o endereço de email
                    fornecido durante o registro.
                </div>
            )}

            <Form {...send.form()} className="space-y-6 text-center">
                {({ processing }) => (
                    <>
                        <Button disabled={processing} variant="secondary" className="w-full">
                            {processing && <Spinner />}
                            Reenviar email de verificação
                        </Button>

                        <TextLink
                            href={logout()}
                            className="mx-auto mt-4 block text-sm"
                        >
                            Sair
                        </TextLink>
                    </>
                )}
            </Form>
                    </CardContent>
                </Card>
            </div>
        </PublicLayout>
    );
}
