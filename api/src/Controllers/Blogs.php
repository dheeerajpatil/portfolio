<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Db;
use App\Util;

/** Shared SQL fragments and row → JSON mapping for blog posts. */
final class Blogs
{
    public const PUBLIC_WHERE = "b.status = 'published' AND b.published_at IS NOT NULL AND b.published_at <= UTC_TIMESTAMP()";

    public const LIST_COLUMNS = 'b.id, b.title, b.slug, b.excerpt, b.cover_image_path, b.cover_image_alt, b.category_id,
        b.author_name, b.status, b.published_at, b.is_featured, b.reading_minutes, b.created_at, b.updated_at,
        c.name AS category_name, c.slug AS category_slug';

    public const FULL_COLUMNS = self::LIST_COLUMNS . ', b.content, b.seo_title, b.seo_description';

    public const FROM = 'FROM blogs b LEFT JOIN categories c ON c.id = b.category_id';

    /** @param array<string,mixed> $r */
    public static function map(array $r, bool $full = false): array
    {
        $out = [
            'id' => (string) $r['id'],
            'title' => $r['title'],
            'slug' => $r['slug'],
            'excerpt' => $r['excerpt'],
            'cover_image_url' => $r['cover_image_path'],   // relative path, e.g. uploads/2026/12/x.jpg
            'cover_image_alt' => $r['cover_image_alt'],
            'category_id' => $r['category_id'] !== null ? (string) $r['category_id'] : null,
            'author_name' => $r['author_name'],
            'status' => $r['status'],
            'published_at' => Util::iso($r['published_at']),
            'is_featured' => (bool) $r['is_featured'],
            'reading_minutes' => (int) $r['reading_minutes'],
            'created_at' => Util::iso($r['created_at']),
            'updated_at' => Util::iso($r['updated_at']),
            'category' => $r['category_id'] !== null && $r['category_name'] !== null
                ? ['id' => (string) $r['category_id'], 'name' => $r['category_name'], 'slug' => $r['category_slug']]
                : null,
            'content' => $full ? $r['content'] : '',
            'seo_title' => $full ? $r['seo_title'] : null,
            'seo_description' => $full ? $r['seo_description'] : null,
        ];
        if ($full) {
            $out['tags'] = self::tagsFor((int) $r['id']);
        }
        return $out;
    }

    /** @return list<array{id:string,name:string,slug:string}> */
    public static function tagsFor(int $blogId): array
    {
        return array_map(
            fn ($t) => ['id' => (string) $t['id'], 'name' => $t['name'], 'slug' => $t['slug']],
            Db::all('SELECT t.id, t.name, t.slug FROM blog_tags bt JOIN tags t ON t.id = bt.tag_id WHERE bt.blog_id = ? ORDER BY t.name', [$blogId]),
        );
    }
}
