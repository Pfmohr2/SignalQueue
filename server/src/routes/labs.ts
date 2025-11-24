import { Router } from 'express';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticate);

// Get all labs
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const labs = await prisma.lab.findMany({
      where: { active: true },
      include: {
        _count: {
          select: {
            members: true,
            serviceOfferings: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.json(labs);
  } catch (error) {
    next(error);
  }
});

// Get single lab
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const lab = await prisma.lab.findUnique({
      where: { id: req.params.id },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, role: true }
            }
          }
        },
        serviceOfferings: {
          where: { active: true }
        },
        managers: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    res.json(lab);
  } catch (error) {
    next(error);
  }
});

export default router;
