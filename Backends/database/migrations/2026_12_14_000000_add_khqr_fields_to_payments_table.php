<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->text('qr_text')->nullable();                 // the KHQR text of this payment
            $table->string('qr_md5', 32)->nullable()->index();   // md5 of the QR → used to ask the bank "was it paid?"
            $table->timestamp('qr_expires_at')->nullable();      // when the QR stops working
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn(['qr_text', 'qr_md5', 'qr_expires_at']);
        });
    }
};
