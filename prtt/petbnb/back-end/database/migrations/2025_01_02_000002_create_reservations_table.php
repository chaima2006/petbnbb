<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');   // pet owner
            $table->foreignId('listing_id')->constrained()->onDelete('cascade');
            $table->foreignId('host_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('animal_id')->nullable()->constrained()->onDelete('set null');
            $table->date('date_start');
            $table->date('date_end');
            $table->integer('nights');
            $table->decimal('total_price', 10, 2);
            $table->integer('num_pets')->default(1);
            // pending, confirmed, cancelled, completed
            $table->string('status')->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};
