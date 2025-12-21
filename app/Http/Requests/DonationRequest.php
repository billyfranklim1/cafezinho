<?php

namespace App\Http\Requests;

use App\Rules\BrazilianPhoneRule;
use App\Rules\CpfRule;
use Illuminate\Foundation\Http\FormRequest;

class DonationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'creator_id' => ['required', 'exists:users,id'],
            'donor_name' => ['required', 'string', 'min:3', 'max:255'],
            'donor_email' => ['required', 'string', 'email', 'max:255'],
            'donor_phone' => ['required', 'string', new BrazilianPhoneRule()],
            'donor_cpf' => ['required', 'string', new CpfRule()],
            'amount' => ['required', 'integer', 'min:100', 'max:1000000'],
            'message' => ['nullable', 'string', 'max:200'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('donor_cpf')) {
            $this->merge([
                'donor_cpf' => preg_replace('/[^0-9]/', '', $this->donor_cpf),
            ]);
        }

        if ($this->has('donor_phone')) {
            $this->merge([
                'donor_phone' => preg_replace('/[^0-9]/', '', $this->donor_phone),
            ]);
        }
    }
}
