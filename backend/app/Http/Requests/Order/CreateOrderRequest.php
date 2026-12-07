<?php

namespace App\Http\Requests\Order;

use Carbon\Carbon;
use Illuminate\Foundation\Http\FormRequest;

class CreateOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $minDate = Carbon::now('Asia/Jakarta')->addDay()->toDateString();

        $rules = [
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_phone' => ['required', 'string', 'max:25'],
            'customer_email' => ['required', 'string', 'email', 'max:255'],
            'delivery_method' => ['required', 'in:delivery,pickup'],
            'needed_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:' . $minDate],
            'payment_method' => ['required', 'in:cash,transfer'],
            'customer_notes' => ['nullable', 'string', 'max:1000'],
            'selected_cart_item_ids' => ['nullable', 'array'],
            'selected_cart_item_ids.*' => ['integer'],
            'direct_item' => ['nullable', 'array', 'min:1'],
            'direct_item.product_id' => ['required_with:direct_item', 'integer', 'exists:products,id'],
            'direct_item.quantity' => ['required_with:direct_item', 'integer', 'min:1'],
            'direct_item.topping_ids' => ['required_with:direct_item', 'array', 'min:1', 'max:3'],
            'direct_item.topping_ids.*' => ['required', 'integer', 'distinct', 'exists:toppings,id'],
        ];

        if ($this->input('delivery_method') === 'delivery') {
            $rules['province'] = ['required', 'string', 'max:100', 'regex:/(jawa\s*timur|jatim)/i'];
            $rules['city'] = ['required', 'string', 'max:100', 'regex:/malang/i'];
            $rules['district'] = ['required', 'string', 'max:100'];
            $rules['subdistrict'] = ['required', 'string', 'max:100'];
            $rules['street_name'] = ['required', 'string', 'max:255'];
            $rules['house_number'] = ['nullable', 'string', 'max:50'];
            $rules['rt'] = ['nullable', 'string', 'max:10'];
            $rules['rw'] = ['nullable', 'string', 'max:10'];
            $rules['postal_code'] = ['nullable', 'string', 'max:10'];
            $rules['landmark'] = ['nullable', 'string', 'max:255'];
            $rules['address_notes'] = ['nullable', 'string', 'max:500'];
            $rules['delivery_distance'] = ['nullable', 'numeric', 'min:0', 'max:50'];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'customer_name.required' => 'Nama lengkap wajib diisi.',
            'customer_phone.required' => 'Nomor WhatsApp wajib diisi.',
            'customer_email.required' => 'Alamat email wajib diisi.',
            'delivery_method.required' => 'Pilih metode penerimaan (Diantar ke Rumah / Ambil Sendiri).',
            'delivery_method.in' => 'Metode penerimaan tidak valid.',
            'needed_date.required' => 'Tanggal pesanan dibutuhkan wajib dipilih.',
            'needed_date.date_format' => 'Format tanggal harus YYYY-MM-DD.',
            'needed_date.after_or_equal' => 'Pemesanan wajib minimal H-1 (tidak dapat dipesan untuk hari ini atau tanggal lampau, zona waktu WIB).',
            'payment_method.required' => 'Pilih metode pembayaran (Tunai / Transfer BCA).',
            'province.required' => 'Provinsi wajib diisi untuk pengantaran ke rumah.',
            'province.regex' => 'Pengantaran kurir hanya melayani wilayah provinsi Jawa Timur.',
            'city.required' => 'Kota/Kabupaten wajib diisi untuk pengantaran ke rumah.',
            'city.regex' => 'Pengantaran kurir hanya melayani area Kota Malang dan Kabupaten Malang, Jawa Timur. Wilayah di luar Malang tidak dapat dilayani.',
            'district.required' => 'Kecamatan wajib diisi untuk pengantaran ke rumah.',
            'subdistrict.required' => 'Kelurahan wajib diisi untuk pengantaran ke rumah.',
            'street_name.required' => 'Nama jalan dan nomor rumah wajib diisi lengkap.',
        ];
    }
}
