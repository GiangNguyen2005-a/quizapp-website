-- 027_add_chapter_to_questions.sql
-- Thêm cột `chapter` (INT, NULL) vào bảng `questions`

ALTER TABLE questions
  ADD COLUMN chapter INT NULL;
