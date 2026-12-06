<?php

namespace Tests\Feature;

use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class ReportPhotoUploadTest extends TestCase
{
    public function test_citizen_can_upload_report_photo_and_save_file(): void
    {
        $file = UploadedFile::fake()->image('jalan_rusak.jpg', 640, 480);

        $response = $this->post('/api/reports/upload-photo', [
            'photo' => $file,
        ], [
            'Accept' => 'application/json',
        ]);

        $response->assertStatus(201);
        $response->assertJsonStructure(['status', 'url', 'filename']);

        $url = $response->json('url');
        $filename = $response->json('filename');
        $this->assertStringStartsWith('/uploads/reports/', $url);

        $savedPath = public_path('uploads/reports/' . $filename);
        $this->assertFileExists($savedPath);

        @unlink($savedPath);
    }

    public function test_upload_photo_rejects_non_image_file_with_422(): void
    {
        $file = UploadedFile::fake()->create('dokumen.txt', 10, 'text/plain');

        $response = $this->post('/api/reports/upload-photo', [
            'photo' => $file,
        ], [
            'Accept' => 'application/json',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['photo']);
    }

    public function test_creating_report_with_photo_url_persists_photos_before(): void
    {
        $response = $this->postJson('/api/reports', [
            'title' => 'Saluran Irigasi Tersumbat Lumpur',
            'category' => 'irigasi',
            'description' => 'Saluran tersumbat sampah dan sedimentasi di blok sawah barat.',
            'dusun' => 'Dusun Beringin (Krajan)',
            'photoUrl' => '/uploads/reports/sample_test_photo.jpg',
        ]);

        $response->assertStatus(201);
        $response->assertJsonPath('photos.before', '/uploads/reports/sample_test_photo.jpg');
    }
}
