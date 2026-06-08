<?php

namespace App\Http\Controllers;

use App\Models\Listing;
use App\Models\Reservation;
use Carbon\Carbon;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    // =========================
    // CREATE RESERVATION
    // =========================
    public function store(Request $request)
    {
        $validated = $request->validate([
            'listing_id' => 'required|exists:listings,id',
            'animal_id'  => 'nullable|exists:animals,id',
            'date_start' => 'required|date|after_or_equal:today',
            'date_end'   => 'required|date|after:date_start',
            'num_pets'   => 'nullable|integer|min:1',
            'notes'      => 'nullable|string',
        ]);

        $listing = Listing::findOrFail($validated['listing_id']);

        $nights = Carbon::parse(
            $validated['date_start']
        )->diffInDays(
            Carbon::parse($validated['date_end'])
        );

        $numPets = $validated['num_pets'] ?? 1;
        $total = $nights * $listing->price * $numPets;

        if (!$listing->available_from || !$listing->available_until) {
            return response()->json([
                'message' => 'L\'hôte n\'a pas défini de période de disponibilité'
            ], 422);
        }

        $reqStart = Carbon::parse($validated['date_start'])->startOfDay();
        $reqEnd = Carbon::parse($validated['date_end'])->startOfDay();
        $availStart = Carbon::parse($listing->available_from)->startOfDay();
        $availEnd = Carbon::parse($listing->available_until)->startOfDay();

        if ($reqStart->lt($availStart) || $reqEnd->gt($availEnd)) {
            return response()->json([
                'message' => 'Les dates demandées sont en dehors de la période de disponibilité de l\'hôte'
            ], 422);
        }

        // CHECK DATES
        $conflict = Reservation::where('listing_id', $listing->id)
            ->where('status', '!=', 'cancelled')
            ->where(function ($query) use ($validated) {
                $query
                    ->whereBetween('date_start', [
                        $validated['date_start'],
                        $validated['date_end'],
                    ])
                    ->orWhereBetween('date_end', [
                        $validated['date_start'],
                        $validated['date_end'],
                    ]);
            })
            ->exists();

        if ($conflict) {
            return response()->json([
                'message' => 'Ces dates ne sont pas disponibles',
            ], 422);
        }

        $reservation = Reservation::create([
            'user_id'     => $request->user()->id,
            'host_id'     => $listing->user_id,
            'listing_id'  => $listing->id,
            'animal_id'   => $validated['animal_id'] ?? null,
            'date_start'  => $validated['date_start'],
            'date_end'    => $validated['date_end'],
            'nights'      => $nights,
            'total_price' => $total,
            'num_pets'    => $validated['num_pets'] ?? 1,
            'notes'       => $validated['notes'] ?? null,
            'status'      => 'pending',
        ]);

        return response()->json(
            $reservation->load([
                'listing',
                'animal',
                'user',
                'host',
            ]),
            201
        );
    }

    // =========================
    // USER RESERVATIONS
    // =========================
    public function userReservations(Request $request)
    {
        $reservations = Reservation::where(
                'user_id',
                $request->user()->id
            )
            ->with([
                'listing',
                'animal',
                'host',
            ])
            ->latest()
            ->get();

        return response()->json($reservations);
    }

    // =========================
    // HOST RESERVATIONS
    // =========================
    public function hostReservations(Request $request)
    {
        $reservations = Reservation::where(
                'host_id',
                $request->user()->id
            )
            ->with([
                'listing',
                'animal',
                'user',
            ])
            ->latest()
            ->get();

        return response()->json($reservations);
    }

    // =========================
    // UPDATE STATUS
    // =========================
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:confirmed,cancelled,completed',
        ]);

        $reservation = Reservation::findOrFail($id);

        $userId = $request->user()->id;

        $isHost = $userId === $reservation->host_id;
        $isUser = $userId === $reservation->user_id;

        $allowed = false;

        // HOST
        if ($isHost) {

            $allowedStatuses = [
                'confirmed',
                'cancelled',
                'completed',
            ];

            $allowed = in_array(
                $request->status,
                $allowedStatuses
            );
        }

        // USER
        if ($isUser) {

            $allowed = $request->status === 'cancelled';
        }

        if (!$allowed) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $reservation->status = $request->status;
        $reservation->save();

        return response()->json([
            'message' => 'Reservation updated successfully',
            'reservation' => $reservation,
        ]);
    }

    public function confirmReservation($id)
    {
        $reservation = Reservation::findOrFail($id);

        $reservation->status = 'confirmed';

        $reservation->save();

        return response()->json([
            'message' => 'Réservation confirmée',
            'reservation' => $reservation,
        ]);
    }
}