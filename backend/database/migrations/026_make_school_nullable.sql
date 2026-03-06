-- Make users.school column nullable so 'Trường' can be optional in registration
ALTER TABLE users
  MODIFY COLUMN school VARCHAR(255) NULL;