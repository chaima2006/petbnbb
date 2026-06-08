<?php

namespace App\Http\Controllers;

use App\Models\Listing;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    // GET /api/search
    public function index(Request $request)
    {
        $query = Listing::query()->with('user');

        // LOCATION
        if ($request->filled('location')) {

            $query->where(
                'localisation',
                'like',
                '%' . $request->location . '%'
            );
        }

        // PET TYPE
        if ($request->filled('pet_type')) {

            $query->whereJsonContains(
                'pet_type',
                strtolower($request->pet_type)
            );
        }

        // MIN PRICE
        if ($request->filled('min_price')) {

            $query->where(
                'price',
                '>=',
                $request->min_price
            );
        }

        // MAX PRICE
        if ($request->filled('max_price')) {

            $query->where(
                'price',
                '<=',
                $request->max_price
            );
        }

        // SPACE TYPE
        if ($request->filled('space_type')) {

            $query->where(
                'space_type',
                $request->space_type
            );
        }

        // DATE FILTER
        if (
            $request->filled('date_start') &&
            $request->filled('date_end')
        ) {

            $query->whereDoesntHave(
                'reservations',
                function ($q) use ($request) {

                    $q->where(
                        'status',
                        '!=',
                        'cancelled'
                    )

                    ->where(function ($q2) use ($request) {

                        $q2->whereBetween(
                            'date_start',
                            [
                                $request->date_start,
                                $request->date_end
                            ]
                        )

                        ->orWhereBetween(
                            'date_end',
                            [
                                $request->date_start,
                                $request->date_end
                            ]
                        )

                        ->orWhere(function ($q3) use ($request) {

                            $q3->where(
                                'date_start',
                                '<',
                                $request->date_start
                            )

                            ->where(
                                'date_end',
                                '>',
                                $request->date_end
                            );
                        });
                    });
                }
            );
        }

        $listings = $query->latest()->get();

        return response()->json($listings);
    }
}