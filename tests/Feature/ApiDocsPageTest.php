<?php

namespace Tests\Feature;

use Tests\TestCase;

class ApiDocsPageTest extends TestCase
{
    public function test_api_docs_page_renders_landing_page_styled_view(): void
    {
        $response = $this->get('/api-docs');

        $response->assertStatus(200);
        $response->assertSee('Dokumentasi REST API - Portal Desa Kepunduhan', false);
        $response->assertSee('id="root"', false);
        $response->assertSee('id="api-docs-server-data"', false);
    }

    public function test_dokumentasi_api_alias_route_renders_successfully(): void
    {
        $response = $this->get('/dokumentasi-api');

        $response->assertStatus(200);
        $response->assertSee('id="api-docs-server-data"', false);
    }
}
