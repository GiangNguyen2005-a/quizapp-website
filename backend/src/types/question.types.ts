export interface Answer {
  id: number;
  content: string;
  isTrue: boolean;
  questionId: number;
  createdAt: Date;
}

export enum QuestionDifficulty {
  NHAN_BIET = 1,      // Nhận biết
  THONG_HIEU = 2,     // Thông hiểu
  VAN_DUNG = 3,        // Vận dụng
  VAN_DUNG_CAO = 4    // Vận dụng cao
}

export interface Question {
  id: number;
  content: string;
  image?: string;
  difficulty: number; // 1-4
  grade: number | null; // Khối lớp (1-12)
  subjectId: number | null; // ID môn học
  chapter?: number | null; // Chương (số chương, nếu có)
  createdBy: number | null; // ID người tạo (giáo viên)
  createdAt: Date;
  // Số đề thi đã được thêm câu hỏi này (nếu có)
  assignedCount?: number;
}

export interface QuestionWithAnswers extends Question {
  answers: Answer[];
}

export interface CreateQuestionDTO {
  content: string;
  image?: string;
  difficulty: number; // 1-4
  grade?: number | null; // Khối lớp (1-12)
  subjectId?: number | null; // ID môn học
  chapter?: number | null; // Chương (số chương, nếu có)
  answers: CreateAnswerDTO[];
}

export interface CreateAnswerDTO {
  content: string;
  isTrue: boolean;
}

export interface UpdateQuestionDTO {
  content?: string;
  image?: string;
  difficulty?: number; // 1-4
  grade?: number | null; // Khối lớp (1-12)
  subjectId?: number | null; // ID môn học
  chapter?: number | null; // Chương (số chương, nếu có)
} 

export interface UpdateAnswerDTO {
  content?: string;
  isTrue?: boolean;
}

