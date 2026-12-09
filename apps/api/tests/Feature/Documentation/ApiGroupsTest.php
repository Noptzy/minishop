<?php

namespace Tests\Feature\Documentation;

use App\Support\Documentation\ApiGroups;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

final class ApiGroupsTest extends TestCase
{
    private function document(): array
    {
        return $this->getJson('/docs/api.json')->assertOk()->json();
    }

    private function operations(array $document): array
    {
        $operations = [];

        foreach ($document['paths'] as $path => $methods) {
            foreach ($methods as $method => $operation) {
                $operations[] = ['label' => strtoupper($method).' '.$path] + $operation;
            }
        }

        return $operations;
    }

    public function test_every_operation_belongs_to_exactly_one_declared_group(): void
    {
        foreach ($this->operations($this->document()) as $operation) {
            $this->assertCount(1, $operation['tags'], $operation['label']);
            $this->assertContains($operation['tags'][0], ApiGroups::names(), $operation['label']);
        }
    }

    public function test_groups_are_declared_in_reading_order_with_a_description(): void
    {
        $tags = $this->document()['tags'];

        $this->assertSame(ApiGroups::names(), array_column($tags, 'name'));

        foreach ($tags as $tag) {
            $this->assertNotEmpty($tag['description'], $tag['name']);
        }
    }

    public function test_every_group_has_at_least_one_operation(): void
    {
        $used = array_values(array_unique(array_map(
            fn (array $operation): string => $operation['tags'][0],
            $this->operations($this->document()),
        )));

        $this->assertEqualsCanonicalizing(ApiGroups::names(), $used);
    }

    public function test_operations_of_one_group_are_never_split_apart(): void
    {
        $sequence = [];

        foreach ($this->operations($this->document()) as $operation) {
            $group = $operation['tags'][0];

            if (end($sequence) !== $group) {
                $sequence[] = $group;
            }
        }

        $this->assertSame($sequence, array_values(array_unique($sequence)));
    }

    public function test_operations_inside_a_group_follow_the_order_of_the_routes(): void
    {
        $registered = array_flip(collect(Route::getRoutes()->getRoutes())
            ->filter(fn ($route): bool => str_starts_with($route->uri(), 'api/v1/'))
            ->map(fn ($route): string => $route->getName())
            ->values()
            ->all());
        $positions = [];

        foreach ($this->operations($this->document()) as $operation) {
            $positions[$operation['tags'][0]][] = $registered[$operation['operationId']];
        }

        foreach ($positions as $group => $indexes) {
            $sorted = $indexes;
            sort($sorted);
            $this->assertSame($sorted, $indexes, $group);
        }
    }
}
