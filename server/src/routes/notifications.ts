import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from '../services/notificationService';

const router = Router();
router.use(authenticate);

// Get user notifications
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const { unreadOnly } = req.query;
    const notifications = await getUserNotifications(
      req.user!.id,
      unreadOnly === 'true'
    );
    res.json(notifications);
  } catch (error) {
    next(error);
  }
});

// Mark notification as read
router.put('/:id/read', async (req: AuthRequest, res, next) => {
  try {
    const notification = await markNotificationAsRead(req.params.id);
    res.json(notification);
  } catch (error) {
    next(error);
  }
});

// Mark all notifications as read
router.put('/read-all', async (req: AuthRequest, res, next) => {
  try {
    await markAllNotificationsAsRead(req.user!.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
