import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DonationForm } from '@/components/donation-form';
import PublicLayout from '@/layouts/public-layout';
import { type Creator } from '@/types';
import { Head } from '@inertiajs/react';

interface CoffeePageProps {
    creator: Creator;
    errors?: Record<string, string>;
}

export default function CoffeePage({ creator, errors }: CoffeePageProps) {
    const initials = creator.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <PublicLayout title={`Apoiar ${creator.name}`}>
            <Head title={`Apoiar ${creator.name}`} />
            <div className="mx-auto max-w-4xl px-4 py-12">
                <div className="mb-8 text-center">
                    <Avatar className="mx-auto mb-4 h-24 w-24">
                        <AvatarImage src={creator.avatar || undefined} alt={creator.name} />
                        <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                    </Avatar>
                    <h1 className="mb-2 text-4xl font-bold">{creator.name}</h1>
                    {creator.bio && (
                        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                            {creator.bio}
                        </p>
                    )}
                </div>

                <div className="mx-auto max-w-md">
                    <DonationForm creatorId={creator.id} errors={errors} />
                </div>
            </div>
        </PublicLayout>
    );
}
