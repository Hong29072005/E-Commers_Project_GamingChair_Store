<?php

use Illuminate\Support\Facades\Schedule;

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// cancel KHQR orders nobody paid (puts the items back into stock) - needs the scheduler running
Schedule::command('orders:cancel-unpaid-khqr')->everyFiveMinutes();
