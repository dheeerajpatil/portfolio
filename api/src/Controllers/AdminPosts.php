<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Auth;
use App\Db;
use App\HttpError;
use App\Request;
use App\Response;
use App\Util;
use App\Validator;

final class AdminPosts
{
    public static function index(Request $req): void
    {
        $page = $req->queryInt('page', 1, 1, 10000);
        $size = $req->queryInt('pageSize', 15, 1, 100);
        $where = [];
        $params = [];
        if (($q = $req->query('search')) !== null && $q !== '') {
            $where[] = 'b.title LIKE :q';
            $params['q'] = Util::like(mb_substr($q, 0, 100));
        }
        if (($cat = $req->query('categoryId')) !== null && preg_match('/^\d+$/', $cat)) {
            $where[] = 'b.category_id = :cat';
            $params['cat'] = (int) $cat;
        }
        $where[] = match ($req->query('state', 'all')) {
            'draft' => "b.status = 'draft'",
            'published' => "b.status = 'published' AND b.published_at <= UTC_TIMESTAMP()",
            'scheduled' => "b.status = 'published' AND b.published_at > UTC_TIMESTAMP()",
            default => '1 = 1',
        };
        $order = match ($req->query('sort', 'updated')) {
            'newest' => 'b.created_at DESC, b.id DESC',
            'oldest' => 'b.created_at ASC, b.id ASC',
            default => 'b.updated_at DESC, b.id DESC',
        };
        $sqlWhere = 'WHERE ' . implode(' AND ', $where);
        $total = (int) Db::value('SELECT COUNT(*) ' . Blogs::FROM . " $sqlWhere", $params);
        $rows = Db::all('SELECT ' . Blogs::LIST_COLUMNS . ' ' . Blogs::FROM . " $sqlWhere ORDER BY $order LIMIT :lim OFFSET :off",
            $params + ['lim' => $size, 'off' => ($page - 1) * $size]);
        Response::json(['posts' => array_map([Blogs::class, 'map'], $rows), 'total' => $total]);
    }

    public static function show(Request $req): void
    {
        $row = Db::one('SELECT ' . Blogs::FULL_COLUMNS . ' ' . Blogs::FROM . ' WHERE b.id = ?', [$req->intParam('id')]);
        if (!$row) {
            throw new HttpError(404, 'Post not found.');
        }
        Response::json(['post' => Blogs::map($row, true)]);
    }

    public static function store(Request $req): void
    {
        $id = self::save(null, $req->json());
        Response::json(['id' => (string) $id], 201);
    }

    public static function update(Request $req): void
    {
        $id = $req->intParam('id');
        if (!Db::value('SELECT id FROM blogs WHERE id = ?', [$id])) {
            throw new HttpError(404, 'Post not found.');
        }
        self::save($id, $req->json());
        Response::json(['id' => (string) $id]);
    }

    public static function destroy(Request $req): void
    {
        $n = Db::run('DELETE FROM blogs WHERE id = ?', [$req->intParam('id')])->rowCount();
        if ($n === 0) {
            throw new HttpError(404, 'Post not found.');
        }
        Response::json(['ok' => true]);
    }

    public static function setStatus(Request $req): void
    {
        $id = $req->intParam('id');
        $v = new Validator($req->json());
        $status = $v->enum('status', ['draft', 'published'], 'draft');
        $v->check();
        $post = Db::one('SELECT id, content, published_at FROM blogs WHERE id = ?', [$id]);
        if (!$post) {
            throw new HttpError(404, 'Post not found.');
        }
        if ($status === 'published' && trim((string) $post['content']) === '') {
            throw new HttpError(422, 'Write some content before publishing.');
        }
        Db::run(
            "UPDATE blogs SET status = :s, published_at = IF(:s2 = 'published' AND published_at IS NULL, UTC_TIMESTAMP(), published_at) WHERE id = :id",
            ['s' => $status, 's2' => $status, 'id' => $id],
        );
        Response::json(['ok' => true]);
    }

