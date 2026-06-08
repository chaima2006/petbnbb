<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('animals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('type'); // chien, chat, oiseau...
            $table->string('age')->nullable();
            $table->string('sex')->nullable(); // male, femelle
            $table->string('vaccination_status')->nullable(); // total, partial, none
            $table->text('medical_notes')->nullable();
            $table->string('food_type')->nullable();
            $table->integer('meals_per_day')->default(2);
            $table->string('night_habits')->nullable();
            $table->string('social')->nullable();
            $table->string('preferred_hours')->nullable();
            $table->text('behavior_notes')->nullable();
            $table->string('photo')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('animals');
    }
};
