<?php

namespace App\Providers;

use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Izinkan dokumentasi interaktif Scramble API (/docs/api) diakses publik saat hosting (production)
        Gate::define('viewApiDocs', function ($user = null) {
            return true;
        });
    }
}
