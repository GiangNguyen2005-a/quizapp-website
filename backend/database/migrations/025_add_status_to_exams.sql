-- Add status column to exams: 'inactive' (chưa hoạt động) or 'active' (đã hoạt động)
ALTER TABLE exams
  ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'inactive';

-- Set existing exams that are already used in classes to 'active'
UPDATE exams
SET status = 'active'
WHERE id IN (SELECT DISTINCT exam_id FROM class_exams);
