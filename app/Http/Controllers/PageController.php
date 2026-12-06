<?php

namespace App\Http\Controllers;

use App\Services\JsonDataService;
use Illuminate\Contracts\View\View;

class PageController extends Controller
{
    protected JsonDataService $service;

    public function __construct(JsonDataService $service)
    {
        $this->service = $service;
    }

    public function pengguna(): View
    {
        // Provide initial data for quick SSR hydration if needed
        $initialReports = $this->service->getReports();
        $stats = $this->service->getStats();
        $contacts = $this->service->getEmergencyContacts();

        return view('pengguna', compact('initialReports', 'stats', 'contacts'));
    }

    public function dasbor(): View
    {
        $initialReports = $this->service->getReports();
        $teams = $this->service->getTeams();
        $notes = $this->service->getDailyNotes();
        $stats = $this->service->getStats();

        return view('dasbor', compact('initialReports', 'teams', 'notes', 'stats'));
    }

    public function apiDocs(): View
    {
        try {
            $reports = $this->service->getReports();
            $teams = $this->service->getTeams();
        } catch (\Throwable $e) {
            $reports = [];
            $teams = [];
        }

        $sampleReportId = !empty($reports[0]['id']) ? ltrim((string) $reports[0]['id'], '#') : 'LAP-0412';

        $meta = [
            'baseUrl' => url('/api'),
            'appUrl' => url('/'),
            'apiVersion' => config('scramble.info.version', '1.1.0'),
            'sampleReportId' => $sampleReportId,
            'totalReports' => count($reports),
            'totalTeams' => count($teams),
        ];

        return view('api-docs', compact('meta'));
    }
}
