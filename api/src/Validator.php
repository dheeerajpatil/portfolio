<?php
declare(strict_types=1);

namespace App;

/** Collects field errors and throws a 422 with all of them at once. */
final class Validator
{
    /** @var array<string,string> */
    private array $errors = [];

    /** @param array<string,mixed> $data */
    public function __construct(private readonly array $data) {}

    public function string(string $field, int $max, bool $required = false, int $min = 0, ?string $label = null): ?string
    {
        $v = $this->data[$field] ?? null;
        if ($v !== null && !is_string($v) && !is_int($v)) {
            $this->errors[$field] = ($label ?? ucfirst($field)) . ' must be text.';
            return null;
        }
        $v = $v === null ? '' : trim((string) $v);
        if ($v === '') {
            if ($required) {
                $this->errors[$field] = ($label ?? ucfirst($field)) . ' is required.';
            }
            return null;
        }
        $len = mb_strlen($v);
        if ($len > $max) {
            $this->errors[$field] = ($label ?? ucfirst($field)) . " must be at most $max characters.";
        } elseif ($len < $min) {
            $this->errors[$field] = ($label ?? ucfirst($field)) . " must be at least $min characters.";
        }
        return $v;
    }

    /** Raw text (no trim), used for Markdown content. */
    public function text(string $field, int $maxBytes): string
    {
        $v = $this->data[$field] ?? '';
        if (!is_string($v)) {
            $this->errors[$field] = 'Content must be text.';
            return '';
        }
        if (strlen($v) > $maxBytes) {
            $this->errors[$field] = 'Content is too long.';
        }
        return $v;
    }

    public function email(string $field, bool $required = true): ?string
    {
        $v = $this->string($field, 190, $required, 0, 'Email');
        if ($v !== null && !filter_var($v, FILTER_VALIDATE_EMAIL)) {
            $this->errors[$field] = 'Please enter a valid email address.';
        }
        return $v === null ? null : strtolower($v);
    }

    public function bool(string $field): bool
    {
        $v = $this->data[$field] ?? false;
        return $v === true || $v === 1 || $v === '1' || $v === 'true';
    }

    /** @param list<string> $allowed */
    public function enum(string $field, array $allowed, string $default): string
    {
        $v = $this->data[$field] ?? $default;
        if (!is_string($v) || !in_array($v, $allowed, true)) {
            $this->errors[$field] = 'Invalid value.';
            return $default;
        }
        return $v;
    }

    public function id(string $field): ?int
    {
        $v = $this->data[$field] ?? null;
        if ($v === null || $v === '') {
            return null;
        }
        if (!preg_match('/^[1-9]\d{0,9}$/', (string) $v)) {
            $this->errors[$field] = 'Invalid reference.';
            return null;
        }
        return (int) $v;
    }

    /** Accepts ISO-8601 (with timezone) and returns a UTC "Y-m-d H:i:s" string. */
    public function datetime(string $field): ?string
    {
        $v = $this->data[$field] ?? null;
        if ($v === null || $v === '') {
            return null;
        }
        try {
            $dt = new \DateTimeImmutable((string) $v);
        } catch (\Exception) {
            $this->errors[$field] = 'Invalid date.';
            return null;
        }
        return $dt->setTimezone(new \DateTimeZone('UTC'))->format('Y-m-d H:i:s');
    }

    /** @return list<string> */
    public function stringList(string $field, int $maxItems, int $maxLen): array
    {
        $v = $this->data[$field] ?? [];
        if (!is_array($v)) {
            $this->errors[$field] = 'Invalid list.';
            return [];
        }
        $out = [];
        foreach ($v as $item) {
            if (!is_string($item)) {
                continue;
            }
            $item = trim($item);
            if ($item === '' || mb_strlen($item) > $maxLen) {
                continue;
            }
            $out[mb_strtolower($item)] = $item;
        }
        if (count($out) > $maxItems) {
            $this->errors[$field] = "At most $maxItems items allowed.";
        }
        return array_values($out);
    }

    public function addError(string $field, string $message): void
    {
        $this->errors[$field] = $message;
    }

    public function check(): void
    {
        if ($this->errors) {
            throw new HttpError(422, reset($this->errors), $this->errors);
        }
    }
}
