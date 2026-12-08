<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Db;
use App\HttpError;
use App\Request;
use App\Response;
use App\Util;
use App\Validator;

/** Admin CRUD for categories and tags. */
final class Taxonomy
{
    public static function categories(Request $req): void
    {
        $rows = Db::all('SELECT c.id, c.name, c.slug, c.description, c.created_at, COUNT(b.id) AS post_count
            FROM categories c LEFT JOIN blogs b ON b.category_id = c.id GROUP BY c.id ORDER BY c.name');
        Response::json(['categories' => array_map(fn ($c) => [
            'id' => (string) $c['id'], 'name' => $c['name'], 'slug' => $c['slug'], 'description' => $c['description'],
            'created_at' => Util::iso($c['created_at']), 'postCount' => (int) $c['post_count'],
        ], $rows)]);
    }

    public static function createCategory(Request $req): void
    {
        [$name, $slug, $desc] = self::validateCategory($req->json(), null);
        Db::run('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)', [$name, $slug, $desc]);
        Response::json(['id' => (string) Db::lastId()], 201);
    }

    public static function updateCategory(Request $req): void
    {
        $id = $req->intParam('id');
        if (!Db::value('SELECT id FROM categories WHERE id = ?', [$id])) {
            throw new HttpError(404, 'Category not found.');
        }
        [$name, $slug, $desc] = self::validateCategory($req->json(), $id);
        Db::run('UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?', [$name, $slug, $desc, $id]);
        Response::json(['ok' => true]);
    }

    public static function deleteCategory(Request $req): void
    {
        // Posts keep existing; the FK sets their category to NULL.
        if (Db::run('DELETE FROM categories WHERE id = ?', [$req->intParam('id')])->rowCount() === 0) {
            throw new HttpError(404, 'Category not found.');
        }
        Response::json(['ok' => true]);
    }

    /** @return array{string,string,?string} */
    private static function validateCategory(array $data, ?int $id): array
    {
        $v = new Validator($data);
        $name = (string) $v->string('name', 60, true, 1, 'Name');
        $slug = Util::slugify($v->string('slug', 80, false, 0, 'Slug') ?? $name);
        $desc = $v->string('description', 500, false, 0, 'Description');
        if ($slug === '') {
            $v->addError('slug', 'A valid slug is required.');
        }
        if (Db::value('SELECT id FROM categories WHERE (name = ? OR slug = ?) AND id <> ?', [$name, $slug, $id ?? 0])) {
            $v->addError('name', 'A category with this name or slug already exists.');
        }
        $v->check();
        return [$name, $slug, $desc];
    }

    /* ------------------------------ Tags ------------------------------ */

    public static function tags(Request $req): void
    {
        $rows = Db::all('SELECT t.id, t.name, t.slug, COUNT(bt.blog_id) AS post_count
            FROM tags t LEFT JOIN blog_tags bt ON bt.tag_id = t.id GROUP BY t.id ORDER BY t.name');
        Response::json(['tags' => array_map(fn ($t) => [
            'id' => (string) $t['id'], 'name' => $t['name'], 'slug' => $t['slug'], 'postCount' => (int) $t['post_count'],
        ], $rows)]);
    }

    public static function createTag(Request $req): void
    {
        [$name, $slug] = self::validateTag($req->json(), null);
        Db::run('INSERT INTO tags (name, slug) VALUES (?, ?)', [$name, $slug]);
        Response::json(['id' => (string) Db::lastId()], 201);
    }

    public static function updateTag(Request $req): void
    {
        $id = $req->intParam('id');
        if (!Db::value('SELECT id FROM tags WHERE id = ?', [$id])) {
            throw new HttpError(404, 'Tag not found.');
        }
        [$name, $slug] = self::validateTag($req->json(), $id);
        Db::run('UPDATE tags SET name = ?, slug = ? WHERE id = ?', [$name, $slug, $id]);
        Response::json(['ok' => true]);
    }

    public static function deleteTag(Request $req): void
    {
        if (Db::run('DELETE FROM tags WHERE id = ?', [$req->intParam('id')])->rowCount() === 0) {
            throw new HttpError(404, 'Tag not found.');
        }
        Response::json(['ok' => true]);
    }

    /** @return array{string,string} */
    private static function validateTag(array $data, ?int $id): array
    {
        $v = new Validator($data);
        $name = (string) $v->string('name', 40, true, 1, 'Name');
        $slug = Util::slugify($v->string('slug', 60, false, 0, 'Slug') ?? $name, 60);
        if ($slug === '') {
            $v->addError('slug', 'A valid slug is required.');
        }
        if (Db::value('SELECT id FROM tags WHERE (name = ? OR slug = ?) AND id <> ?', [$name, $slug, $id ?? 0])) {
            $v->addError('name', 'A tag with this name or slug already exists.');
        }
        $v->check();
        return [$name, $slug];
    }
}
