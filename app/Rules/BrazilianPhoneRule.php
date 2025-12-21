<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class BrazilianPhoneRule implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $phone = preg_replace('/[^0-9]/', '', $value);

        if (strlen($phone) < 10 || strlen($phone) > 11) {
            $fail('O campo :attribute deve ter um formato válido de telefone brasileiro.');
            return;
        }

        if (strlen($phone) == 11 && substr($phone, 2, 1) != '9') {
            $fail('O campo :attribute deve ter um formato válido de telefone brasileiro.');
        }
    }
}
