<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;

use App\Http\Controllers\ListingController;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\HostController;
use App\Http\Controllers\AdminController;

// ─────────────────────────────────────────────
// AUTH PUBLIC
// ─────────────────────────────────────────────

Route::post(
    '/register',
    [RegisteredUserController::class, 'store']
);

Route::post(
    '/login',
    [AuthenticatedSessionController::class, 'store']
);

// ─────────────────────────────────────────────
// AUTH PROTECTED
// ─────────────────────────────────────────────

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', function (Request $request) {
        return response()->json($request->user());
    });

    Route::put(
        '/user/profile',
        [App\Http\Controllers\Api\UserProfileController::class, 'update']
    );

    Route::post(
        '/logout',
        [AuthenticatedSessionController::class, 'destroy']
    );

    // ==============================
    // Listings
    // ==============================

    Route::post(
        '/listing',
        [ListingController::class, 'store']
    );

    Route::put(
        '/listing/{id}',
        [ListingController::class, 'update']
    );

    Route::delete(
        '/listing/{id}',
        [ListingController::class, 'destroy']
    );

    // ==============================
    // Animals
    // ==============================

    Route::get(
        '/animals',
        [AnimalController::class, 'index']
    );

    Route::post(
        '/animals',
        [AnimalController::class, 'store']
    );

    Route::put(
        '/animals/{id}',
        [AnimalController::class, 'update']
    );

    Route::delete(
        '/animals/{id}',
        [AnimalController::class, 'destroy']
    );

    // ==============================
    // Reservations
    // ==============================

    Route::post(
        '/reservations',
        [ReservationController::class, 'store']
    );

    Route::get(
        '/reservations/user',
        [ReservationController::class, 'userReservations']
    );

    Route::get(
        '/reservations/host',
        [ReservationController::class, 'hostReservations']
    );

    Route::patch(
        '/reservations/{id}/status',
        [ReservationController::class, 'updateStatus']
    );

    Route::put(
        '/reservations/{id}/confirm',
        [ReservationController::class, 'confirmReservation']
    );

    // ==============================
    // Messages
    // ==============================

    Route::get(
        '/messages',
        [MessageController::class, 'conversations']
    );

    Route::get(
        '/messages/{userId}',
        [MessageController::class, 'show']
    );

    Route::post(
        '/messages',
        [MessageController::class, 'store']
    );

    // ==============================
    // Reviews
    // ==============================

    Route::post(
        '/reviews',
        [ReviewController::class, 'store']
    );

    // ==============================
    // Admin
    // ==============================

    Route::middleware('role:admin')
        ->prefix('admin')
        ->group(function () {

            Route::get(
                '/stats',
                [AdminController::class, 'stats']
            );

            Route::get(
                '/users',
                [AdminController::class, 'users']
            );

            Route::put(
                '/users/{id}',
                [AdminController::class, 'updateUser']
            );

            Route::patch(
                '/users/{id}/role',
                [AdminController::class, 'updateRole']
            );

            Route::delete(
                '/users/{id}',
                [AdminController::class, 'deleteUser']
            );

            Route::get(
                '/listings',
                [AdminController::class, 'listings']
            );

            Route::put(
                '/listings/{id}',
                [ListingController::class, 'update']
            );

            Route::delete(
                '/listings/{id}',
                [AdminController::class, 'deleteListing']
            );

            Route::get(
                '/reservations',
                [AdminController::class, 'reservations']
            );
        });
});

// ─────────────────────────────────────────────
// PUBLIC ROUTES
// ─────────────────────────────────────────────

Route::get(
    '/listing-index',
    [ListingController::class, 'index']
);

Route::get(
    '/listing/{id}',
    [ListingController::class, 'show']
);

Route::get(
    '/listings/{id}/reviews',
    [ReviewController::class, 'index']
);

Route::get(
    '/animals/{id}',
    [AnimalController::class, 'show']
);

Route::get(
    '/animals/{id}/reviews',
    [ReviewController::class, 'index']
);

Route::get(
    '/search',
    [SearchController::class, 'index']
);

Route::get(
    '/hosts/{id}',
    [HostController::class, 'show']
);

Route::get(
    '/hosts/{id}/listings',
    [HostController::class, 'listings']
);

Route::get(
    '/hosts/{id}/reviews',
    [HostController::class, 'reviews']
);

Route::get('/users/{id}', function ($id) {
    return response()->json(\App\Models\User::findOrFail($id)->makeHidden(['password', 'remember_token']));
});

Route::get('/test-availability', function (\Illuminate\Http\Request $request) {
    $reqStartStr = $request->query('req_start');
    $reqEndStr = $request->query('req_end');
    $availStartStr = $request->query('avail_start');
    $availEndStr = $request->query('avail_end');

    $reqStart = \Carbon\Carbon::parse($reqStartStr)->startOfDay();
    $reqEnd = \Carbon\Carbon::parse($reqEndStr)->startOfDay();
    $availStart = \Carbon\Carbon::parse($availStartStr)->startOfDay();
    $availEnd = \Carbon\Carbon::parse($availEndStr)->startOfDay();

    $reject = $reqStart->lt($availStart) || $reqEnd->gt($availEnd);

    return response()->json([
        'reqStart' => $reqStart->toDateTimeString(),
        'reqEnd' => $reqEnd->toDateTimeString(),
        'availStart' => $availStart->toDateTimeString(),
        'availEnd' => $availEnd->toDateTimeString(),
        'reject' => $reject,
    ]);
});