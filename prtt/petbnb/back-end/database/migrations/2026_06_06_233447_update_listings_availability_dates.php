<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('listings', function (Blueprint $table) {
            $table->date('available_from')->nullable();
            $table->date('available_until')->nullable();
        });

        // Copy existing availability dates
        DB::table('listings')->whereNotNull('availibility_date')->update([
            'available_from' => DB::raw('availibility_date'),
            'available_until' => DB::raw('availibility_date')
        ]);

        Schema::table('listings', function (Blueprint $table) {
            $table->dropColumn('availibility_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('listings', function (Blueprint $table) {
            $table->date('availibility_date')->nullable();
        });

        DB::table('listings')->whereNotNull('available_from')->update([
            'availibility_date' => DB::raw('available_from')
        ]);

        Schema::table('listings', function (Blueprint $table) {
            $table->dropColumn('available_from');
            $table->dropColumn('available_until');
        });
    }
};
