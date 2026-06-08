<?php
namespace App\Http\Controllers;
use App\Models\Animal;
use Illuminate\Http\Request;

class AnimalController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(Animal::where('user_id', $request->user()->id)->get());
    }

    public function show($id)
    {
        return response()->json(Animal::with('user')->findOrFail($id));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'type' => 'required|string',
            'description' => 'nullable|string',
            'age' => 'nullable|string',
            'sex' => 'nullable|string',
            'vaccination_status' => 'nullable|string',
            'medical_notes' => 'nullable|string',
            'food_type' => 'nullable|string',
            'meals_per_day' => 'nullable|integer',
            'night_habits' => 'nullable|string',
            'social' => 'nullable|string',
            'preferred_hours' => 'nullable|string',
            'behavior_notes' => 'nullable|string',
            'photo' => 'nullable|string',
            'photos' => 'nullable|array',
        ]);
        $animal = Animal::create([...$validated, 'user_id' => $request->user()->id]);
        return response()->json($animal, 201);
    }

    public function update(Request $request, $id)
    {
        $animal = Animal::where('id', $id)->where('user_id', $request->user()->id)->firstOrFail();
        $animal->update($request->all());
        return response()->json($animal);
    }

    public function destroy(Request $request, $id)
    {
        Animal::where('id', $id)->where('user_id', $request->user()->id)->firstOrFail()->delete();
        return response()->json(['message' => 'Animal deleted']);
    }
}
