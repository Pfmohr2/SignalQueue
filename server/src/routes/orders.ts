import { Router } from 'express';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { createAuditLog } from '../services/auditService';
import { createNotification } from '../services/notificationService';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all orders (filtered by user permissions)
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const {
      status,
      service,
      study,
      project,
      assignedTo,
      myOrdersOnly,
      createdAfter
    } = req.query;

    const where: any = {};

    // Business unit isolation - users only see orders from their labs
    const userLabs = await prisma.labMember.findMany({
      where: { userId: req.user!.id },
      select: { labId: true }
    });

    const labIds = userLabs.map(l => l.labId);

    if (req.user!.role !== 'LAB_GOVERNANCE' && req.user!.role !== 'ADMIN') {
      where.service = {
        labId: { in: labIds }
      };
    }

    if (myOrdersOnly === 'true') {
      where.createdById = req.user!.id;
    }

    if (status) {
      where.status = status;
    }

    if (service) {
      where.serviceId = service;
    }

    if (project) {
      where.projectId = project;
    }

    if (assignedTo) {
      where.assignedToId = assignedTo;
    }

    if (createdAfter) {
      where.createdAt = {
        gte: new Date(createdAfter as string)
      };
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        service: true,
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        assignedTo: {
          select: { id: true, name: true, email: true }
        },
        project: true,
        studyType: true,
        tasks: {
          include: {
            taskType: true,
            assignedTo: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        _count: {
          select: {
            comments: true,
            attachments: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(orders);
  } catch (error) {
    next(error);
  }
});

// Get single order
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        service: {
          include: {
            lab: true,
            customFields: {
              include: {
                options: true
              }
            }
          }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        assignedTo: {
          select: { id: true, name: true, email: true }
        },
        project: true,
        studyType: true,
        tasks: {
          include: {
            taskType: true,
            assignedTo: {
              select: { id: true, name: true, email: true }
            }
          },
          orderBy: { displayOrder: 'asc' }
        },
        customFieldValues: {
          include: {
            field: true
          }
        },
        comments: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          },
          orderBy: { createdAt: 'desc' }
        },
        attachments: {
          orderBy: { uploadedAt: 'desc' }
        },
        subscriptions: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        relationshipsFrom: {
          include: {
            toOrder: {
              select: {
                id: true,
                orderNumber: true,
                status: true
              }
            }
          }
        },
        relationshipsTo: {
          include: {
            fromOrder: {
              select: {
                id: true,
                orderNumber: true,
                status: true
              }
            }
          }
        }
      }
    });

    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
});

// Create new order
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const {
      serviceId,
      projectId,
      studyTypeId,
      tasks,
      customFields,
      relatedOrderId,
      relationshipType
    } = req.body;

    // Generate order number
    const orderCount = await prisma.order.count();
    const orderNumber = `ORD-${String(orderCount + 1).padStart(6, '0')}`;

    // Create order with tasks
    const order = await prisma.order.create({
      data: {
        orderNumber,
        serviceId,
        createdById: req.user!.id,
        projectId,
        studyTypeId,
        tasks: {
          create: tasks?.map((task: any, index: number) => ({
            taskTypeId: task.taskTypeId,
            displayOrder: index,
            required: task.required || false
          })) || []
        },
        customFieldValues: {
          create: customFields?.map((field: any) => ({
            fieldId: field.fieldId,
            value: field.value
          })) || []
        }
      },
      include: {
        service: true,
        tasks: {
          include: {
            taskType: true
          }
        }
      }
    });

    // Create relationship if specified
    if (relatedOrderId) {
      await prisma.orderRelationship.create({
        data: {
          fromOrderId: relatedOrderId,
          toOrderId: order.id,
          relationshipType: relationshipType || 'RELATED'
        }
      });
    }

    // Create audit log
    await createAuditLog({
      orderId: order.id,
      userId: req.user!.id,
      action: 'CREATE',
      entity: 'Order',
      entityId: order.id,
      details: `Order ${orderNumber} created`
    });

    // Create notification
    await createNotification({
      userId: req.user!.id,
      orderId: order.id,
      type: 'ORDER_CREATED',
      title: 'Order Created',
      message: `Order ${orderNumber} has been created`
    });

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

// Update order
router.put('/:id', async (req: AuthRequest, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { createdBy: true }
    });

    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    // Check permissions
    const canModify =
      order.createdById === req.user!.id ||
      req.user!.role === 'LAB_MANAGER' ||
      req.user!.role === 'LAB_GOVERNANCE' ||
      req.user!.role === 'ADMIN';

    if (!canModify) {
      throw new AppError(403, 'Only the order creator or managers can modify orders');
    }

    // Check if order is in modifiable state for regular users
    const modifiableStates = ['WAITING_FOR_SAMPLES', 'SAMPLES_RECEIVED', 'AWAITING_FURTHER_INSTRUCTIONS'];
    const isManager = ['LAB_MANAGER', 'LAB_GOVERNANCE', 'ADMIN'].includes(req.user!.role);

    if (!isManager && !modifiableStates.includes(order.status)) {
      throw new AppError(403, 'Order cannot be modified in its current state');
    }

    const { status, assignedToId, projectId, studyTypeId } = req.body;

    const updatedOrder = await prisma.order.update({
      where: { id: req.params.id },
      data: {
        status,
        assignedToId,
        projectId,
        studyTypeId
      },
      include: {
        service: true,
        tasks: {
          include: {
            taskType: true
          }
        }
      }
    });

    // Create audit log
    await createAuditLog({
      orderId: order.id,
      userId: req.user!.id,
      action: 'UPDATE',
      entity: 'Order',
      entityId: order.id,
      details: `Order ${order.orderNumber} updated`
    });

    // Notify subscribers
    const subscribers = await prisma.orderSubscription.findMany({
      where: { orderId: order.id }
    });

    for (const sub of subscribers) {
      await createNotification({
        userId: sub.userId,
        orderId: order.id,
        type: 'ORDER_MODIFIED',
        title: 'Order Modified',
        message: `Order ${order.orderNumber} has been updated`
      });
    }

    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
});

