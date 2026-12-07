<?php

namespace App\Http\Requests\Cart;

use Illuminate\Foundation\Http\FormRequest;

class AddToCartRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
            'topping_ids' => ['required', 'array', 'min:1', 'max:3'],
            'topping_ids.*' => ['required', 'exists:toppings,id', 'distinct'],
        ];
    }

    public function messages(): array
    {
        return [
            'product_id.required' => 'Produk wajib dipilih.',
            'product_id.exists' => 'Produk tidak ditemukan.',
            'quantity.required' => 'Jumlah pesanan pie buah wajib diisi.',
            'quantity.min' => 'Jumlah pie buah minimal 1 pcs.',
            'topping_ids.required' => 'Pilihan topping wajib dipilih.',
            'topping_ids.min' => 'Minimal 1 pilihan topping buah wajib dipilih.',
            'topping_ids.max' => 'Maksimal 3 pilihan topping buah yang dapat dipilih.',
            'topping_ids.*.distinct' => 'Pilihan topping buah tidak boleh ada yang sama (duplikat).',
            'topping_ids.*.exists' => 'Topping yang dipilih tidak valid.',
        ];
    }
}
