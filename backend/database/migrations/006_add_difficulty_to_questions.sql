-- Migration: 006_add_difficulty_to_questions.sql
-- Description: Thêm cột difficulty (độ khó) vào bảng questions
-- 1: Nhận biết, 2: Thông hiểu, 3: Vận dụng, 4: Vận dụng cao

-- Chỉ thêm cột nếu chưa tồn tại
SET @col_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'questions'
    AND COLUMN_NAME = 'difficulty'
);

SET @sql := IF(
  @col_exists = 0,
  'ALTER TABLE questions ADD COLUMN difficulty INT NOT NULL DEFAULT 1 COMMENT ''Độ khó: 1=Nhận biết, 2=Thông hiểu, 3=Vận dụng, 4=Vận dụng cao''',
  'SELECT ''Column difficulty already exists'''
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Thêm index cho độ khó để tìm kiếm nhanh hơn
CREATE INDEX idx_difficulty ON questions(difficulty);






