<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Db;
use App\HttpError;
use App\Request;
use App\Response;
use App\Util;
use App\Validator;

/** Dashboard stats, recent activity and the contact-message inbox. */
final class AdminMisc
{
    public static function stats(Request $req): void
    {
        $r = Db::one("SELECT
            COUNT(*) AS total,
            SUM(status = 'published' AND published_at <= UTC_TIMESTAMP()) AS published,
            SUM(status = 'draft') AS drafts,
            SUM(status = 'published' AND published_at > UTC_TIMESTAMP()) AS scheduled
            FROM blogs") ?? [];
        Response::json([
            'total' => (int) ($r['total'] ?? 0),
            'published' => (int) ($r['published'] ?? 0),
            'drafts' => (int) ($r['drafts'] ?? 0),
            'scheduled' => (int) ($r['scheduled'] ?? 0),
            'categories' => (int) Db::value('SELECT COUNT(*) FROM categories'),
            'tags' => (int) Db::value('SELECT COUNT(*) FROM tags'),
            'unread' => (int) Db::value('SELECT COUNT(*) FROM contact_messages WHERE is_read = 0'),
        ]);
    }

    public static function activity(Request $req): void
    {
        $rows = Db::all('SELECT id, title, status, published_at, created_at, updated_at FROM blogs ORDER BY updated_at DESC, id DESC LIMIT 6');
        Response::json(['items' => array_map(fn ($r) => [
            'id' => (string) $r['id'], 'title' => $r['title'], 'status' => $r['status'],
            'published_at' => Util::iso($r['published_at']), 'created_at' => Util::iso($r['created_at']), 'updated_at' => Util::iso($r['updated_at']),
        ], $rows)]);
    }

    public static function messages(Request $req): void
    {
        $rows = Db::all('SELECT id, name, email, subject, message, is_read, created_at FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 200');
        Response::json(['messages' => array_map(fn ($m) => [
            'id' => (string) $m['id'], 'name' => $m['name'], 'email' => $m['email'], 'subject' => $m['subject'],
            'message' => $m['message'], 'is_read' => (bool) $m['is_read'], 'created_at' => Util::iso($m['created_at']),
        ], $rows)]);
    }

    public static function markMessage(Request $req): void
    {
        $v = new Validator($req->json());
        $read = $v->bool('is_read');
        $id = $req->intParam('id');
        if (!Db::value('SELECT id FROM contact_messages WHERE id = ?', [$id])) {
            throw new HttpError(404, 'Message not found.');
        }
        Db::run('UPDATE contact_messages SET is_read = ? WHERE id = ?', [$read ? 1 : 0, $id]);
        Response::json(['ok' => true]);
    }

    public static function deleteMessage(Request $req): void
    {
        if (Db::run('DELETE FROM contact_messages WHERE id = ?', [$req->intParam('id')])->rowCount() === 0) {
            throw new HttpError(404, 'Message not found.');
        }
        Response::json(['ok' => true]);
    }
}
