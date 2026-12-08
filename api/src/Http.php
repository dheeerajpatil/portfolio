<?php
declare(strict_types=1);

namespace App;

/** An error that is safe to show to the client. */
final class HttpError extends \RuntimeException
{
    /** @param array<string,string> $fields */
    public function __construct(public readonly int $status, string $message, public readonly array $fields = [], public readonly ?string $errorCode = null)
    {
        parent::__construct($message, $status);
    }
}

final class Request
{
    /** @var array<string,string> */
    public array $params = [];
    private ?array $json = null;

    public function __construct(public readonly string $method, public readonly string $path) {}

    public static function capture(): self
    {
        $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        $base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
        if ($base !== '' && str_starts_with($uri, $base)) {
            $uri = substr($uri, strlen($base));
        }
        $uri = '/' . trim(preg_replace('#/+#', '/', rawurldecode($uri)) ?? '', '/');
        if ($uri === '/index.php') {
            $uri = '/';
        }
        return new self($method, $uri);
    }

    public function query(string $key, ?string $default = null): ?string
    {
        $v = $_GET[$key] ?? null;
        return is_string($v) ? trim($v) : $default;
    }

    public function queryInt(string $key, int $default, int $min, int $max): int
    {
        $v = $this->query($key);
        if ($v === null || !preg_match('/^\d+$/', $v)) {
            return $default;
        }
        return max($min, min($max, (int) $v));
    }

    /** @return array<string,mixed> */
    public function json(): array
    {
        if ($this->json === null) {
            $raw = file_get_contents('php://input') ?: '';
            if (strlen($raw) > 2_000_000) {
                throw new HttpError(413, 'Request body is too large.');
            }
            $data = $raw === '' ? [] : json_decode($raw, true);
            if (!is_array($data)) {
                throw new HttpError(400, 'Request body must be valid JSON.');
            }
            $this->json = $data;
        }
        return $this->json;
    }

    public function header(string $name): ?string
    {
        $key = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
        return isset($_SERVER[$key]) ? (string) $_SERVER[$key] : null;
    }

    public function param(string $name): string
    {
        return $this->params[$name] ?? '';
    }

    public function intParam(string $name): int
    {
        $v = $this->param($name);
        if (!preg_match('/^[1-9]\d{0,9}$/', $v)) {
            throw new HttpError(404, 'Not found.');
        }
        return (int) $v;
    }

    public function ip(): string
    {
        // REMOTE_ADDR only: X-Forwarded-For is client-controlled unless behind a trusted proxy.
        return substr((string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45);
    }
}

final class Response
{
    public static function json(mixed $data, int $status = 200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        exit;
    }

    public static function noContent(): never
    {
        http_response_code(204);
        exit;
    }

    /** @param array<string,string> $fields */
    public static function error(int $status, string $message, array $fields = [], ?string $code = null): never
    {
        $body = ['error' => ['status' => $status, 'message' => $message]];
        if ($code !== null) {
            $body['error']['code'] = $code;
        }
        if ($fields) {
            $body['error']['fields'] = $fields;
        }
        self::json($body, $status);
    }
}

final class Router
{
    /** @var list<array{string,string,callable,array<string,mixed>}> */
    private array $routes = [];

    /** @param array{auth?:bool,csrf?:bool} $opts */
    public function add(string $method, string $pattern, callable $handler, array $opts = []): void
    {
        $regex = '#^' . preg_replace('#\{(\w+)\}#', '(?P<$1>[^/]+)', $pattern) . '$#';
        $this->routes[] = [$method, $regex, $handler, $opts];
    }

    public function dispatch(Request $req): never
    {
        $allowed = [];
        foreach ($this->routes as [$method, $regex, $handler, $opts]) {
            if (!preg_match($regex, $req->path, $m)) {
                continue;
            }
            if ($method !== $req->method) {
                $allowed[] = $method;
                continue;
            }
            $req->params = array_filter($m, 'is_string', ARRAY_FILTER_USE_KEY);
            if (!empty($opts['session'])) {
                Session::start();
            }
            if (!empty($opts['auth'])) {
                Auth::requireAdmin();
            }
            if (!empty($opts['csrf'])) {
                Csrf::verify($req);
            }
            $handler($req);
            Response::noContent();
        }
        if ($allowed) {
            header('Allow: ' . implode(', ', array_unique($allowed)));
            Response::error(405, 'Method not allowed.');
        }
        Response::error(404, 'Endpoint not found.');
    }
}
