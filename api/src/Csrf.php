<?php
declare(strict_types=1);

namespace App;

/** Synchronizer-token CSRF protection. The token travels in the X-CSRF-Token header. */
final class Csrf
{
    public static function token(): string
    {
        Session::start();
        if (empty($_SESSION['csrf']) || !is_string($_SESSION['csrf'])) {
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['csrf'];
    }

    public static function rotate(): string
    {
        Session::start();
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
        return $_SESSION['csrf'];
    }

    public static function verify(Request $req): void
    {
        Session::start();
        $sent = $req->header('X-CSRF-Token') ?? '';
        $expected = $_SESSION['csrf'] ?? '';
        if (!is_string($expected) || $expected === '' || !hash_equals($expected, $sent)) {
            throw new HttpError(403, 'Your session has expired or the security token is invalid. Please reload and try again.', [], 'csrf');
        }
    }
}
