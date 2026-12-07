<?php

use App\Http\Controllers\Api\Admin\CustomerManagementController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\OrderManagementController;
use App\Http\Controllers\Api\Admin\PaymentVerificationController;
use App\Http\Controllers\Api\Admin\ProductManagementController;
use App\Http\Controllers\Api\Admin\ReportController;
use App\Http\Controllers\Api\Admin\SettingController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Middleware\EnsureUserIsAdmin;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public API Routes
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);
Route::get('/toppings', [ProductController::class, 'toppings']);
Route::get('/settings', [ProductController::class, 'settings']);
Route::get('/availability', [ProductController::class, 'checkAvailability']);

/*
|--------------------------------------------------------------------------
| Authenticated User Routes (Sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    // Auth & Profile
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);
    Route::put('/user/password', [AuthController::class, 'changePassword']);

    // Cart
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart/items', [CartController::class, 'addItem']);
    Route::put('/cart/items/{id}', [CartController::class, 'updateItem']);
    Route::delete('/cart/items/{id}', [CartController::class, 'removeItem']);
    Route::delete('/cart', [CartController::class, 'clear']);

    // Orders
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{identifier}', [OrderController::class, 'show']);
    Route::post('/orders/{identifier}/cancel', [OrderController::class, 'cancel']);

    // Payments
    Route::post('/orders/{identifier}/payment-proof', [PaymentController::class, 'uploadProof']);
    Route::get('/orders/{identifier}/payment', [PaymentController::class, 'show']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

    /*
    |--------------------------------------------------------------------------
    | Admin Only Routes
    |--------------------------------------------------------------------------
    */
    Route::middleware(EnsureUserIsAdmin::class)->prefix('admin')->group(function () {
        // Dashboard
        Route::get('/dashboard', [DashboardController::class, 'index']);

        // Orders Management
        Route::get('/orders', [OrderManagementController::class, 'index']);
        Route::get('/orders/{id}', [OrderManagementController::class, 'show']);
        Route::put('/orders/{id}/status', [OrderManagementController::class, 'updateStatus']);

        // Payments Verification
        Route::get('/payments', [PaymentVerificationController::class, 'index']);
        Route::get('/payments/{id}', [PaymentVerificationController::class, 'show']);
        Route::post('/payments/{id}/verify', [PaymentVerificationController::class, 'verify']);
        Route::post('/payments/{id}/reject', [PaymentVerificationController::class, 'reject']);

        // Product Management
        Route::get('/product', [ProductManagementController::class, 'show']);
        Route::put('/product/{id}', [ProductManagementController::class, 'update']);

        // Customer Management
        Route::get('/customers', [CustomerManagementController::class, 'index']);
        Route::get('/customers/{id}', [CustomerManagementController::class, 'show']);

        // Sales Reports
        Route::get('/reports', [ReportController::class, 'index']);
        Route::get('/reports/export-csv', [ReportController::class, 'exportCsv']);

        // Settings
        Route::get('/settings', [SettingController::class, 'index']);
        Route::put('/settings', [SettingController::class, 'update']);
    });
});
