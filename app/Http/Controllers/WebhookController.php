<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function handle(Request $request): JsonResponse
    {
        Log::info('Webhook recebido do AbacatePay', [
            'payload' => $request->all(),
        ]);

        try {
            $billingId = $request->input('billing_id') ?? $request->input('id');
            $status = $request->input('status');

            if (!$billingId || !$status) {
                Log::warning('Webhook com dados incompletos', [
                    'billing_id' => $billingId,
                    'status' => $status,
                ]);

                return response()->json(['message' => 'Dados incompletos'], 400);
            }

            $donation = Donation::where('billing_id', $billingId)->first();

            if (!$donation) {
                Log::warning('Doação não encontrada para billing_id', [
                    'billing_id' => $billingId,
                ]);

                return response()->json(['message' => 'Doação não encontrada'], 404);
            }

            $mappedStatus = $this->mapStatus($status);

            if ($donation->status !== $mappedStatus) {
                $donation->update(['status' => $mappedStatus]);

                Log::info('Status da doação atualizado', [
                    'donation_id' => $donation->id,
                    'billing_id' => $billingId,
                    'old_status' => $donation->getOriginal('status'),
                    'new_status' => $mappedStatus,
                ]);
            }

            return response()->json(['message' => 'Webhook processado com sucesso'], 200);
        } catch (\Exception $e) {
            Log::error('Erro ao processar webhook', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'payload' => $request->all(),
            ]);

            return response()->json(['message' => 'Erro ao processar webhook'], 500);
        }
    }

    private function mapStatus(string $status): string
    {
        $map = [
            'pending' => 'pending',
            'paid' => 'paid',
            'cancelled' => 'cancelled',
            'expired' => 'expired',
            'refunded' => 'refunded',
        ];

        return $map[strtolower($status)] ?? 'pending';
    }
}
