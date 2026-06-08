<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'message' => 'L\'API PetBnB fonctionne !',
        'frontend_url' => 'http://localhost:3000',
        'note' => 'Veuillez utiliser l\'adresse http://localhost:3000 pour accéder au site.'
    ]);
});

