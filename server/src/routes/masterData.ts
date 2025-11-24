import { Router } from 'express';
import prisma from '../utils/prisma';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticate);

// Projects (shared across all labs)
router.get('/projects', async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { active: true },
      orderBy: { name: 'asc' }
    });
    res.json(projects);
  } catch (error) {
    next(error);
  }
});

router.post('/projects', authorize('LAB_MANAGER', 'ADMIN'), async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const project = await prisma.project.create({
      data: { name, description }
    });
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

// Study Types
router.get('/study-types', async (req, res, next) => {
  try {
    const studyTypes = await prisma.studyType.findMany({
      where: { active: true },
      orderBy: { name: 'asc' }
    });
    res.json(studyTypes);
  } catch (error) {
    next(error);
  }
});

router.post('/study-types', authorize('LAB_MANAGER', 'ADMIN'), async (req, res, next) => {
  try {
    const { name } = req.body;
    const studyType = await prisma.studyType.create({
      data: { name }
    });
    res.status(201).json(studyType);
  } catch (error) {
    next(error);
  }
});

// Task Types (lab-specific)
router.get('/task-types', async (req: AuthRequest, res, next) => {
  try {
    const { labId } = req.query;

    const where: any = { active: true };

    if (labId) {
      where.labId = labId;
    }

    const taskTypes = await prisma.taskType.findMany({
      where,
      include: {
        lab: {
          select: { id: true, name: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.json(taskTypes);
  } catch (error) {
    next(error);
  }
});

router.post('/task-types', authorize('LAB_MANAGER', 'ADMIN'), async (req, res, next) => {
  try {
    const { name, description, labId } = req.body;
    const taskType = await prisma.taskType.create({
      data: { name, description, labId }
    });
    res.status(201).json(taskType);
  } catch (error) {
    next(error);
  }
});

export default router;
