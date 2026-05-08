import { asyncHandler } from '../middleware/errorHandler.js';
import * as examService from '../services/exam.service.js';

export const createExam = asyncHandler(async (req, res) => {
  const exam = await examService.createExam(req.user._id, req.body);
  res.status(201).json({ success: true, exam });
});

export const getMyExams = asyncHandler(async (req, res) => {
  const result = await examService.getTeacherExams(req.user._id, req.query);
  res.json({ success: true, ...result });
});

export const getAllExams = asyncHandler(async (req, res) => {
  const result = await examService.getAllExams(req.query);
  res.json({ success: true, ...result });
});

export const getExamById = asyncHandler(async (req, res) => {
  const exam = await examService.getExamById(req.params.id, req.user._id, req.user.role);
  res.json({ success: true, exam });
});

export const updateExam = asyncHandler(async (req, res) => {
  const exam = await examService.updateExam(req.params.id, req.user._id, req.user.role, req.body);
  res.json({ success: true, exam });
});

export const deleteExam = asyncHandler(async (req, res) => {
  await examService.deleteExam(req.params.id, req.user._id, req.user.role);
  res.json({ success: true, message: 'Exam deleted' });
});

export const publishExam = asyncHandler(async (req, res) => {
  const exam = await examService.publishExam(req.params.id, req.user._id, req.user.role);
  res.json({ success: true, exam });
});

export const getExamStats = asyncHandler(async (req, res) => {
  const stats = await examService.getExamStats(req.user._id);
  res.json({ success: true, stats });
});

export const getPublishedExams = asyncHandler(async (req, res) => {
  const exams = await examService.getPublishedExams();

  res.json({
    success: true,
    exams,
  });
});
