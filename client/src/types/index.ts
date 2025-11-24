export type UserRole = 'USER' | 'LAB_MANAGER' | 'LAB_GOVERNANCE' | 'ADMIN';

export type OrderStatus =
  | 'WAITING_FOR_SAMPLES'
  | 'SAMPLES_RECEIVED'
  | 'IN_PROGRESS'
  | 'AWAITING_FURTHER_INSTRUCTIONS'
  | 'COMPLETED'
  | 'CANCELLED';

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type CustomFieldType = 'TEXT' | 'NUMBER' | 'DATE' | 'DATETIME' | 'DROPDOWN';

export type NotificationType =
  | 'ORDER_CREATED'
  | 'ORDER_MODIFIED'
  | 'ORDER_ASSIGNED'
  | 'COMMENT_ADDED'
  | 'FILE_ADDED'
  | 'STATUS_CHANGED'
  | 'TASK_ASSIGNED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  labs?: Lab[];
}

export interface Lab {
  id: string;
  name: string;
  businessUnit: string;
  active: boolean;
}

export interface ServiceOffering {
  id: string;
  name: string;
  description?: string;
  labId: string;
  lab?: Lab;
  availableInRequestEntry: boolean;
  active: boolean;
  customFields?: CustomField[];
  requiredTasks?: ServiceTaskTemplate[];
}

export interface CustomField {
  id: string;
  serviceId: string;
  label: string;
  fieldType: CustomFieldType;
  required: boolean;
  displayOrder: number;
  options?: CustomFieldOption[];
}

export interface CustomFieldOption {
  id: string;
  fieldId: string;
  value: string;
  displayOrder: number;
}

export interface ServiceTaskTemplate {
  id: string;
  serviceId: string;
  taskTypeId: string;
  taskType?: TaskType;
  required: boolean;
  displayOrder: number;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  active: boolean;
}

export interface StudyType {
  id: string;
  name: string;
  active: boolean;
}

export interface TaskType {
  id: string;
  name: string;
  description?: string;
  labId?: string;
  lab?: Lab;
  active: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  serviceId: string;
  service?: ServiceOffering;
  createdById: string;
  createdBy?: User;
  assignedToId?: string;
  assignedTo?: User;
  projectId?: string;
  project?: Project;
  studyTypeId?: string;
  studyType?: StudyType;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  tasks?: Task[];
  customFieldValues?: OrderCustomFieldValue[];
  comments?: Comment[];
  attachments?: Attachment[];
  subscriptions?: OrderSubscription[];
  _count?: {
    comments: number;
    attachments: number;
  };
}

export interface Task {
  id: string;
  orderId: string;
  taskTypeId: string;
  taskType?: TaskType;
  assignedToId?: string;
  assignedTo?: User;
  displayOrder: number;
  required: boolean;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrderCustomFieldValue {
  id: string;
  orderId: string;
  fieldId: string;
  field?: CustomField;
  value: string;
  actualValue?: string;
}

export interface Comment {
  id: string;
  orderId: string;
  userId: string;
  user?: User;
  content: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  orderId: string;
  filename: string;
  filepath: string;
  filesize: number;
  mimetype: string;
  uploadedAt: string;
}

export interface OrderSubscription {
  id: string;
  orderId: string;
  userId: string;
  user?: User;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  orderId?: string;
  order?: {
    id: string;
    orderNumber: string;
  };
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
