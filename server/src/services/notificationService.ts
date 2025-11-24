import prisma from '../utils/prisma';
import { NotificationType } from '@prisma/client';

interface NotificationData {
  userId: string;
  orderId?: string;
  type: NotificationType;
  title: string;
  message: string;
}

export const createNotification = async (data: NotificationData) => {
  return await prisma.notification.create({
    data
  });
};

export const getUserNotifications = async (userId: string, unreadOnly = false) => {
  return await prisma.notification.findMany({
    where: {
      userId,
      ...(unreadOnly ? { read: false } : {})
    },
    include: {
      order: {
        select: {
          id: true,
          orderNumber: true
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 50
  });
};

export const markNotificationAsRead = async (notificationId: string) => {
  return await prisma.notification.update({
    where: { id: notificationId },
    data: { read: true }
  });
};

export const markAllNotificationsAsRead = async (userId: string) => {
  return await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true }
  });
};
