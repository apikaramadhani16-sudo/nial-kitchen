<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Models\Product;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductManagementController extends Controller
{
    public function show(): JsonResponse
    {
        $product = Product::first();

        return response()->json([
            'success' => true,
            'data' => $product,
        ]);
    }

    public function update(UpdateProductRequest $request, $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $data = $request->validated();

        if ($request->hasFile('image_file')) {
            $file = $request->file('image_file');
            $fileName = 'product_' . Str::random(10) . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('products', $fileName, 'public');
            $data['image'] = '/storage/' . $path;
        }

        $product->update($data);

        // Also update setting daily capacity if provided
        if (isset($data['daily_capacity'])) {
            Setting::set('daily_production_capacity', (string)$data['daily_capacity'], 'store', 'Kapasitas produksi pie buah harian');
        }

        return response()->json([
            'success' => true,
            'message' => 'Pengaturan produk pie buah berhasil diperbarui.',
            'data' => $product,
        ]);
    }
}
