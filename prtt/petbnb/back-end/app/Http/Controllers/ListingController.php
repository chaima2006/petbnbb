<?php

namespace App\Http\Controllers;

use App\Models\Listing;
use Illuminate\Http\Request;

class ListingController extends Controller
{
    // GET /api/listing-index
    public function index()
    {
        try {
            $listings = Listing::with('user')->latest()->get();
            // #region agent log
            @file_put_contents(base_path('debug-ac05a9.log'), json_encode([
                'sessionId' => 'ac05a9',
                'runId' => 'initial',
                'hypothesisId' => 'H2',
                'location' => 'back-end/app/Http/Controllers/ListingController.php:index',
                'message' => 'listing-index query success',
                'data' => ['count' => $listings->count()],
                'timestamp' => round(microtime(true) * 1000),
            ]) . PHP_EOL, FILE_APPEND);
            // #endregion
            return response()->json($listings);
        } catch (\Throwable $e) {
            // #region agent log
            @file_put_contents(base_path('debug-ac05a9.log'), json_encode([
                'sessionId' => 'ac05a9',
                'runId' => 'initial',
                'hypothesisId' => 'H2',
                'location' => 'back-end/app/Http/Controllers/ListingController.php:index',
                'message' => 'listing-index query failed',
                'data' => ['error' => $e->getMessage()],
                'timestamp' => round(microtime(true) * 1000),
            ]) . PHP_EOL, FILE_APPEND);
            // #endregion
            throw $e;
        }
    }

