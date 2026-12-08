-- =====================================================================
--  Portfolio CMS schema: MySQL 5.7+ / MariaDB 10.4+ (XAMPP)
--
--  Import via phpMyAdmin (Import tab) or:
--    mysql -u root -p < database/schema.sql
--
--  Creates the database `dheeraj_portfolio` if it does not exist.
--  All timestamps are stored in UTC.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `dheeraj_portfolio`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `dheeraj_portfolio`;

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- ---------- admins ----------------------------------------------------
-- No public registration: admins are created with `php api/bin/create-admin.php`.
CREATE TABLE IF NOT EXISTS `admins` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email`         VARCHAR(190) NOT NULL,
  `name`          VARCHAR(100) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,           -- password_hash() output, never plain text
  `is_active`     TINYINT(1)   NOT NULL DEFAULT 1,
  `last_login_at` DATETIME     NULL,
  `created_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admins_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- categories ------------------------------------------------
CREATE TABLE IF NOT EXISTS `categories` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(60)  NOT NULL,
  `slug`        VARCHAR(80)  NOT NULL,
  `description` VARCHAR(500) NULL,
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_name` (`name`),
  UNIQUE KEY `uq_categories_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- tags ------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tags` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(40)  NOT NULL,
  `slug`       VARCHAR(60)  NOT NULL,
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tags_name` (`name`),
  UNIQUE KEY `uq_tags_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- blogs -----------------------------------------------------
-- A post is publicly visible only when status = 'published' AND published_at <= now.
-- A published post with a future published_at is "scheduled".
CREATE TABLE IF NOT EXISTS `blogs` (
  `id`               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title`            VARCHAR(200) NOT NULL,
  `slug`             VARCHAR(120) NOT NULL,
  `excerpt`          VARCHAR(400) NULL,
  `content`          MEDIUMTEXT   NOT NULL,          -- Markdown
  `cover_image_path` VARCHAR(255) NULL,              -- e.g. uploads/2026/12/abc123.jpg
  `cover_image_alt`  VARCHAR(255) NULL,
  `category_id`      INT UNSIGNED NULL,
  `author_name`      VARCHAR(100) NOT NULL DEFAULT 'Dheeraj Kumar',
  `status`           ENUM('draft','published') NOT NULL DEFAULT 'draft',
  `published_at`     DATETIME     NULL,
  `is_featured`      TINYINT(1)   NOT NULL DEFAULT 0,
  `reading_minutes`  SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `seo_title`        VARCHAR(70)  NULL,
  `seo_description`  VARCHAR(170) NULL,
  `created_by`       INT UNSIGNED NULL,
  `created_at`       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_blogs_slug` (`slug`),
  KEY `ix_blogs_public` (`status`, `published_at`),
  KEY `ix_blogs_category` (`category_id`),
  KEY `ix_blogs_updated` (`updated_at`),
  CONSTRAINT `fk_blogs_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_blogs_admin`    FOREIGN KEY (`created_by`)  REFERENCES `admins` (`id`)     ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- blog_tags -------------------------------------------------
CREATE TABLE IF NOT EXISTS `blog_tags` (
  `blog_id` INT UNSIGNED NOT NULL,
  `tag_id`  INT UNSIGNED NOT NULL,
  PRIMARY KEY (`blog_id`, `tag_id`),
  KEY `ix_blog_tags_tag` (`tag_id`),
  CONSTRAINT `fk_blog_tags_blog` FOREIGN KEY (`blog_id`) REFERENCES `blogs` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_blog_tags_tag`  FOREIGN KEY (`tag_id`)  REFERENCES `tags` (`id`)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- contact_messages (contact form inbox) ---------------------
CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(100)  NOT NULL,
  `email`      VARCHAR(190)  NOT NULL,
  `subject`    VARCHAR(150)  NULL,
  `message`    TEXT          NOT NULL,
  `ip_address` VARCHAR(45)   NULL,
  `is_read`    TINYINT(1)    NOT NULL DEFAULT 0,
  `created_at` DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_contact_created` (`created_at`),
  KEY `ix_contact_email` (`email`, `created_at`),
  KEY `ix_contact_ip` (`ip_address`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- login_attempts (brute-force throttling) -------------------
CREATE TABLE IF NOT EXISTS `login_attempts` (
  `id`           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ip_address`   VARCHAR(45)  NOT NULL,
  `email`        VARCHAR(190) NULL,
  `succeeded`    TINYINT(1)   NOT NULL DEFAULT 0,
  `attempted_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_login_ip` (`ip_address`, `attempted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
