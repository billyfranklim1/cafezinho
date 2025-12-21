import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
        id: number;
        name: string;
        email: string;
        avatar?: string;
        slug?: string;
        bio?: string;
        thank_you_message?: string | null;
        email_verified_at: string | null;
        two_factor_enabled?: boolean;
        created_at: string;
        updated_at: string;
        [key: string]: unknown; // This allows for additional properties...
    }

export interface Creator {
    id: number;
    name: string;
    slug: string;
    bio?: string;
    avatar?: string | null;
}

export interface Donation {
    id: number;
    creator_id: number;
    billing_id?: string;
    customer_id?: string;
    amount: number;
    formatted_amount: string;
    status: 'pending' | 'paid' | 'cancelled' | 'expired' | 'refunded';
    donor_name: string;
    donor_email: string;
    donor_phone?: string;
    donor_cpf?: string;
    message?: string;
    created_at: string;
    updated_at: string;
}
