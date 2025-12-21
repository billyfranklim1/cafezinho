import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface DonationAmountSelectorProps {
    value: number;
    onChange: (value: number) => void;
    className?: string;
}

const SUGGESTED_AMOUNTS = [500, 1000, 2500, 5000];

export function DonationAmountSelector({
    value,
    onChange,
    className,
}: DonationAmountSelectorProps) {
    const [customAmount, setCustomAmount] = useState('');
    const [isCustom, setIsCustom] = useState(false);

    const formatCurrency = (cents: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(cents / 100);
    };

    const handleSuggestedClick = (amount: number) => {
        setIsCustom(false);
        setCustomAmount('');
        onChange(amount);
    };

    const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value.replace(/[^\d,]/g, '');
        setCustomAmount(inputValue);
        setIsCustom(true);

        const numericValue = parseFloat(inputValue.replace(',', '.')) * 100;
        if (!isNaN(numericValue) && numericValue >= 100 && numericValue <= 1000000) {
            onChange(numericValue);
        }
    };

    return (
        <div className={cn('space-y-4', className)}>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {SUGGESTED_AMOUNTS.map((amount) => (
                    <Button
                        key={amount}
                        type="button"
                        variant={!isCustom && value === amount ? 'default' : 'outline'}
                        onClick={() => handleSuggestedClick(amount)}
                        className="h-auto py-3"
                    >
                        {formatCurrency(amount)}
                    </Button>
                ))}
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium">Valor personalizado</label>
                <Input
                    type="text"
                    placeholder="R$ 0,00"
                    value={customAmount}
                    onChange={handleCustomChange}
                    className="text-lg"
                />
                <p className="text-xs text-muted-foreground">
                    Valor mínimo: R$ 1,00 | Valor máximo: R$ 10.000,00
                </p>
            </div>
        </div>
    );
}
