<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Listing;
use App\Models\Review;

class HostController extends Controller
{
    // GET /api/hosts/{id}
    public function show($id)
    {
        $host = User::where('id', $id)->where('role', 'host')->firstOrFail();
        return response()->json($host->makeHidden(['password', 'remember_token']));
    }

    // GET /api/hosts/{id}/listings
    public function listings($id)
    {
        $listings = Listing::where('user_id', $id)->latest()->get();
        return response()->json($listings);
    }

    // GET /api/hosts/{id}/reviews
    public function reviews($id)
    {
        $reviews = Review::whereHas('listing', fn($q) => $q->where('user_id', $id))
            ->with('user')
            ->latest()
            ->get();
        return response()->json($reviews);
    }
}