    // GET /api/listing/{id}
    public function show($id)
    {
        $listing = Listing::with('user')->find($id);
        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }
        return response()->json(['data' => $listing]);
    }

    // POST /api/listing
    public function store(Request $request)
    {
        $debugPath = dirname(base_path()) . DIRECTORY_SEPARATOR . 'debug-ac05a9.log';
        try {
            $messages = [
                'pet_type.array' => "Le champ type d'animal doit être un tableau.",
                'services.array' => "Le champ services doit être un tableau.",
                'photos.array'   => "Le champ photos doit être un tableau.",
            ];
            $validated = $request->validate([
                'listing_title'    => 'required|string|max:255',
                'description'      => 'nullable|string',
                'pet_type'         => 'nullable|array',
                'localisation'     => 'nullable|string',
                'lat'              => 'nullable|numeric',
                'lng'              => 'nullable|numeric',
                'space_type'       => 'nullable|string',
                'services'         => 'nullable|array',
                'photos'           => 'nullable|array',
                'price'            => 'required|numeric|min:0',
                'available_from'   => 'required|date',
                'available_until'  => 'required|date|after_or_equal:available_from',
            ], $messages);

            if ((!isset($validated['lat']) || !isset($validated['lng']) || $validated['lat'] === null || $validated['lng'] === null) && !empty($validated['localisation'])) {
                $city = strtolower($validated['localisation']);
                $geoMap = [
                    'casablanca' => ['lat' => 33.5731, 'lng' => -7.5898],
                    'rabat' => ['lat' => 34.0209, 'lng' => -6.8417],
                    'fès' => ['lat' => 34.0181, 'lng' => -5.0078],
                    'fes' => ['lat' => 34.0181, 'lng' => -5.0078],
                    'agadir' => ['lat' => 30.4278, 'lng' => -9.5981],
                    'tangier' => ['lat' => 35.7595, 'lng' => -5.8339],
                    'tanger' => ['lat' => 35.7595, 'lng' => -5.8339],
                    'ouarzazate' => ['lat' => 30.9070, 'lng' => -6.8930],
                    'marrakech' => ['lat' => 31.6295, 'lng' => -7.9811],
                ];
                foreach ($geoMap as $key => $coords) {
                    if (strpos($city, $key) !== false) {
                        $validated['lat'] = $coords['lat'];
                        $validated['lng'] = $coords['lng'];
                        break;
                    }
                }
            }

            // #region agent log
            @file_put_contents($debugPath, json_encode([
                'sessionId' => 'ac05a9',
                'runId' => 'listing-publish-debug',
                'hypothesisId' => 'H8',
                'location' => 'back-end/app/Http/Controllers/ListingController.php:store:validated',
                'message' => 'listing create payload validated',
                'data' => [
                    'userId' => $request->user()?->id,
                    'keys' => array_keys($validated),
                ],
                'timestamp' => round(microtime(true) * 1000),
            ]) . PHP_EOL, FILE_APPEND);
            // #endregion

            $listing = Listing::create([
                ...$validated,
                'user_id' => $request->user()->id,
            ]);

            // #region agent log
            @file_put_contents($debugPath, json_encode([
                'sessionId' => 'ac05a9',
                'runId' => 'listing-publish-debug',
                'hypothesisId' => 'H8',
                'location' => 'back-end/app/Http/Controllers/ListingController.php:store:created',
                'message' => 'listing created successfully',
                'data' => ['listingId' => $listing->id],
                'timestamp' => round(microtime(true) * 1000),
            ]) . PHP_EOL, FILE_APPEND);
            // #endregion

            return response()->json(['data' => $listing], 201);
        } catch (\Throwable $e) {
            // #region agent log
            @file_put_contents($debugPath, json_encode([
                'sessionId' => 'ac05a9',
                'runId' => 'listing-publish-debug',
                'hypothesisId' => 'H8',
                'location' => 'back-end/app/Http/Controllers/ListingController.php:store:error',
                'message' => 'listing create failed',
                'data' => ['error' => $e->getMessage()],
                'timestamp' => round(microtime(true) * 1000),
            ]) . PHP_EOL, FILE_APPEND);
            // #endregion
            throw $e;
        }
    }

    // PUT /api/listing/{id}
    public function update(Request $request, $id)
    {
        $listing = Listing::findOrFail($id);

        // Ensure user is authorised (admin or the listing owner)
        if ($request->user()->role !== 'admin' && $request->user()->id !== $listing->user_id) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $messages = [
            'pet_type.array' => "Le champ type d'animal doit être un tableau.",
            'services.array' => "Le champ services doit être un tableau.",
            'photos.array'   => "Le champ photos doit être un tableau.",
        ];

        $validated = $request->validate([
            'listing_title'    => 'sometimes|required|string|max:255',
            'description'      => 'nullable|string',
            'pet_type'         => 'nullable|array',
            'localisation'     => 'nullable|string',
            'lat'              => 'nullable|numeric',
            'lng'              => 'nullable|numeric',
            'space_type'       => 'nullable|string',
            'services'         => 'nullable|array',
            'photos'           => 'nullable|array',
            'price'            => 'sometimes|required|numeric|min:0',
            'available_from'   => 'sometimes|required|date',
            'available_until'  => 'sometimes|required|date|after_or_equal:available_from',
        ], $messages);

        if ((!isset($validated['lat']) || !isset($validated['lng']) || $validated['lat'] === null || $validated['lng'] === null) && !empty($validated['localisation'])) {
            $city = strtolower($validated['localisation']);
            $geoMap = [
                'casablanca' => ['lat' => 33.5731, 'lng' => -7.5898],
                'rabat' => ['lat' => 34.0209, 'lng' => -6.8417],
                'fès' => ['lat' => 34.0181, 'lng' => -5.0078],
                'fes' => ['lat' => 34.0181, 'lng' => -5.0078],
                'agadir' => ['lat' => 30.4278, 'lng' => -9.5981],
                'tangier' => ['lat' => 35.7595, 'lng' => -5.8339],
                'tanger' => ['lat' => 35.7595, 'lng' => -5.8339],
                'ouarzazate' => ['lat' => 30.9070, 'lng' => -6.8930],
                'marrakech' => ['lat' => 31.6295, 'lng' => -7.9811],
            ];
            foreach ($geoMap as $key => $coords) {
                if (strpos($city, $key) !== false) {
                    $validated['lat'] = $coords['lat'];
                    $validated['lng'] = $coords['lng'];
                    break;
                }
            }
        }

        $listing->update($validated);

        return response()->json(['data' => $listing]);
    }

    // DELETE /api/listing/{id}
    public function destroy(Request $request, $id)
    {
        $listing = Listing::findOrFail($id);

        // Ensure user is authorised (admin or the listing owner)
        if ($request->user()->role !== 'admin' && $request->user()->id !== $listing->user_id) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $listing->delete();

        return response()->json(['message' => 'Annonce annulée avec succès.']);
    }
}
