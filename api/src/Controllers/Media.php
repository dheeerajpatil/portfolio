<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Env;
use App\HttpError;
use App\Request;
use App\Response;
use App\Db;

/**
 * Image library stored under api/public/uploads/YYYY/MM/<random>.<ext>.
 * Files are validated by content (not by name or client MIME type) and get random names.
 */
final class Media
{
    private const TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
    private const PATH_RE = '#^uploads/\d{4}/\d{2}/[a-f0-9]{24}\.(jpg|png|webp|gif)$#';
    private const MAX_DIMENSION = 10000;

    public static function isValidPath(string $path): bool
    {
        return (bool) preg_match(self::PATH_RE, $path) && is_file(UPLOAD_ROOT . '/' . substr($path, 8));
    }

    public static function index(Request $req): void
    {
        $items = [];
        if (is_dir(UPLOAD_ROOT)) {
            $it = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator(UPLOAD_ROOT, \FilesystemIterator::SKIP_DOTS));
            foreach ($it as $file) {
                /** @var \SplFileInfo $file */
                $rel = 'uploads/' . str_replace('\\', '/', substr($file->getPathname(), strlen(UPLOAD_ROOT) + 1));
                if (!preg_match(self::PATH_RE, $rel)) {
                    continue;
                }
                $items[] = [
                    'name' => $file->getFilename(),
                    'path' => $rel,
                    'url' => $rel,
                    'size' => $file->getSize(),
                    'updated_at' => gmdate('Y-m-d\TH:i:s\Z', $file->getMTime()),
                    'mtime' => $file->getMTime(),
                ];
            }
        }
        usort($items, fn ($a, $b) => $b['mtime'] <=> $a['mtime']);
        Response::json(['items' => array_map(function ($i) { unset($i['mtime']); return $i; }, $items)]);
    }

    public static function upload(Request $req): void
    {
        [$tmp, $ext] = self::validatedUpload();
        $dir = UPLOAD_ROOT . '/' . gmdate('Y') . '/' . gmdate('m');
        if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
            throw new \RuntimeException('Could not create upload directory.');
        }
        $name = bin2hex(random_bytes(12)) . '.' . $ext;
        if (!move_uploaded_file($tmp, "$dir/$name")) {
            throw new \RuntimeException('Could not store the uploaded file.');
        }
        @chmod("$dir/$name", 0644);
        $path = 'uploads/' . gmdate('Y') . '/' . gmdate('m') . '/' . $name;
        Response::json(['path' => $path, 'url' => $path], 201);
    }

    /** Replace an existing image in place (same URL). The new file must be the same format. */
    public static function replace(Request $req): void
    {
        $path = is_string($_POST['path'] ?? null) ? $_POST['path'] : '';
        if (!self::isValidPath($path)) {
            throw new HttpError(404, 'Image not found.');
        }
        [$tmp, $ext] = self::validatedUpload();
        if ($ext !== pathinfo($path, PATHINFO_EXTENSION)) {
            throw new HttpError(422, 'The replacement must be the same format (' . strtoupper(pathinfo($path, PATHINFO_EXTENSION)) . ') so existing links keep working.');
        }
        if (!move_uploaded_file($tmp, UPLOAD_ROOT . '/' . substr($path, 8))) {
            throw new \RuntimeException('Could not replace the file.');
        }
        clearstatcache();
        Response::json(['path' => $path, 'url' => $path]);
    }

    public static function destroy(Request $req): void
    {
        $path = $req->json()['path'] ?? '';
        if (!is_string($path) || !self::isValidPath($path)) {
            throw new HttpError(404, 'Image not found.');
        }
        $inUse = (int) Db::value('SELECT COUNT(*) FROM blogs WHERE cover_image_path = ? OR content LIKE ?', [$path, '%' . $path . '%']);
        unlink(UPLOAD_ROOT . '/' . substr($path, 8));
        Response::json(['ok' => true, 'wasInUse' => $inUse]);
    }

    /** @return array{string,string} [tmp path, extension] */
    private static function validatedUpload(): array
    {
        $f = $_FILES['file'] ?? null;
        if (!is_array($f) || is_array($f['error'] ?? null)) {
            throw new HttpError(422, 'Choose one image to upload.');
        }
        $max = Env::int('UPLOAD_MAX_MB', 5) * 1024 * 1024;
        switch ($f['error']) {
            case UPLOAD_ERR_OK:
                break;
            case UPLOAD_ERR_INI_SIZE:
            case UPLOAD_ERR_FORM_SIZE:
                throw new HttpError(413, 'The image is too large.');
            case UPLOAD_ERR_NO_FILE:
                throw new HttpError(422, 'Choose an image to upload.');
            default:
                throw new HttpError(500, 'The upload failed. Please try again.');
        }
        if (!is_uploaded_file($f['tmp_name'])) {
            throw new HttpError(400, 'Invalid upload.');
        }
        if ($f['size'] <= 0 || $f['size'] > $max) {
            throw new HttpError(413, 'Images must be ' . Env::int('UPLOAD_MAX_MB', 5) . ' MB or smaller.');
        }
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']) ?: '';
        if (!isset(self::TYPES[$mime])) {
            throw new HttpError(415, 'Only JPG, PNG, WebP and GIF images are allowed.');
        }
        $info = @getimagesize($f['tmp_name']);
        if ($info === false || $info[0] < 1 || $info[1] < 1 || $info[0] > self::MAX_DIMENSION || $info[1] > self::MAX_DIMENSION) {
            throw new HttpError(415, 'The file is not a valid image.');
        }
        return [$f['tmp_name'], self::TYPES[$mime]];
    }
}
