<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
$user = App\Models\User::where('email', 'admin@example.com')->first();
if (!$user) {
    echo "admin not found\n";
    exit(1);
}
$test = Illuminate\Support\Facades\Hash::check('Password123!', $user->password);
echo 'admin Password123! => ' . ($test ? 'true' : 'false') . PHP_EOL;
$user2 = App\Models\User::where('email', 'user@example.com')->first();
if ($user2) {
    $test2 = Illuminate\Support\Facades\Hash::check('Password123!', $user2->password);
    echo 'user Password123! => ' . ($test2 ? 'true' : 'false') . PHP_EOL;
}
