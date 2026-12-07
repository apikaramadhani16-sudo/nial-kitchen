<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSettingRequest;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;

class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        $settings = Setting::all()->pluck('value', 'key');

        return response()->json([
            'success' => true,
            'data' => $settings,
        ]);
    }

    public function update(UpdateSettingRequest $request): JsonResponse
    {
        foreach ($request->settings as $key => $value) {
            Setting::set($key, (string)$value, 'store');
        }

        return response()->json([
            'success' => true,
            'message' => 'Pengaturan toko berhasil disimpan.',
            'data' => Setting::all()->pluck('value', 'key'),
        ]);
    }
}
