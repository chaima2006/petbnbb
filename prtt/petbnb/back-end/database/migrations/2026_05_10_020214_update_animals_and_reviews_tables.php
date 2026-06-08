<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('animals', function (Blueprint $table) {
            $table->json('photos')->nullable()->after('photo');
            $table->text('description')->nullable()->after('type');
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->foreignId('animal_id')->nullable()->constrained()->onDelete('cascade')->after('listing_id');
        });
    }

    public function down(): void
    {
        Schema::table('animals', function (Blueprint $table) {
            $table->dropColumn(['photos', 'description']);
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->dropForeign(['animal_id']);
            $table->dropColumn('animal_id');
        });
    }
};
