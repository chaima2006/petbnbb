<?php
namespace App\Http\Controllers;
use App\Models\User;
use App\Models\Listing;
use App\Models\Reservation;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    // GET /api/admin/stats
    public function stats()
    {
        return response()->json([
            'total_users'        => User::count(),
            'total_admins'       => User::where('role', 'admin')->count(),
            'total_hosts'        => User::where('role', 'host')->count(),
            'total_listings'     => Listing::count(),
            'total_reservations' => Reservation::count(),
            'pending'            => Reservation::where('status', 'pending')->count(),
            'confirmed'          => Reservation::where('status', 'confirmed')->count(),
            'completed'          => Reservation::where('status', 'completed')->count(),
            'revenue'            => Reservation::where('status', 'completed')->sum('total_price'),
        ]);
    }

    // GET /api/admin/users
    public function users()
    {
        return response()->json(User::latest()->get());
    }

    // PUT /api/admin/users/{id}  ← used by route
    public function updateUser(Request $request, $id)
    {
        $request->validate(['role' => 'required|in:user,host,admin']);
        $user = User::findOrFail($id);
        $user->update(['role' => $request->role]);
        return response()->json($user);
    }

    // PATCH /api/admin/users/{id}/role  ← legacy alias
    public function updateRole(Request $request, $id)
    {
        return $this->updateUser($request, $id);
    }

    // DELETE /api/admin/users/{id}
    public function deleteUser($id)
    {
        $user = User::findOrFail($id);

        // Prevent deleting the last admin
        if ($user->role === 'admin' && User::where('role', 'admin')->count() <= 1) {
            return response()->json(['message' => 'Impossible de supprimer le dernier administrateur.'], 422);
        }

        $user->delete();
        return response()->json(['message' => 'Utilisateur supprimé.']);
    }

    // GET /api/admin/listings
    public function listings()
    {
        return response()->json(Listing::with('user')->latest()->get());
    }

    // DELETE /api/admin/listings/{id}
    public function deleteListing($id)
    {
        Listing::findOrFail($id)->delete();
        return response()->json(['message' => 'Annonce supprimée.']);
    }

    // GET /api/admin/reservations
    public function reservations()
    {
        return response()->json(
            Reservation::with(['user', 'listing'])->latest()->get()
        );
    }
}
