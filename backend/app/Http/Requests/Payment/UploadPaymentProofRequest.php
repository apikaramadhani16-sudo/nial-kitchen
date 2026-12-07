<?php

namespace App\Http\Requests\Payment;

use Illuminate\Foundation\Http\FormRequest;

class UploadPaymentProofRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'proof_image' => ['required', 'file', 'mimes:jpeg,png,jpg,pdf', 'max:5120'],
            'account_holder' => ['nullable', 'string', 'max:100'],
            'bank_name' => ['nullable', 'string', 'max:50'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'proof_image.required' => 'File bukti transfer wajib diunggah.',
            'proof_image.file' => 'Bukti transfer harus berupa berkas file yang valid.',
            'proof_image.mimes' => 'Format file yang diperbolehkan hanya JPG, JPEG, PNG, atau PDF.',
            'proof_image.max' => 'Ukuran file bukti transfer maksimal adalah 5 MB.',
        ];
    }
}
