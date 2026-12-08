<?php
declare(strict_types=1);

namespace App;

/** Hardened PHP session for the admin area. Started only on routes that need it. */
final class Session
{
    public static function start(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }
        $https = (($_SERVER['HTTPS'] ?? '') !== '' && $_SERVER['HTTPS'] !== 'off');
        $secure = Env::bool('SESSION_SECURE', $https);
        $sameSite = ucfirst(strtolower(Env::get('SESSION_SAMESITE', 'Lax') ?? 'Lax'));
        if (!in_array($sameSite, ['Lax', 'Strict', 'None'], true)) {
            $sameSite = 'Lax';
        }
        if ($sameSite === 'None') {
            $secure = true; // browsers reject SameSite=None without Secure
        }
        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        ini_set('session.use_trans_sid', '0');
        ini_set('session.cookie_httponly', '1');
        ini_set('session.sid_length', '48');
        ini_set('session.sid_bits_per_character', '6');
        session_name(Env::get('SESSION_NAME', 'dkp_admin') ?? 'dkp_admin');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => $secure,
            'httponly' => true,
            'samesite' => $sameSite,
        ]);
        session_start();

        // Idle timeout.
        $idle = Env::int('SESSION_IDLE_MINUTES', 120) * 60;
        $now = time();
        if (isset($_SESSION['last_activity']) && $now - (int) $_SESSION['last_activity'] > $idle) {
            self::destroy();
            session_start();
        }
        $_SESSION['last_activity'] = $now;
    }

    /** New session id after a privilege change (prevents session fixation). */
    public static function regenerate(): void
    {
        session_regenerate_id(true);
    }

    public static function destroy(): void
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            return;
        }
        $_SESSION = [];
        $p = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 3600, 'path' => $p['path'], 'secure' => $p['secure'],
            'httponly' => true, 'samesite' => $p['samesite'] ?: 'Lax',
        ]);
        session_destroy();
    }
}