    /** @param array<string,mixed> $data */
    private static function save(?int $id, array $data): int
    {
        $v = new Validator($data);
        $title = $v->string('title', 200, true, 1, 'Title');
        $slugInput = $v->string('slug', 120, false, 0, 'Slug');
        $excerpt = $v->string('excerpt', 400, false, 0, 'Excerpt');
        $content = $v->text('content', 1_000_000);
        $cover = $v->string('cover_image_url', 255, false, 0, 'Featured image');
        $coverAlt = $v->string('cover_image_alt', 255, false, 0, 'Alt text');
        $categoryId = $v->id('category_id');
        $author = $v->string('author_name', 100, false, 0, 'Author') ?? 'Dheeraj Kumar';
        $status = $v->enum('status', ['draft', 'published'], 'draft');
        $publishedAt = $v->datetime('published_at');
        $featured = $v->bool('is_featured');
        $seoTitle = $v->string('seo_title', 70, false, 0, 'Meta title');
        $seoDesc = $v->string('seo_description', 170, false, 0, 'Meta description');
        $tags = $v->stringList('tags', 20, 40);

        $slug = Util::slugify($slugInput ?? (string) $title, 120);
        if ($slug === '') {
            $v->addError('slug', 'A valid URL slug is required.');
        }
        if ($cover !== null && !Media::isValidPath($cover)) {
            $v->addError('cover_image_url', 'Featured image must be an uploaded image.');
        }
        if ($categoryId !== null && !Db::value('SELECT id FROM categories WHERE id = ?', [$categoryId])) {
            $v->addError('category_id', 'That category no longer exists.');
        }
        if ($status === 'published' && trim($content) === '') {
            $v->addError('content', 'Write some content before publishing.');
        }
        if ($cover !== null && $status === 'published' && $coverAlt === null) {
            $v->addError('cover_image_alt', 'Add alt text for the featured image.');
        }
        $dupe = Db::value('SELECT id FROM blogs WHERE slug = ? AND id <> ?', [$slug, $id ?? 0]);
        if ($dupe) {
            $v->addError('slug', 'Another post already uses this URL slug. Choose a different one.');
        }
        $v->check();

        if ($status === 'published' && $publishedAt === null) {
            $publishedAt = gmdate('Y-m-d H:i:s');
        }

        $row = [
            'title' => $title, 'slug' => $slug, 'excerpt' => $excerpt, 'content' => $content,
            'cover' => $cover, 'cover_alt' => $coverAlt, 'category_id' => $categoryId, 'author' => $author,
            'status' => $status, 'published_at' => $publishedAt, 'featured' => $featured ? 1 : 0,
            'minutes' => Util::readingMinutes($content), 'seo_title' => $seoTitle, 'seo_desc' => $seoDesc,
        ];

        $pdo = Db::pdo();
        $pdo->beginTransaction();
        try {
            if ($id === null) {
                Db::run('INSERT INTO blogs (title, slug, excerpt, content, cover_image_path, cover_image_alt, category_id, author_name, status,
                    published_at, is_featured, reading_minutes, seo_title, seo_description, created_by)
                    VALUES (:title, :slug, :excerpt, :content, :cover, :cover_alt, :category_id, :author, :status,
                    :published_at, :featured, :minutes, :seo_title, :seo_desc, :created_by)', $row + ['created_by' => Auth::id()]);
                $id = Db::lastId();
            } else {
                Db::run('UPDATE blogs SET title = :title, slug = :slug, excerpt = :excerpt, content = :content, cover_image_path = :cover,
                    cover_image_alt = :cover_alt, category_id = :category_id, author_name = :author, status = :status,
                    published_at = :published_at, is_featured = :featured, reading_minutes = :minutes, seo_title = :seo_title,
                    seo_description = :seo_desc, updated_at = UTC_TIMESTAMP() WHERE id = :id', $row + ['id' => $id]);
            }
            self::syncTags($id, $tags);
            $pdo->commit();
        } catch (\Throwable $e) {
            $pdo->rollBack();
            if ($e instanceof \PDOException && $e->getCode() === '23000') {
                throw new HttpError(409, 'Another post already uses this URL slug.', ['slug' => 'Another post already uses this URL slug.']);
            }
            throw $e;
        }
        return $id;
    }

    /** @param list<string> $names */
    private static function syncTags(int $blogId, array $names): void
    {
        Db::run('DELETE FROM blog_tags WHERE blog_id = ?', [$blogId]);
        foreach ($names as $name) {
            $slug = Util::slugify($name, 60);
            if ($slug === '') {
                continue;
            }
            $tagId = Db::value('SELECT id FROM tags WHERE slug = ? OR name = ? LIMIT 1', [$slug, $name]);
            if (!$tagId) {
                Db::run('INSERT INTO tags (name, slug) VALUES (?, ?)', [$name, $slug]);
                $tagId = Db::lastId();
            }
            Db::run('INSERT IGNORE INTO blog_tags (blog_id, tag_id) VALUES (?, ?)', [$blogId, (int) $tagId]);
        }
    }
}
