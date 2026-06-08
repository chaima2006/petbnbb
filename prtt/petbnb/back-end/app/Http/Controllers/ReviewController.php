<?php
namespace App\Http\Controllers;
use App\Models\Review;
use App\Models\Reservation;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    // GET /api/listings/{id}/reviews OR /api/animals/{id}/reviews
    public function index(Request $request, $id)
    {
        $type = $request->query('type', 'listing'); // 'listing' or 'animal'
        $column = $type === 'animal' ? 'animal_id' : 'listing_id';

        $reviews = Review::where($column, $id)
            ->with('user')
            ->latest()
            ->get();
        return response()->json($reviews);
    }

    // POST /api/reviews
    public function store(Request $request)
    {
        $validated = $request->validate([
            'listing_id'     => 'nullable|exists:listings,id',
            'animal_id'      => 'nullable|exists:animals,id',
            'reservation_id' => 'nullable|exists:reservations,id',
            'rating'         => 'required|numeric|min:1|max:5',
            'comment'        => 'nullable|string|max:1000',
        ]);

        if (!$request->has('listing_id') && !$request->has('animal_id')) {
            return response()->json(['message' => 'listing_id or animal_id is required'], 422);
        }

        // 1 review par réservation
        if (isset($validated['reservation_id'])) {
            $exists = Review::where('reservation_id', $validated['reservation_id'])
                ->where('user_id', $request->user()->id)->exists();
            if ($exists) {
                return response()->json(['message' => 'Vous avez déjà laissé un avis'], 422);
            }
        }

        $review = Review::create([...$validated, 'user_id' => $request->user()->id]);
        return response()->json($review->load('user'), 201);
    }
}
