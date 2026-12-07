<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['sometimes', 'required', 'integer', 'min:500'],
            'daily_capacity' => ['sometimes', 'required', 'integer', 'min:1'],
            'is_active' => ['sometimes', 'boolean'],
            'image' => ['nullable', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'price.required' => 'Harga satuan produk wajib diisi.',
            'price.integer' => 'Harga satuan harus berupa angka.',
            'price.min' => 'Harga satuan minimal Rp500.',
            'daily_capacity.min' => 'Kapasitas produksi harian minimal 1 pcs.',
        ];
    }
}
