<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class UserProfileController extends Controller
{
    public function update(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
            'address' => ['sometimes', 'nullable', 'string', 'max:500'],
            'avatar' => ['sometimes', 'nullable', 'string'],
            'password' => ['sometimes', 'nullable', 'confirmed', Password::defaults()],
        ]);

        if ($request->has('name')) {
            $user->name = $validated['name'];
        }
        if ($request->has('phone')) {
            $user->phone = $validated['phone'];
        }
        if ($request->has('address')) {
            $user->address = $validated['address'];
        }
        if ($request->has('avatar')) {
            $user->avatar = $validated['avatar'];
        }
        if ($request->has('password') && !empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        return response()->json([
            'message' => 'Profile updated successfully',
            'user' => $user
        ]);
    }
}
