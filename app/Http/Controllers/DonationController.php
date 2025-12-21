<?php

namespace App\Http\Controllers;

use App\Http\Requests\DonationRequest;
use App\Models\Donation;
use App\Models\User;
use App\Services\AbacatePayService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class DonationController extends Controller
{
    protected AbacatePayService $abacatePayService;

    public function __construct(AbacatePayService $abacatePayService)
    {
        $this->abacatePayService = $abacatePayService;
    }

    public function store(DonationRequest $request)
    {
        try {
            $creator = User::findOrFail($request->creator_id);

            $pixQrCode = $this->abacatePayService->createPixQrCode([
                'amount' => $request->amount,
                'description' => $request->message ?? "Doação para {$creator->name}",
                'expires_in' => 3600, // 1 hora
                'customer' => [
                    'name' => $request->donor_name,
                    'email' => $request->donor_email,
                    'cellphone' => $this->formatPhone($request->donor_phone),
                    'taxId' => $request->donor_cpf,
                ],
            ]);

            $donation = Donation::create([
                'creator_id' => $creator->id,
                'pix_qr_code_id' => $pixQrCode->id,
                'pix_br_code' => $pixQrCode->br_code,
                'pix_br_code_base64' => $pixQrCode->br_code_base64,
                'customer_id' => $pixQrCode->customer?->id ?? null,
                'amount' => $request->amount,
                'status' => 'pending',
                'donor_name' => $request->donor_name,
                'donor_email' => $request->donor_email,
                'donor_phone' => $request->donor_phone,
                'donor_cpf' => $request->donor_cpf,
                'message' => $request->message,
            ]);

            // Redireciona para a página de pagamento
            return redirect()->route('donation.payment', $donation);
        } catch (\Exception $e) {
            Log::error('Erro ao processar doação', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()->back()->withErrors([
                'donation' => 'Erro ao processar doação. Tente novamente.',
            ]);
        }
    }

    public function payment(Donation $donation): Response
    {
        $donation->load('creator');
        
        if (!$donation->pix_qr_code_id) {
            abort(404, 'Doação não encontrada ou sem QR Code');
        }

        try {
            $pixQrCodeData = $this->abacatePayService->checkPixQrCode($donation->pix_qr_code_id);
            $status = $donation->status === 'paid' ? 'PAID' : ($pixQrCodeData['status'] ?? 'PENDING');
            
            return Inertia::render('donation/payment', [
                'donation' => [
                    'id' => $donation->id,
                    'amount' => $donation->amount / 100,
                    'formatted_amount' => $donation->formatted_amount,
                    'donor_name' => $donation->donor_name,
                    'message' => $donation->message,
                ],
                'pix_qr_code' => [
                    'id' => $donation->pix_qr_code_id,
                    'br_code' => $donation->pix_br_code,
                    'br_code_base64' => $donation->pix_br_code_base64,
                    'status' => $status,
                    'expires_at' => $pixQrCodeData['expiresAt'] ?? null,
                ],
                'creator' => [
                    'name' => $donation->creator->name,
                    'slug' => $donation->creator->slug,
                    'thank_you_message' => $donation->creator->thank_you_message,
                ],
                'is_development' => app()->environment('local', 'testing'),
                'flash' => [
                    'success' => session('success'),
                    'error' => session('error'),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Erro ao exibir página de pagamento', [
                'error' => $e->getMessage(),
                'donation_id' => $donation->id,
            ]);

            return redirect()->back()->withErrors([
                'payment' => 'Erro ao carregar página de pagamento. Tente novamente.',
            ]);
        }
    }

    public function simulatePayment(Donation $donation): RedirectResponse
    {
        if (!app()->environment('local', 'testing')) {
            abort(403, 'Simulação de pagamento disponível apenas em ambiente de desenvolvimento');
        }

        try {
            $pixQrCode = $this->abacatePayService->simulatePixPayment($donation->pix_qr_code_id);

            $donation->update([
                'status' => $this->mapStatus($pixQrCode->status->value ?? 'paid'),
            ]);

            return redirect()->route('donation.payment', $donation)->with('success', 'Pagamento simulado com sucesso!');
        } catch (\Exception $e) {
            Log::error('Erro ao simular pagamento', [
                'error' => $e->getMessage(),
                'donation_id' => $donation->id,
            ]);

            return redirect()->route('donation.payment', $donation)->withErrors([
                'simulation' => 'Erro ao simular pagamento. Tente novamente.',
            ]);
        }
    }

    public function return(Request $request): Response
    {
        $billingId = $request->query('billing_id');
        $donation = null;
        $status = 'unknown';

        if ($billingId) {
            $donation = Donation::where('billing_id', $billingId)->first();

            if ($donation) {
                $status = $donation->status;
            } else {
                $billing = $this->abacatePayService->getBilling($billingId);
                if ($billing) {
                    $statusValue = $billing->status ? $billing->status->value : 'pending';
                    $status = $this->mapStatus($statusValue);
                }
            }
        }

        return Inertia::render('donation/return', [
            'status' => $status,
            'donation' => $donation ? [
                'id' => $donation->id,
                'amount' => $donation->formatted_amount,
                'status' => $donation->status,
            ] : null,
        ]);
    }

    public function success(Request $request): Response
    {
        $billingId = $request->query('billing_id');
        $thankYouMessage = null;

        if ($billingId) {
            $donation = Donation::with('creator')->where('billing_id', $billingId)->first();
            if ($donation && $donation->creator) {
                $thankYouMessage = $donation->creator->thank_you_message;
            }
        }

        return Inertia::render('donation/success', [
            'thank_you_message' => $thankYouMessage,
        ]);
    }

    private function formatPhone(string $phone): string
    {
        $phone = preg_replace('/[^0-9]/', '', $phone);
        return $phone;
    }

    private function mapStatus(string $status): string
    {
        $status = strtolower($status);
        
        $map = [
            'pending' => 'pending',
            'paid' => 'paid',
            'cancelled' => 'cancelled',
            'canceled' => 'cancelled',
            'expired' => 'expired',
            'refunded' => 'refunded',
        ];

        return $map[$status] ?? 'pending';
    }
}
