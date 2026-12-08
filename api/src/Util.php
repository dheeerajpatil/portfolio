<?php
declare(strict_types=1);

namespace App;

final class Util
{
    public static function slugify(string $input, int $max = 80): string
    {
        $s = $input;
        if (function_exists('iconv')) {
            $t = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $s);
            if ($t !== false) {
                $s = $t;
            }
        }
        $s = strtolower(str_replace('&', ' and ', $s));
        $s = trim((string) preg_replace('/[^a-z0-9]+/', '-', $s), '-');
        return trim(substr($s, 0, $max), '-');
    }

    public static function isSlug(string $s): bool
    {
        return (bool) preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $s);
    }

    public static function readingMinutes(string $markdown): int
    {
        $text = (string) preg_replace('/```.*?```/s', ' ', $markdown);
        $words = str_word_count(strip_tags($text));
        return max(1, (int) round($words / 220));
    }

    /** DB UTC datetime -> ISO 8601 string for JSON. */
    public static function iso(?string $dt): ?string
    {
        return $dt ? (new \DateTimeImmutable($dt, new \DateTimeZone('UTC')))->format('Y-m-d\TH:i:s\Z') : null;
    }

    /** Escape LIKE wildcards in user search input. */
    public static function like(string $s): string
    {
        return '%' . addcslashes($s, '%_\\') . '%';
    }
}
