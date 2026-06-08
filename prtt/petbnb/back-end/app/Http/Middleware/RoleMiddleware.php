<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class RoleMiddleware
{
    /**
     * Vérifie que l'utilisateur a le rôle requis.
     * Usage dans routes: ->middleware('role:admin') ou ->middleware('role:host,admin')
     */
    public function handle(Request $request, Closure $next, string ...$roles): mixed
    {
        if (!$request->user()) {
            return response()->json(['message' => 'Non authentifié'], 401);
        }

        if (!in_array($request->user()->role, $roles)) {
            return response()->json([
                'message' => 'Accès interdit — rôle insuffisant',
                'required' => $roles,
                'current'  => $request->user()->role,
            ], 403);
        }

        return $next($request);
    }
}
