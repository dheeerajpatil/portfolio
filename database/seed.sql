-- =====================================================================
--  Safe seed data: categories and a few common tags.
--  Contains NO users or passwords. Create your admin account with:
--    C:\xampp\php\php.exe api\bin\create-admin.php
--  Safe to re-run (existing rows are left untouched).
-- =====================================================================
USE `dheeraj_portfolio`;
SET NAMES utf8mb4;

INSERT IGNORE INTO `categories` (`name`, `slug`, `description`) VALUES
  ('Frontend Development',   'frontend-development',  'HTML, CSS, JavaScript and modern frontend practice.'),
  ('Web Design',             'web-design',            'Layout, typography and visual design for the web.'),
  ('JavaScript',             'javascript',            NULL),
  ('React',                  'react',                 NULL),
  ('WordPress',              'wordpress',             'WordPress and Elementor builds.'),
  ('UI/UX Design',           'ui-ux-design',          NULL),
  ('Freelancing',            'freelancing',           'Working with clients as an independent developer.'),
  ('Technology & Tutorials', 'technology-tutorials',  NULL);

INSERT IGNORE INTO `tags` (`name`, `slug`) VALUES
  ('CSS', 'css'),
  ('Tailwind CSS', 'tailwind-css'),
  ('Figma', 'figma'),
  ('Elementor', 'elementor'),
  ('Performance', 'performance'),
  ('Accessibility', 'accessibility');
