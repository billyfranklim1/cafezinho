import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DonationAmountSelector } from './donation-amount-selector';
import { router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import InputError from './input-error';

interface DonationFormProps {
    creatorId: number;
    errors?: Record<string, string>;
}

export function DonationForm({ creatorId, errors }: DonationFormProps) {
    const [amount, setAmount] = useState(0);
    const [formData, setFormData] = useState({
        donor_name: '',
        donor_email: '',
        donor_phone: '',
        donor_cpf: '',
        message: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const formatPhone = (value: string) => {
        const numbers = value.replace(/\D/g, '');
        if (numbers.length <= 10) {
            return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
        }
        return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    };

    const formatCPF = (value: string) => {
        const numbers = value.replace(/\D/g, '').slice(0, 11);
        return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        if (amount < 100 || amount > 1000000) {
            return;
        }

        setIsSubmitting(true);

        router.post(
            '/donations',
            {
                creator_id: creatorId,
                amount,
                ...formData,
            },
            {
                onFinish: () => setIsSubmitting(false),
            }
        );
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Fazer uma doação</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <Label htmlFor="amount">Valor da doação</Label>
                        <DonationAmountSelector
                            value={amount}
                            onChange={setAmount}
                            className="mt-2"
                        />
                        {errors?.amount && <InputError message={errors.amount} className="mt-1" />}
                    </div>

                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="donor_name">Nome completo *</Label>
                            <Input
                                id="donor_name"
                                value={formData.donor_name}
                                onChange={(e) =>
                                    setFormData({ ...formData, donor_name: e.target.value })
                                }
                                required
                                className="mt-1"
                            />
                            {errors?.donor_name && (
                                <InputError message={errors.donor_name} className="mt-1" />
                            )}
                        </div>

                        <div>
                            <Label htmlFor="donor_email">Email *</Label>
                            <Input
                                id="donor_email"
                                type="email"
                                value={formData.donor_email}
                                onChange={(e) =>
                                    setFormData({ ...formData, donor_email: e.target.value })
                                }
                                required
                                className="mt-1"
                            />
                            {errors?.donor_email && (
                                <InputError message={errors.donor_email} className="mt-1" />
                            )}
                        </div>

                        <div>
                            <Label htmlFor="donor_phone">Telefone *</Label>
                            <Input
                                id="donor_phone"
                                type="tel"
                                value={formData.donor_phone}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        donor_phone: formatPhone(e.target.value),
                                    })
                                }
                                placeholder="(00) 00000-0000"
                                required
                                className="mt-1"
                            />
                            {errors?.donor_phone && (
                                <InputError message={errors.donor_phone} className="mt-1" />
                            )}
                        </div>

                        <div>
                            <Label htmlFor="donor_cpf">CPF *</Label>
                            <Input
                                id="donor_cpf"
                                value={formData.donor_cpf}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        donor_cpf: formatCPF(e.target.value),
                                    })
                                }
                                placeholder="000.000.000-00"
                                required
                                className="mt-1"
                            />
                            {errors?.donor_cpf && (
                                <InputError message={errors.donor_cpf} className="mt-1" />
                            )}
                        </div>

                        <div>
                            <Label htmlFor="message">Mensagem (opcional)</Label>
                            <textarea
                                id="message"
                                value={formData.message}
                                onChange={(e) =>
                                    setFormData({ ...formData, message: e.target.value })
                                }
                                maxLength={200}
                                rows={3}
                                className="mt-1 flex w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                            />
                            <p className="mt-1 text-xs text-muted-foreground">
                                {formData.message.length}/200 caracteres
                            </p>
                            {errors?.message && (
                                <InputError message={errors.message} className="mt-1" />
                            )}
                        </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={isSubmitting || amount < 100}>
                        {isSubmitting ? 'Processando...' : 'Fazer Doação'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
