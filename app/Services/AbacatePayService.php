<?php

namespace App\Services;

use Billyfranklim\AbacatePay\AbacatePay;
use Billyfranklim\AbacatePay\Exceptions\ApiException;
use Billyfranklim\AbacatePay\Exceptions\ConfigurationException;
use Billyfranklim\AbacatePay\Resources\Billing;
use Billyfranklim\AbacatePay\Resources\Billing\Product;
use Billyfranklim\AbacatePay\Resources\Billing\Metadata as BillingMetadata;
use Billyfranklim\AbacatePay\Enums\Billing\Frequencies;
use Billyfranklim\AbacatePay\Enums\Billing\Methods;
use Billyfranklim\AbacatePay\Resources\Customer;
use Billyfranklim\AbacatePay\Resources\Customer\Metadata as CustomerMetadata;
use Billyfranklim\AbacatePay\Resources\PixQrCode;
use Illuminate\Support\Facades\Log;

class AbacatePayService
{
    protected AbacatePay $client;

    public function __construct()
    {
        $token = config('abacatepay.token', env('ABACATEPAY_TOKEN'));

        if (empty($token)) {
            throw new ConfigurationException('ABACATEPAY_TOKEN não configurado. Verifique o arquivo .env ou config/abacatepay.php');
        }

        $this->client = new AbacatePay($token);
    }

    public function findOrCreateCustomer(array $data): string
    {
        try {
            if (!empty($data['tax_id'])) {
                $customers = $this->client->customer()->list(['tax_id' => $data['tax_id']]);
                
                if (!empty($customers) && isset($customers[0]) && $customers[0]->id) {
                    return $customers[0]->id;
                }
            }

            $customer = $this->client->customer()->create(new Customer([
                'metadata' => new CustomerMetadata([
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'cellphone' => $data['cellphone'],
                    'tax_id' => $data['tax_id'],
                ])
            ]));

            return $customer->id;
        } catch (ApiException $e) {
            Log::error('AbacatePay API Error ao criar/buscar cliente', [
                'error' => $e->getMessage(),
                'data' => $data,
            ]);
            throw $e;
        } catch (ConfigurationException $e) {
            Log::error('AbacatePay Configuration Error', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    public function createBilling(array $data): Billing
    {
        try {
            // Gera um external_id único para rastreabilidade
            $externalId = 'donation_' . time() . '_' . uniqid();
            
            $billing = $this->client->billing()->create(new Billing([
                'frequency' => Frequencies::ONE_TIME,
                'methods' => [Methods::PIX],
                'customer' => new Customer([
                    'id' => $data['customer_id'],
                ]),
                'products' => [
                    new Product([
                        'external_id' => $externalId,
                        'name' => $data['product_name'],
                        'description' => $data['product_description'] ?? 'Doação sem mensagem',
                        'quantity' => 1,
                        'price' => $data['price'],
                    ])
                ],
                'metadata' => new BillingMetadata([
                    'return_url' => $data['return_url'],
                    'completion_url' => $data['completion_url'],
                ]),
            ]));

            Log::info('Billing criado com sucesso', [
                'billing_id' => $billing->id,
                'url' => $billing->url,
                'methods' => $billing->methods,
                'status' => $billing->status?->value,
            ]);

            return $billing;
        } catch (ApiException $e) {
            Log::error('AbacatePay API Error ao criar cobrança', [
                'error' => $e->getMessage(),
                'data' => $data,
            ]);
            throw $e;
        } catch (ConfigurationException $e) {
            Log::error('AbacatePay Configuration Error ao criar cobrança', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    public function listBillings(array $filters = []): array
    {
        try {
            return $this->client->billing()->list($filters);
        } catch (ApiException $e) {
            Log::error('AbacatePay API Error ao listar cobranças', [
                'error' => $e->getMessage(),
                'filters' => $filters,
            ]);
            throw $e;
        } catch (ConfigurationException $e) {
            Log::error('AbacatePay Configuration Error ao listar cobranças', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    public function createPixQrCode(array $data): PixQrCode
    {
        try {
            $requestData = [
                'amount' => $data['amount'],
            ];

            if (isset($data['expires_in'])) {
                $requestData['expires_in'] = $data['expires_in'];
            }

            if (isset($data['description'])) {
                $requestData['description'] = $data['description'];
            }

            if (isset($data['customer'])) {
                $requestData['customer'] = $data['customer'];
            }

            // Adiciona devMode se estiver em ambiente de desenvolvimento
            if (app()->environment('local', 'testing')) {
                $requestData['devMode'] = true;
            }

            $pixQrCode = $this->client->pixQrCode()->create($requestData);

            Log::info('PIX QR Code criado com sucesso', [
                'pix_qr_code_id' => $pixQrCode->id,
                'br_code' => $pixQrCode->br_code,
                'has_br_code_base64' => !empty($pixQrCode->br_code_base64),
            ]);

            return $pixQrCode;
        } catch (ApiException $e) {
            Log::error('AbacatePay API Error ao criar QR Code PIX', [
                'error' => $e->getMessage(),
                'data' => $data,
            ]);
            throw $e;
        } catch (ConfigurationException $e) {
            Log::error('AbacatePay Configuration Error ao criar QR Code PIX', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    public function checkPixQrCode(string $pixQrCodeId): ?array
    {
        try {
            $result = $this->client->pixQrCode()->check($pixQrCodeId);
            
            if ($result === null) {
                return null;
            }
            
            if (!is_array($result)) {
                if (is_object($result)) {
                    $result = json_decode(json_encode($result), true);
                    if (!is_array($result)) {
                        $result = [];
                    }
                } else {
                    $result = [];
                }
            }
            
            return $result;
        } catch (ApiException $e) {
            Log::error('AbacatePay API Error ao verificar QR Code PIX', [
                'error' => $e->getMessage(),
                'pix_qr_code_id' => $pixQrCodeId,
            ]);
            return null;
        } catch (ConfigurationException $e) {
            Log::error('AbacatePay Configuration Error ao verificar QR Code PIX', [
                'error' => $e->getMessage(),
            ]);
            return null;
        } catch (\Exception $e) {
            Log::error('AbacatePay Unexpected Error ao verificar QR Code PIX', [
                'error' => $e->getMessage(),
                'pix_qr_code_id' => $pixQrCodeId,
            ]);
            return null;
        }
    }

    public function getBilling(string $billingId): ?Billing
    {
        try {
            $billing = $this->client->billing()->get($billingId);
            return $billing;
        } catch (ApiException $e) {
            Log::error('AbacatePay API Error ao buscar cobrança', [
                'error' => $e->getMessage(),
                'billing_id' => $billingId,
            ]);
            return null;
        } catch (ConfigurationException $e) {
            Log::error('AbacatePay Configuration Error ao buscar cobrança', [
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    public function simulatePixPayment(string $pixQrCodeId, ?array $metadata = null): PixQrCode
    {
        try {
            $pixQrCode = $this->client->pixQrCode()->simulatePayment($pixQrCodeId, $metadata);

            Log::info('Pagamento PIX simulado com sucesso', [
                'pix_qr_code_id' => $pixQrCodeId,
                'status' => $pixQrCode->status?->value,
            ]);

            return $pixQrCode;
        } catch (ApiException $e) {
            Log::error('AbacatePay API Error ao simular pagamento PIX', [
                'error' => $e->getMessage(),
                'pix_qr_code_id' => $pixQrCodeId,
            ]);
            throw $e;
        } catch (ConfigurationException $e) {
            Log::error('AbacatePay Configuration Error ao simular pagamento PIX', [
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }
}
