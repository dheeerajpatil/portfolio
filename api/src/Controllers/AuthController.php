<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Auth;
use App\Csrf;
use App\Request;
use App\Response;
use App\Session;
use App\Validator;

final class AuthController
{
    /** Current session state + CSRF token (also issues the token used by the login form). */
    public static function session(Request $req): void
    {
        $admin = Auth::admin();
        Response::json(['authenticated' => $admin !== null, 'admin' => $admin, 'csrfToken' => Csrf::token()]);
    }

    public static function login(Request $req): void
    {
        $v = new Validator($req->json());
        $email = $v->email('email');
        $password = $v->string('password', 200, true, 0, 'Password');
        $v->check();
        // Use the raw password (trim-free) for verification.
        $raw = $req->json()['password'];
        $admin = Auth::attempt((string) $email, is_string($raw) ? $raw : (string) $password, $req->ip());
        Response::json(['authenticated' => true, 'admin' => $admin, 'csrfToken' => Csrf::rotate()]);
    }

    public static function logout(Request $req): void
    {
        Session::destroy();
        Response::json(['authenticated' => false]);
    }
}
