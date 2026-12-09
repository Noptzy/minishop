<?php

namespace Tests\Feature\Documentation;

use Tests\TestCase;

final class ApiDocsPageTest extends TestCase
{
    public function test_the_docs_page_is_swagger_ui(): void
    {
        $this->get('/docs/api')
            ->assertOk()
            ->assertSee('SwaggerUIBundle', false)
            ->assertSee('swagger-ui-dist@5', false)
            ->assertSee('MiniShop API', false)
            ->assertDontSee('stoplight', false);
    }

    public function test_the_swagger_assets_are_pinned_and_integrity_checked(): void
    {
        $page = $this->get('/docs/api')->getContent();

        $this->assertSame(2, preg_match_all('/integrity="sha384-[A-Za-z0-9+\/]{64}"/', $page));
        $this->assertStringNotContainsString('swagger-ui-dist@latest', $page);
    }

    public function test_the_page_embeds_the_generated_specification(): void
    {
        $page = $this->get('/docs/api')->getContent();

        $this->assertStringContainsString('JSON.parse(', $page);
        $this->assertStringContainsString('orders.store', $page);
        $this->assertStringContainsString('Idempotency-Key', $page);
    }

    public function test_the_raw_specification_is_served_as_json(): void
    {
        $this->getJson('/docs/api.json')
            ->assertOk()
            ->assertJsonPath('openapi', '3.1.2')
            ->assertJsonStructure(['paths' => ['/v1/products', '/v1/orders']]);
    }

    public function test_the_docs_can_be_switched_off(): void
    {
        config(['minishop.docs_enabled' => false]);

        $this->get('/docs/api')->assertForbidden();
        $this->getJson('/docs/api.json')->assertForbidden();
    }
}
