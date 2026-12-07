<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE payments MODIFY COLUMN status ENUM('waiting_verification', 'verified', 'rejected', 'unpaid', 'paid') DEFAULT 'waiting_verification'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE payments MODIFY COLUMN status ENUM('waiting_verification', 'verified', 'rejected') DEFAULT 'waiting_verification'");
    }
};
