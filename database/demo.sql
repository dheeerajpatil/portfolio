-- =====================================================================
--  OPTIONAL demo content for local testing only.
--  One published post and one draft, so you can check that drafts are
--  hidden from the public blog. Do NOT import this on a live server
--  (or delete the posts from /admin before going live).
--  Run after schema.sql and seed.sql.
-- =====================================================================
USE `dheeraj_portfolio`;
SET NAMES utf8mb4;
SET time_zone = '+00:00';

INSERT IGNORE INTO `blogs`
  (`title`, `slug`, `excerpt`, `content`, `category_id`, `status`, `published_at`, `is_featured`, `reading_minutes`, `seo_title`, `seo_description`)
VALUES
  ('Demo post: how this blog works',
   'demo-how-this-blog-works',
   'A placeholder article created by database/demo.sql to test the public blog. Delete it from the admin before going live.',
   '## This is demo content\n\nThis post was inserted by `database/demo.sql` so the public blog has something to show while you test locally.\n\n- It is **published**, so it appears on `/blog`.\n- Its sibling post is a **draft**, so it must *not* appear.\n\n```js\nconsole.log(''Hello from the demo post'');\n```\n\nDelete this post from **Admin → Posts** before publishing real articles.',
   (SELECT `id` FROM `categories` WHERE `slug` = 'technology-tutorials'),
   'published', UTC_TIMESTAMP() - INTERVAL 1 DAY, 1, 1,
   'Demo post: how this blog works', 'Placeholder article used to test the portfolio blog locally.'),
  ('Demo draft: not visible to visitors',
   'demo-draft-not-public',
   'This draft must never appear on the public blog or be reachable by its URL.',
   '## Draft\n\nIf you can read this on the public site, something is wrong.',
   (SELECT `id` FROM `categories` WHERE `slug` = 'frontend-development'),
   'draft', NULL, 0, 1, NULL, NULL);

INSERT IGNORE INTO `blog_tags` (`blog_id`, `tag_id`)
SELECT b.`id`, t.`id` FROM `blogs` b JOIN `tags` t ON t.`slug` IN ('css', 'performance')
WHERE b.`slug` = 'demo-how-this-blog-works';