// Cancel order
router.post('/:id/cancel', async (req: AuthRequest, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id }
    });

    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    if (order.createdById !== req.user!.id) {
      throw new AppError(403, 'Only the order creator can cancel orders');
    }

    const updatedOrder = await prisma.order.update({
      where: { id: req.params.id },
      data: { status: 'CANCELLED' }
    });

    await createAuditLog({
      orderId: order.id,
      userId: req.user!.id,
      action: 'CANCEL',
      entity: 'Order',
      entityId: order.id,
      details: `Order ${order.orderNumber} cancelled`
    });

    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
});

// Duplicate order
router.post('/:id/duplicate', async (req: AuthRequest, res, next) => {
  try {
    const originalOrder = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        tasks: true,
        customFieldValues: true
      }
    });

    if (!originalOrder) {
      throw new AppError(404, 'Order not found');
    }

    const orderCount = await prisma.order.count();
    const orderNumber = `ORD-${String(orderCount + 1).padStart(6, '0')}`;

    const duplicateOrder = await prisma.order.create({
      data: {
        orderNumber,
        serviceId: originalOrder.serviceId,
        createdById: req.user!.id,
        projectId: originalOrder.projectId,
        studyTypeId: originalOrder.studyTypeId,
        tasks: {
          create: originalOrder.tasks
            .filter(t => t.required)
            .map((task, index) => ({
              taskTypeId: task.taskTypeId,
              displayOrder: index,
              required: task.required
            }))
        },
        customFieldValues: {
          create: originalOrder.customFieldValues.map(cv => ({
            fieldId: cv.fieldId,
            value: cv.value
          }))
        }
      },
      include: {
        service: true,
        tasks: {
          include: {
            taskType: true
          }
        }
      }
    });

    // Create relationship
    await prisma.orderRelationship.create({
      data: {
        fromOrderId: originalOrder.id,
        toOrderId: duplicateOrder.id,
        relationshipType: 'DUPLICATE'
      }
    });

    await createAuditLog({
      orderId: duplicateOrder.id,
      userId: req.user!.id,
      action: 'CREATE',
      entity: 'Order',
      entityId: duplicateOrder.id,
      details: `Order ${orderNumber} created as duplicate of ${originalOrder.orderNumber}`
    });

    res.status(201).json(duplicateOrder);
  } catch (error) {
    next(error);
  }
});

// Add comment
router.post('/:id/comments', async (req: AuthRequest, res, next) => {
  try {
    const { content } = req.body;

    const order = await prisma.order.findUnique({
      where: { id: req.params.id }
    });

    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    const comment = await prisma.comment.create({
      data: {
        orderId: req.params.id,
        userId: req.user!.id,
        content
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    await createAuditLog({
      orderId: order.id,
      userId: req.user!.id,
      action: 'COMMENT_ADD',
      entity: 'Comment',
      entityId: comment.id,
      details: 'Comment added'
    });

    // Notify subscribers
    const subscribers = await prisma.orderSubscription.findMany({
      where: { orderId: order.id }
    });

    for (const sub of subscribers) {
      if (sub.userId !== req.user!.id) {
        await createNotification({
          userId: sub.userId,
          orderId: order.id,
          type: 'COMMENT_ADDED',
          title: 'New Comment',
          message: `${req.user!.email} added a comment to order ${order.orderNumber}`
        });
      }
    }

    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
});

// Subscribe to order
router.post('/:id/subscribe', async (req: AuthRequest, res, next) => {
  try {
    const { userId } = req.body;
    const targetUserId = userId || req.user!.id;

    const subscription = await prisma.orderSubscription.create({
      data: {
        orderId: req.params.id,
        userId: targetUserId
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    res.status(201).json(subscription);
  } catch (error) {
    next(error);
  }
});

// Unsubscribe from order
router.delete('/:id/subscribe', async (req: AuthRequest, res, next) => {
  try {
    await prisma.orderSubscription.deleteMany({
      where: {
        orderId: req.params.id,
        userId: req.user!.id
      }
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// Add task to existing order
router.post('/:id/tasks', async (req: AuthRequest, res, next) => {
  try {
    const { taskTypeId, assignedToId } = req.body;

    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { tasks: true }
    });

    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    const maxOrder = Math.max(...order.tasks.map(t => t.displayOrder), -1);

    const task = await prisma.task.create({
      data: {
        orderId: req.params.id,
        taskTypeId,
        assignedToId,
        displayOrder: maxOrder + 1,
        required: false
      },
      include: {
        taskType: true,
        assignedTo: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    await createAuditLog({
      orderId: order.id,
      userId: req.user!.id,
      action: 'TASK_ADD',
      entity: 'Task',
      entityId: task.id,
      details: 'Task added to order'
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

export default router;
