<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerManagementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::where('role', 'customer')
            ->withCount('orders')
            ->withSum(['orders as total_spent' => function ($q) {
                $q->where('payment_status', 'paid');
            }], 'total_amount')
            ->orderBy('created_at', 'desc');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $customers = $query->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $customers,
        ]);
    }

    public function show($id): JsonResponse
    {
        $customer = User::where('role', 'customer')
            ->with(['orders' => function ($q) {
                $q->with('payment')->orderBy('created_at', 'desc');
            }])
            ->findOrFail($id);

        $totalSpent = $customer->orders->where('payment_status', 'paid')->sum('total_amount');

        return response()->json([
            'success' => true,
            'data' => [
                'customer' => $customer,
                'total_spent' => $totalSpent,
                'orders_count' => $customer->orders->count(),
            ],
        ]);
    }
}
