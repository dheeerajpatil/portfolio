<?php
declare(strict_types=1);

/**
 * Create or update an admin account (CLI only).
 *
 *   C:\xampp\php\php.exe api\bin\create-admin.php
 *   C:\xampp\php\php.exe api\bin\create-admin.php --email=you@example.com --name="Your Name"
 *
 * The password is prompted for (or read from the ADMIN_PASSWORD environment variable)
 * and stored only as a password_hash(). It is never written to any file.
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require dirname(__DIR__) . '/src/bootstrap.php';

use App\Db;

$opts = getopt('', ['email:', 'name:', 'delete']);

function ask(string $label): string
{
    fwrite(STDOUT, $label);
    return trim((string) fgets(STDIN));
}

function askHidden(string $label): string
{
    fwrite(STDOUT, $label);
    if (DIRECTORY_SEPARATOR === '\\') {
        // Windows: hide typing via PowerShell.
        $pw = shell_exec('powershell -NoProfile -Command "$p = Read-Host -AsSecureString; [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p))"');
        fwrite(STDOUT, PHP_EOL);
        return rtrim((string) $pw, "\r\n");
    }
    shell_exec('stty -echo');
    $pw = rtrim((string) fgets(STDIN), "\r\n");
    shell_exec('stty echo');
    fwrite(STDOUT, PHP_EOL);
    return $pw;
}

$email = strtolower(trim($opts['email'] ?? ask('Admin email: ')));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Invalid email address.\n");
    exit(1);
}

if (isset($opts['delete'])) {
    $n = Db::run('DELETE FROM admins WHERE email = ?', [$email])->rowCount();
    fwrite(STDOUT, $n ? "Deleted admin $email\n" : "No admin with that email.\n");
    exit(0);
}

$name = trim($opts['name'] ?? '') ?: (ask('Display name [Dheeraj Kumar]: ') ?: 'Dheeraj Kumar');
$password = getenv('ADMIN_PASSWORD') ?: '';
if ($password === '') {
    $password = askHidden('Password (min 12 characters): ');
    $confirm = askHidden('Confirm password: ');
    if ($password !== $confirm) {
        fwrite(STDERR, "Passwords do not match.\n");
        exit(1);
    }
}
if (strlen($password) < 12) {
    fwrite(STDERR, "Password must be at least 12 characters.\n");
    exit(1);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$exists = Db::value('SELECT id FROM admins WHERE email = ?', [$email]);
if ($exists) {
    Db::run('UPDATE admins SET name = ?, password_hash = ?, is_active = 1 WHERE id = ?', [$name, $hash, (int) $exists]);
    fwrite(STDOUT, "Updated admin $email\n");
} else {
    Db::run('INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?)', [$email, $name, $hash]);
    fwrite(STDOUT, "Created admin $email\n");
}
