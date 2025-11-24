import { Router } from 'express';
import prisma from '../utils/prisma';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();
router.use(authenticate);

// Get all available service offerings
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const { labId, availableOnly } = req.query;

    const where: any = {
      active: true
    };

    if (availableOnly === 'true') {
      where.availableInRequestEntry = true;
    }

    if (labId) {
      where.labId = labId;
    }

    const services = await prisma.serviceOffering.findMany({
      where,
      include: {
        lab: true,
        customFields: {
          include: {
            options: true
          },
          orderBy: { displayOrder: 'asc' }
        },
        requiredTasks: {
          include: {
            taskType: true
          },
          orderBy: { displayOrder: 'asc' }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.json(services);
  } catch (error) {
    next(error);
  }
});

// Get single service
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const service = await prisma.serviceOffering.findUnique({
      where: { id: req.params.id },
      include: {
        lab: true,
        customFields: {
          include: {
            options: true
          },
          orderBy: { displayOrder: 'asc' }
        },
        requiredTasks: {
          include: {
            taskType: true
          },
          orderBy: { displayOrder: 'asc' }
        }
      }
    });

    if (!service) {
      throw new AppError(404, 'Service offering not found');
    }

    res.json(service);
  } catch (error) {
    next(error);
  }
});

// Create service offering (Lab Manager only)
router.post('/', authorize('LAB_MANAGER', 'ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const {
      name,
      description,
      labId,
      availableInRequestEntry,
      customFields,
      requiredTasks
    } = req.body;

    const service = await prisma.serviceOffering.create({
      data: {
        name,
        description,
        labId,
        availableInRequestEntry: availableInRequestEntry ?? true,
        customFields: {
          create: customFields?.map((field: any, index: number) => ({
            label: field.label,
            fieldType: field.fieldType,
            required: field.required || false,
            displayOrder: index,
            options: field.options ? {
              create: field.options.map((opt: string, optIndex: number) => ({
                value: opt,
                displayOrder: optIndex
              }))
            } : undefined
          })) || []
        },
        requiredTasks: {
          create: requiredTasks?.map((task: any, index: number) => ({
            taskTypeId: task.taskTypeId,
            required: task.required ?? true,
            displayOrder: index
          })) || []
        }
      },
      include: {
        lab: true,
        customFields: {
          include: {
            options: true
          }
        },
        requiredTasks: {
          include: {
            taskType: true
          }
        }
      }
    });

    res.status(201).json(service);
  } catch (error) {
    next(error);
  }
});

// Update service offering
router.put('/:id', authorize('LAB_MANAGER', 'ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const {
      name,
      description,
      availableInRequestEntry,
      active
    } = req.body;

    const service = await prisma.serviceOffering.update({
      where: { id: req.params.id },
      data: {
        name,
        description,
        availableInRequestEntry,
        active
      },
      include: {
        lab: true,
        customFields: {
          include: {
            options: true
          }
        },
        requiredTasks: {
          include: {
            taskType: true
          }
        }
      }
    });

    res.json(service);
  } catch (error) {
    next(error);
  }
});

export default router;
