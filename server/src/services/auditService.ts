import prisma from '../utils/prisma';

interface AuditLogData {
  orderId?: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
}

export const createAuditLog = async (data: AuditLogData) => {
  return await prisma.auditLog.create({
    data
  });
};

export const getOrderHistory = async (orderId: string) => {
  return await prisma.auditLog.findMany({
    where: { orderId },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
};
