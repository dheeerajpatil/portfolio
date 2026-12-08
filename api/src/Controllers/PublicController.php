<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Db;
use App\HttpError;
use App\Request;
use App\Response;
use App\Util;
use App\Validator;

/** Endpoints anyone may call. Only published, already-live posts are ever returned. */
final class PublicController
{
    public static function health(Request $req): void
    {
        $db = false;
        try {
            $db = (int) Db::value('SELECT 1') === 1;
        } catch (\Throwable) {
        }
        Response::json(['ok' => true, 'database' => $db, 'time' => gmdate('c')], $db ? 200 : 503);
    }

    public static function listPosts(Request $req): void
    {
        $page = $req->queryInt('page', 1, 1, 10000);
        $size = $req->queryInt('pageSize', 9, 1, 50);
        $where = [Blogs::PUBLIC_WHERE];
        $params = [];
        if (($cat = $req->query('category')) !== null && $cat !== '') {
            $where[] = 'c.slug = :cat';
            $params['cat'] = $cat;
        }
        if (($q = $req->query('search')) !== null && $q !== '') {
            $where[] = '(b.title LIKE :q1 OR b.excerpt LIKE :q2)';
            $params['q1'] = $params['q2'] = Util::like(mb_substr($q, 0, 100));
        }
        $sqlWhere = 'WHERE ' . implode(' AND ', $where);
        $total = (int) Db::value('SELECT COUNT(*) ' . Blogs::FROM . " $sqlWhere", $params);
        $rows = Db::all(
            'SELECT ' . Blogs::LIST_COLUMNS . ' ' . Blogs::FROM . " $sqlWhere ORDER BY b.published_at DESC, b.id DESC LIMIT :lim OFFSET :off",
            $params + ['lim' => $size, 'off' => ($page - 1) * $size],
        );
        Response::json(['posts' => array_map([Blogs::class, 'map'], $rows), 'total' => $total, 'page' => $page, 'pageSize' => $size]);
    }

    public static function featured(Request $req): void
    {
        $row = Db::one('SELECT ' . Blogs::LIST_COLUMNS . ' ' . Blogs::FROM . ' WHERE ' . Blogs::PUBLIC_WHERE . ' AND b.is_featured = 1 ORDER BY b.published_at DESC LIMIT 1');
        Response::json(['post' => $row ? Blogs::map($row) : null]);
    }

    public static function showPost(Request $req): void
    {
        $row = Db::one('SELECT ' . Blogs::FULL_COLUMNS . ' ' . Blogs::FROM . ' WHERE b.slug = ? AND ' . Blogs::PUBLIC_WHERE, [$req->param('slug')]);
        if (!$row) {
            throw new HttpError(404, 'Article not found.');
        }
        Response::json(['post' => Blogs::map($row, true)]);
    }

    public static function related(Request $req): void
    {
        $post = Db::one('SELECT b.id, b.category_id FROM blogs b WHERE b.slug = ? AND ' . Blogs::PUBLIC_WHERE, [$req->param('slug')]);
        if (!$post) {
            throw new HttpError(404, 'Article not found.');
        }
        $sql = 'SELECT ' . Blogs::LIST_COLUMNS . ' ' . Blogs::FROM . ' WHERE ' . Blogs::PUBLIC_WHERE . ' AND b.id <> :id';
        $params = ['id' => (int) $post['id']];
        if ($post['category_id'] !== null) {
            $sql .= ' AND b.category_id = :cat';
            $params['cat'] = (int) $post['category_id'];
        }
        $rows = Db::all($sql . ' ORDER BY b.published_at DESC LIMIT 3', $params);
        Response::json(['posts' => array_map([Blogs::class, 'map'], $rows)]);
    }

    public static function categories(Request $req): void
    {
        $rows = Db::all('SELECT id, name, slug, description FROM categories ORDER BY name');
        Response::json(['categories' => array_map(fn ($c) => ['id' => (string) $c['id']] + $c, $rows)]);
    }

    public static function contact(Request $req): void
    {
        $data = $req->json();
        // Honeypot: bots fill hidden fields. Pretend success, store nothing.
        if (!empty($data['website'])) {
            Response::json(['ok' => true], 201);
        }
        $v = new Validator($data);
        $name = $v->string('name', 100, true, 2, 'Name');
        $email = $v->email('email');
        $subject = $v->string('subject', 150, false, 0, 'Subject');
        $message = $v->string('message', 5000, true, 10, 'Message');
        $v->check();

        $ip = $req->ip();
        $byIp = (int) Db::value('SELECT COUNT(*) FROM contact_messages WHERE ip_address = ? AND created_at > UTC_TIMESTAMP() - INTERVAL 1 HOUR', [$ip]);
        $byEmail = (int) Db::value('SELECT COUNT(*) FROM contact_messages WHERE email = ? AND created_at > UTC_TIMESTAMP() - INTERVAL 1 HOUR', [$email]);
        if ($byIp >= 5 || $byEmail >= 3) {
            throw new HttpError(429, 'Too many messages. Please try again later.');
        }
        Db::run('INSERT INTO contact_messages (name, email, subject, message, ip_address) VALUES (?, ?, ?, ?, ?)', [$name, $email, $subject, $message, $ip]);
        Response::json(['ok' => true], 201);
    }
}
