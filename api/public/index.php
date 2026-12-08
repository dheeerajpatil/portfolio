<?php
declare(strict_types=1);

/**
 * Portfolio CMS API: single entry point.
 * Only this folder (api/public) is exposed by the web server.
 */

use App\Controllers\AdminMisc;
use App\Controllers\AdminPosts;
use App\Controllers\AuthController;
use App\Controllers\Media;
use App\Controllers\PublicController;
use App\Controllers\Taxonomy;
use App\Env;
use App\HttpError;
use App\Request;
use App\Response;
use App\Router;

// PHP built-in server (php -S): let it serve real files such as uploaded images.
if (PHP_SAPI === 'cli-server') {
    $file = __DIR__ . (parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');
    if (is_file($file) && str_starts_with(realpath($file) ?: '', realpath(__DIR__ . '/uploads') ?: "\0")) {
        return false;
    }
}

header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
header('Cache-Control: no-store');

try {
    require dirname(__DIR__) . '/src/bootstrap.php';

    // ---- CORS: only explicitly allowed origins may make credentialed requests.
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = array_filter(array_map('trim', explode(',', Env::get('CORS_ALLOWED_ORIGINS', '') ?? '')));
    if ($origin !== '' && in_array($origin, $allowed, true)) {
        header("Access-Control-Allow-Origin: $origin");
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Max-Age: 600');
    }
    header('Vary: Origin');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        Response::noContent();
    }

    $r = new Router();
    $session = ['session' => true];
    $admin = ['session' => true, 'auth' => true];
    $write = ['session' => true, 'auth' => true, 'csrf' => true];

    // Public
    $r->add('GET', '/', [PublicController::class, 'health']);
    $r->add('GET', '/health', [PublicController::class, 'health']);
    $r->add('GET', '/posts', [PublicController::class, 'listPosts']);
    $r->add('GET', '/posts/featured', [PublicController::class, 'featured']);
    $r->add('GET', '/posts/{slug}', [PublicController::class, 'showPost']);
    $r->add('GET', '/posts/{slug}/related', [PublicController::class, 'related']);
    $r->add('GET', '/categories', [PublicController::class, 'categories']);
    $r->add('POST', '/contact', [PublicController::class, 'contact']);

    // Auth
    $r->add('GET', '/auth/session', [AuthController::class, 'session'], $session);
    $r->add('POST', '/auth/login', [AuthController::class, 'login'], $session + ['csrf' => true]);
    $r->add('POST', '/auth/logout', [AuthController::class, 'logout'], $session + ['csrf' => true]);

    // Admin: every route requires a signed-in admin; writes also require the CSRF token.
    $r->add('GET', '/admin/stats', [AdminMisc::class, 'stats'], $admin);
    $r->add('GET', '/admin/activity', [AdminMisc::class, 'activity'], $admin);

    $r->add('GET', '/admin/posts', [AdminPosts::class, 'index'], $admin);
    $r->add('POST', '/admin/posts', [AdminPosts::class, 'store'], $write);
    $r->add('GET', '/admin/posts/{id}', [AdminPosts::class, 'show'], $admin);
    $r->add('PUT', '/admin/posts/{id}', [AdminPosts::class, 'update'], $write);
    $r->add('DELETE', '/admin/posts/{id}', [AdminPosts::class, 'destroy'], $write);
    $r->add('POST', '/admin/posts/{id}/status', [AdminPosts::class, 'setStatus'], $write);

    $r->add('GET', '/admin/categories', [Taxonomy::class, 'categories'], $admin);
    $r->add('POST', '/admin/categories', [Taxonomy::class, 'createCategory'], $write);
    $r->add('PUT', '/admin/categories/{id}', [Taxonomy::class, 'updateCategory'], $write);
    $r->add('DELETE', '/admin/categories/{id}', [Taxonomy::class, 'deleteCategory'], $write);

    $r->add('GET', '/admin/tags', [Taxonomy::class, 'tags'], $admin);
    $r->add('POST', '/admin/tags', [Taxonomy::class, 'createTag'], $write);
    $r->add('PUT', '/admin/tags/{id}', [Taxonomy::class, 'updateTag'], $write);
    $r->add('DELETE', '/admin/tags/{id}', [Taxonomy::class, 'deleteTag'], $write);

    $r->add('GET', '/admin/media', [Media::class, 'index'], $admin);
    $r->add('POST', '/admin/media', [Media::class, 'upload'], $write);
    $r->add('POST', '/admin/media/replace', [Media::class, 'replace'], $write);
    $r->add('DELETE', '/admin/media', [Media::class, 'destroy'], $write);

    $r->add('GET', '/admin/messages', [AdminMisc::class, 'messages'], $admin);
    $r->add('PATCH', '/admin/messages/{id}', [AdminMisc::class, 'markMessage'], $write);
    $r->add('DELETE', '/admin/messages/{id}', [AdminMisc::class, 'deleteMessage'], $write);

    $r->dispatch(Request::capture());
} catch (HttpError $e) {
    Response::error($e->status, $e->getMessage(), $e->fields, $e->errorCode);
} catch (\JsonException $e) {
    Response::error(400, 'Invalid JSON.');
} catch (\Throwable $e) {
    error_log('[portfolio-api] ' . $e::class . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    $detail = class_exists(Env::class, false) && Env::get('APP_ENV') === 'local' ? ' (' . $e->getMessage() . ')' : '';
    $status = $e instanceof \PDOException ? 503 : 500;
    Response::error($status, ($status === 503 ? 'The database is unavailable.' : 'Something went wrong on the server.') . $detail);
}
