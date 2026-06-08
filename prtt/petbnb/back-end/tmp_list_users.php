<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
foreach (App\Models\User::all() as $user) {
    echo $user->email . ' | ' . $user->role . ' | ' . $user->password . PHP_EOL;
}
