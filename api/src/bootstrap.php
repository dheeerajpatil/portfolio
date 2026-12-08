<?php
declare(strict_types=1);

namespace App;

require __DIR__ . '/Env.php';
require __DIR__ . '/Db.php';
require __DIR__ . '/Http.php';
require __DIR__ . '/Session.php';
require __DIR__ . '/Csrf.php';
require __DIR__ . '/Auth.php';
require __DIR__ . '/Validator.php';
require __DIR__ . '/Util.php';
foreach (glob(__DIR__ . '/Controllers/*.php') ?: [] as $file) {
    require $file;
}

Env::load(dirname(__DIR__) . '/.env');
date_default_timezone_set('UTC');
mb_internal_encoding('UTF-8');
ini_set('display_errors', '0');
ini_set('log_errors', '1');

define('API_ROOT', dirname(__DIR__));
define('UPLOAD_ROOT', API_ROOT . '/public/uploads');
