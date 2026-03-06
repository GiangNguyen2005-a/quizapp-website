import { Request, Response } from 'express';
import examService from '../services/exam.service';
import { CreateExamDTO, CreateExamRandomDTO, UpdateExamDTO, UpdateExamWithQuestionsDTO } from '../types/exam.types';
import { getUserIdFromToken } from '../utils/auth';

export class ExamController {
  /**
   * Lấy tất cả đề thi
   */
  async getAllExams(req: Request, res: Response) {
    try {
      // Kiểm tra có query params cho pagination không
      const page = req.query.page ? Number.parseInt(req.query.page as string, 10) : undefined;
      const limit = req.query.limit ? Number.parseInt(req.query.limit as string, 10) : undefined;

      if (page !== undefined && limit !== undefined) {
        // Sử dụng pagination với filter
        const status = req.query.status as string | undefined;
        if (status && status !== 'active' && status !== 'inactive') {
          return res.status(400).json({ success: false, message: 'Trạng thái lọc không hợp lệ' });
        }

        const filters = {
          name: req.query.name as string | undefined,
          status,
        };

        const userId = getUserIdFromToken(req);
        if (!userId) {
          return res.status(401).json({
            success: false,
            message: 'Bạn cần đăng nhập để xem danh sách đề thi',
          });
        }
        const result = await examService.findAllPaginated(page, limit, userId, filters);
        res.json({
          success: true,
          message: 'Lấy danh sách đề thi thành công',
          data: result.data,
          pagination: {
            total: result.total,
            page: result.page,
            limit: result.limit,
            totalPages: result.totalPages,
          },
        });
      } else {
        // Lấy tất cả (backward compatibility)
        const exams = await examService.findAll();
        res.json({
          success: true,
          message: 'Lấy danh sách đề thi thành công',
          data: exams,
        });
      }
    } catch (error: any) {
      console.error('Get all exams error:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi server khi lấy danh sách đề thi',
        error: error.message,
      });
    }
  }

  /**
   * Lấy đề thi theo ID
   */
  async getExamById(req: Request, res: Response) {
    try {
      const id = Number.parseInt(req.params.id, 10);

      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'ID đề thi không hợp lệ',
        });
      }

      const userId = getUserIdFromToken(req);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Bạn cần đăng nhập để xem đề thi',
        });
      }
      const exam = await examService.findById(id, userId);

      if (!exam) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đề thi',
        });
      }

      res.json({
        success: true,
        message: 'Lấy đề thi thành công',
        data: exam,
      });
    } catch (error: any) {
      console.error('Get exam by id error:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi server khi lấy đề thi',
        error: error.message,
      });
    }
  }

  /**
   * Tạo đề thi tự chọn
   */
  async createExam(req: Request, res: Response) {
    try {
      const examData: CreateExamDTO = req.body;

      const userId = getUserIdFromToken(req);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Bạn cần đăng nhập để tạo đề thi',
        });
      }
      const exam = await examService.create(examData, userId);

      res.status(201).json({
        success: true,
        message: 'Tạo đề thi thành công',
        data: exam,
      });
    } catch (error: any) {
      console.error('Create exam error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi server khi tạo đề thi',
        error: error.message,
      });
    }
  }

  /**
   * Tạo đề thi random
   */
  async createRandomExam(req: Request, res: Response) {
    try {
      const examData: CreateExamRandomDTO = req.body;

      // Debug: log payload to inspect chapters
      console.log('CreateRandomExam payload:', {
        name: examData.name,
        totalQuestions: examData.totalQuestions,
        grade: examData.grade,
        subjectId: examData.subjectId,
        chapters: examData.chapters,
        counts: {
          nhanBiet: examData.nhanBietCount,
          thongHieu: examData.thongHieuCount,
          vanDung: examData.vanDungCount,
          vanDungCao: examData.vanDungCaoCount,
        },
      });

      // Validate chapters (nếu có)
      if (examData.chapters !== undefined && examData.chapters !== null) {
        if (!Array.isArray(examData.chapters)) {
          return res.status(400).json({ success: false, message: 'Trường chapters phải là mảng số nguyên dương' });
        }
        for (const c of examData.chapters) {
          if (!Number.isInteger(c) || c <= 0) {
            return res.status(400).json({ success: false, message: 'Các phần tử trong chapters phải là số nguyên dương' });
          }
        }
      }

      const userId = getUserIdFromToken(req);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Bạn cần đăng nhập để tạo đề thi',
        });
      }
      const exam = await examService.createRandom(examData, userId);

      res.status(201).json({
        success: true,
        message: 'Tạo đề thi random thành công',
        data: exam,
      });
    } catch (error: any) {
      console.error('Create random exam error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi server khi tạo đề thi random',
        error: error.message,
      });
    }
  }

  /**
   * Cập nhật đề thi
   */
  async updateExam(req: Request, res: Response) {
    try {
      const id = Number.parseInt(req.params.id, 10);

      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'ID đề thi không hợp lệ',
        });
      }

      const examData: UpdateExamDTO = req.body;

      const userId = getUserIdFromToken(req);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Bạn cần đăng nhập để cập nhật đề thi',
        });
      }
      const exam = await examService.update(id, examData, userId);

      if (!exam) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đề thi',
        });
      }

      res.json({
        success: true,
        message: 'Cập nhật đề thi thành công',
        data: exam,
      });
    } catch (error: any) {
      console.error('Update exam error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi server khi cập nhật đề thi',
        error: error.message,
      });
    }
  }

  /**
   * Cập nhật đề thi kèm câu hỏi
   */
  async updateExamWithQuestions(req: Request, res: Response) {
    try {
      const id = Number.parseInt(req.params.id, 10);

      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'ID đề thi không hợp lệ',
        });
      }

      const examData: UpdateExamWithQuestionsDTO = req.body;

      const userId = getUserIdFromToken(req);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Bạn cần đăng nhập để cập nhật đề thi',
        });
      }
      const exam = await examService.updateWithQuestions(id, examData, userId);

      if (!exam) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đề thi',
        });
      }

      res.json({
        success: true,
        message: 'Cập nhật đề thi thành công',
        data: exam,
      });
    } catch (error: any) {
      console.error('Update exam with questions error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi server khi cập nhật đề thi',
        error: error.message,
      });
    }
  }

  /**
   * Cập nhật trạng thái đề thi (active/inactive)
   */
  async updateExamStatus(req: Request, res: Response) {
    try {
      const id = Number.parseInt(req.params.id, 10);

      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'ID đề thi không hợp lệ',
        });
      }

      const { status } = req.body;
      if (status !== 'active' && status !== 'inactive') {
        return res.status(400).json({
          success: false,
          message: 'Trạng thái không hợp lệ',
        });
      }

      const userId = getUserIdFromToken(req);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Bạn cần đăng nhập để cập nhật đề thi',
        });
      }

      const exam = await examService.setStatus(id, status, userId);

      if (!exam) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đề thi',
        });
      }

      res.json({
        success: true,
        message: 'Cập nhật trạng thái đề thi thành công',
        data: exam,
      });
    } catch (error: any) {
      console.error('Update exam status error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi server khi cập nhật trạng thái đề thi',
        error: error.message,
      });
    }
  }

  /**
   * Xóa đề thi
   */
  async deleteExam(req: Request, res: Response) {
    try {
      const id = Number.parseInt(req.params.id, 10);

      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'ID đề thi không hợp lệ',
        });
      }

      const userId = getUserIdFromToken(req);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Bạn cần đăng nhập để xóa đề thi',
        });
      }
      const deleted = await examService.delete(id, userId);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đề thi',
        });
      }

      res.json({
        success: true,
        message: 'Xóa đề thi thành công',
      });
    } catch (error: any) {
      console.error('Delete exam error:', error);
      if (error && error.message && error.message.includes('không thể xóa')) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
      if (error && error.message && error.message.includes('Không tìm thấy đề thi hoặc bạn không có quyền')) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đề thi hoặc bạn không có quyền xóa',
        });
      }
      res.status(500).json({
        success: false,
        message: 'Lỗi server khi xóa đề thi',
        error: error.message,
      });
    }
  }
}

export default new ExamController();

