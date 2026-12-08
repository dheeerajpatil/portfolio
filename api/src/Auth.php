<?php
declare(strict_types=1);

namespace App;

final class Auth
{
    private const MAX_FAILS_PER_IP = 8;
    private const WINDOW_MINUTES = 15;

    /** @return array{id:int,email:string,name:string}|null */
    public static function admin(): ?array
    {
        Session::start();
        $id = $_SESSION['admin_id'] ?? null;
        if (!is_int($id)) {
            return null;
        }
        $row = Db::one('SELECT id, email, name FROM admins WHERE id = ? AND is_active = 1', [$id]);
        if (!$row) {
            Session::destroy();
            return null;
        }
        return ['id' => (int) $row['id'], 'email' => $row['email'], 'name' => $row['name']];
    }

    public static function requireAdmin(): void
    {
        if (!self::admin()) {
            throw new HttpError(401, 'Please sign in to continue.');
        }
    }

    public static function id(): ?int
    {
        $id = $_SESSION['admin_id'] ?? null;
        return is_int($id) ? $id : null;
    }

    /** @return array{id:int,email:string,name:string} */
    public static function attempt(string $email, string $password, string $ip): array
    {
        $fails = (int) Db::value(
            'SELECT COUNT(*) FROM login_attempts WHERE ip_address = ? AND succeeded = 0 AND attempted_at > UTC_TIMESTAMP() - INTERVAL ' . self::WINDOW_MINUTES . ' MINUTE',
            [$ip],
        );
        if ($fails >= self::MAX_FAILS_PER_IP) {
            throw new HttpError(429, 'Too many failed sign-in attempts. Please wait 15 minutes and try again.');
        }

        $row = Db::one('SELECT id, email, name, password_hash, is_active FROM admins WHERE email = ?', [$email]);
        // Verify against a dummy hash when the user does not exist, so timing doesn't reveal valid emails.
        $hash = $row['password_hash'] ?? '$2y$10$PvZyHsZ2G5YnSzkc6CjVg.zb7yR4/U1IHtPxZYNj0NJ7Gk8lxgbL2';
        $ok = password_verify($password, $hash) && $row && (int) $row['is_active'] === 1;

        Db::run('INSERT INTO login_attempts (ip_address, email, succeeded) VALUES (?, ?, ?)', [$ip, substr($email, 0, 190), $ok ? 1 : 0]);
        if (!$ok) {
            usleep(random_int(200_000, 450_000));
            throw new HttpError(401, 'Incorrect email or password.');
        }

        if (password_needs_rehash($row['password_hash'], PASSWORD_DEFAULT)) {
            Db::run('UPDATE admins SET password_hash = ? WHERE id = ?', [password_hash($password, PASSWORD_DEFAULT), (int) $row['id']]);
        }
        Db::run('UPDATE admins SET last_login_at = UTC_TIMESTAMP() WHERE id = ?', [(int) $row['id']]);
        // Housekeeping: forget old attempts.
        Db::run('DELETE FROM login_attempts WHERE attempted_at < UTC_TIMESTAMP() - INTERVAL 7 DAY');

        Session::regenerate();
        $_SESSION['admin_id'] = (int) $row['id'];
        return ['id' => (int) $row['id'], 'email' => $row['email'], 'name' => $row['name']];
    }
}
