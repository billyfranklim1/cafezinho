<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use App\Services\AbacatePayService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    protected AbacatePayService $abacatePayService;

    public function __construct(AbacatePayService $abacatePayService)
    {
        $this->abacatePayService = $abacatePayService;
    }

    public function index(Request $request): Response
    {
        $user = $request->user();

        $donations = $user->donations()
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('dashboard', [
            'stats' => [
                'total_received' => ($user->total_received ?? 0) / 100,
                'monthly_total' => ($user->monthly_total ?? 0) / 100,
                'donations_count' => $user->donations_count ?? 0,
            ],
            'public_page_url' => route('coffee.show', $user->slug),
            'slug' => $user->slug,
            'donations' => $donations->through(function ($donation) {
                return [
                    'id' => $donation->id,
                    'donor_name' => $donation->donor_name,
                    'amount' => $donation->amount / 100,
                    'formatted_amount' => $donation->formatted_amount,
                    'status' => $donation->status,
                    'message' => $donation->message,
                    'created_at' => $donation->created_at->format('d/m/Y H:i'),
                ];
            }),
        ]);
    }

    public function sync(Request $request): RedirectResponse
    {
        try {
            $user = $request->user();
            
            // Buscar apenas as billing IDs que já pertencem a este usuário
            $existingBillingIds = Donation::where('creator_id', $user->id)
                ->whereNotNull('billing_id')
                ->pluck('billing_id')
                ->filter()
                ->toArray();

            if (empty($existingBillingIds)) {
                return redirect()->route('dashboard')->with('success', 'Nenhuma doação para sincronizar.');
            }

            // Buscar apenas as billings que pertencem ao usuário
            $billings = $this->abacatePayService->listBillings();
            $updated = 0;

            foreach ($billings as $billing) {
                if (!$billing->id || !in_array($billing->id, $existingBillingIds)) {
                    continue;
                }

                $donation = Donation::where('billing_id', $billing->id)
                    ->where('creator_id', $user->id)
                    ->first();

                if (!$donation) {
                    continue;
                }

                $statusValue = $billing->status ? $billing->status->value : 'pending';
                $mappedStatus = $this->mapStatus($statusValue);
                
                if ($donation->status !== $mappedStatus) {
                    $donation->update(['status' => $mappedStatus]);
                    $updated++;
                }
            }

            return redirect()->route('dashboard')->with('success', "Sincronização concluída. {$updated} doações atualizadas.");
        } catch (\Exception $e) {
            Log::error('Erro ao sincronizar doações', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'user_id' => $request->user()->id,
            ]);

            return redirect()->route('dashboard')->withErrors([
                'sync' => 'Erro ao sincronizar doações. Tente novamente.',
            ]);
        }
    }

    private function mapStatus(string $status): string
    {
        $status = strtoupper($status);
        
        return match ($status) {
            'PAID' => 'paid',
            'PENDING' => 'pending',
            'CANCELLED' => 'cancelled',
            'EXPIRED' => 'expired',
            'REFUNDED' => 'refunded',
            default => 'pending',
        };
    }
}
