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
        Schema::create('donations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('creator_id')->constrained('users')->onDelete('cascade');
            $table->string('billing_id')->nullable()->index();
            $table->string('customer_id')->nullable();
            $table->bigInteger('amount')->comment('Valor em centavos');
            $table->enum('status', ['pending', 'paid', 'cancelled', 'expired', 'refunded'])->default('pending');
            $table->string('donor_name');
            $table->string('donor_email');
            $table->string('donor_phone', 20)->nullable();
            $table->string('donor_cpf', 14)->nullable();
            $table->text('message')->nullable();
            $table->timestamps();

            $table->index('creator_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('donations');
    }
};
