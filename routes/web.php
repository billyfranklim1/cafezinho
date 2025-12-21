<?php

use App\Http\Controllers\CreatorController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DonationController;
use App\Http\Controllers\WebhookController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::get('coffee/{slug}', [CreatorController::class, 'show'])->name('coffee.show');

Route::post('donations', [DonationController::class, 'store'])->name('donations.store');
Route::get('donation/{donation}/payment', [DonationController::class, 'payment'])->name('donation.payment');
Route::post('donation/{donation}/simulate', [DonationController::class, 'simulatePayment'])->name('donation.simulate')->middleware('throttle:60,1');
Route::get('donation/return', [DonationController::class, 'return'])->name('donation.return');
Route::get('donation/success', [DonationController::class, 'success'])->name('donation.success');

Route::post('webhook/abacatepay', [WebhookController::class, 'handle'])
    ->name('webhook.abacatepay');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::post('dashboard/sync', [DashboardController::class, 'sync'])->name('dashboard.sync');
});

require __DIR__.'/settings.php';
