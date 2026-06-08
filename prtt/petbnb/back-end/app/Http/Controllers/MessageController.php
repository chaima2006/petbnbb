<?php
namespace App\Http\Controllers;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    // GET /api/messages — liste des conversations
    public function conversations(Request $request)
    {
        $userId = $request->user()->id;
        // Grouper par interlocuteur
        $messages = Message::where('sender_id', $userId)
            ->orWhere('receiver_id', $userId)
            ->with(['sender', 'receiver'])
            ->latest()
            ->get();

        // Extraire conversations uniques
        $conversations = [];
        foreach ($messages as $msg) {
            $otherId = $msg->sender_id === $userId ? $msg->receiver_id : $msg->sender_id;
            if (!isset($conversations[$otherId])) {
                $conversations[$otherId] = [
                    'user'        => $msg->sender_id === $userId ? $msg->receiver : $msg->sender,
                    'last_message'=> $msg->content,
                    'last_at'     => $msg->created_at,
                    'unread'      => 0,
                ];
            }
            if (!$msg->is_read && $msg->receiver_id === $userId) {
                $conversations[$otherId]['unread']++;
            }
        }

        return response()->json(array_values($conversations));
    }

    // GET /api/messages/{userId} — messages avec un user
    public function show(Request $request, $userId)
    {
        $myId = $request->user()->id;
        $messages = Message::where(function ($q) use ($myId, $userId) {
                $q->where('sender_id', $myId)->where('receiver_id', $userId);
            })->orWhere(function ($q) use ($myId, $userId) {
                $q->where('sender_id', $userId)->where('receiver_id', $myId);
            })
            ->with(['sender', 'receiver'])
            ->orderBy('created_at')
            ->get();

        // Marquer comme lus
        Message::where('sender_id', $userId)->where('receiver_id', $myId)
            ->where('is_read', false)->update(['is_read' => true]);

        return response()->json($messages);
    }

    // POST /api/messages
    public function store(Request $request)
    {
        $validated = $request->validate([
            'receiver_id'    => 'required|exists:users,id',
            'content'        => 'required|string|max:65000',
            'reservation_id' => 'nullable|exists:reservations,id',
        ]);

        $message = Message::create([
            'sender_id'      => $request->user()->id,
            'receiver_id'    => $validated['receiver_id'],
            'content'        => $validated['content'],
            'reservation_id' => $validated['reservation_id'] ?? null,
        ]);

        return response()->json($message->load(['sender', 'receiver']), 201);
    }
}
