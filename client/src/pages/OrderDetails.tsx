import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Order, Comment as OrderComment } from '../types';
import { useAuthStore } from '../store/authStore';

const OrderDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (id) {
      loadOrder();
    }
  }, [id]);

  const loadOrder = async () => {
    try {
      const response = await api.get<Order>(`/orders/${id}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Failed to load order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmittingComment(true);
    try {
      await api.post(`/orders/${id}/comments`, { content: comment });
      setComment('');
      loadOrder(); // Reload to get updated comments
    } catch (error) {
      console.error('Failed to add comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleSubscribe = async () => {
    try {
      await api.post(`/orders/${id}/subscribe`, {});
      loadOrder();
    } catch (error) {
      console.error('Failed to subscribe:', error);
    }
  };

  const handleUnsubscribe = async () => {
    try {
      await api.delete(`/orders/${id}/subscribe`);
      loadOrder();
    } catch (error) {
      console.error('Failed to unsubscribe:', error);
    }
  };

  const handleDuplicate = async () => {
    try {
      const response = await api.post(`/orders/${id}/duplicate`, {});
      navigate(`/orders/${response.data.id}`);
    } catch (error) {
      console.error('Failed to duplicate order:', error);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    try {
      await api.post(`/orders/${id}/cancel`, {});
      loadOrder();
    } catch (error) {
      console.error('Failed to cancel order:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'WAITING_FOR_SAMPLES':
        return 'bg-yellow-100 text-yellow-800';
      case 'SAMPLES_RECEIVED':
        return 'bg-blue-100 text-blue-800';
      case 'IN_PROGRESS':
        return 'bg-indigo-100 text-indigo-800';
      case 'AWAITING_FURTHER_INSTRUCTIONS':
        return 'bg-orange-100 text-orange-800';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatStatus = (status: string) => {
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const canModify = order &&
    (order.createdById === user?.id ||
      ['LAB_MANAGER', 'LAB_GOVERNANCE', 'ADMIN'].includes(user?.role || ''));

  const canCancel = order && order.createdById === user?.id;

  const isSubscribed = order?.subscriptions?.some(s => s.userId === user?.id);

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!order) {
    return <div className="text-center py-12">Order not found</div>;
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{order.orderNumber}</h1>
            <p className="mt-1 text-sm text-gray-500">
              Created by {order.createdBy?.name} on {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={handleDuplicate}
              className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Duplicate
            </button>
            {canCancel && order.status !== 'CANCELLED' && (
              <button
                onClick={handleCancel}
                className="bg-red-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-red-700"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Details */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Order Details</h2>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1">
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {formatStatus(order.status)}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Service</dt>
                <dd className="mt-1 text-sm text-gray-900">{order.service?.name}</dd>
              </div>
              {order.project && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Project</dt>
                  <dd className="mt-1 text-sm text-gray-900">{order.project.name}</dd>
                </div>
              )}
              {order.studyType && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Study Type</dt>
                  <dd className="mt-1 text-sm text-gray-900">{order.studyType.name}</dd>
                </div>
              )}
              {order.assignedTo && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Assigned To</dt>
                  <dd className="mt-1 text-sm text-gray-900">{order.assignedTo.name}</dd>
                </div>
              )}
            </dl>

            {/* Custom Fields */}
            {order.customFieldValues && order.customFieldValues.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Additional Information</h3>
                <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                  {order.customFieldValues.map((cv) => (
                    <div key={cv.id}>
                      <dt className="text-sm font-medium text-gray-500">{cv.field?.label}</dt>
                      <dd className="mt-1 text-sm text-gray-900">{cv.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          {/* Tasks */}
          {order.tasks && order.tasks.length > 0 && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Tasks</h2>
              <ul className="divide-y divide-gray-200">
                {order.tasks.map((task) => (
                  <li key={task.id} className="py-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {task.taskType?.name}
                          {task.required && (
                            <span className="ml-2 text-xs text-gray-500">(Required)</span>
                          )}
                        </p>
                        {task.assignedTo && (
                          <p className="text-sm text-gray-500">
                            Assigned to: {task.assignedTo.name}
                          </p>
                        )}
                      </div>
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          task.status === 'COMPLETED'
                            ? 'bg-green-100 text-green-800'
                            : task.status === 'IN_PROGRESS'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {formatStatus(task.status)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Comments */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Comments</h2>

            {/* Add Comment Form */}
            <form onSubmit={handleAddComment} className="mb-6">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                placeholder="Add a comment..."
                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={!comment.trim() || submittingComment}
                  className="bg-indigo-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {submittingComment ? 'Adding...' : 'Add Comment'}
                </button>
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-4">
              {order.comments && order.comments.length > 0 ? (
                order.comments.map((comment) => (
                  <div key={comment.id} className="border-l-4 border-indigo-500 pl-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">
                        {comment.user?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(comment.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-gray-700">{comment.content}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">No comments yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Actions */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Actions</h2>
            <div className="space-y-3">
              {isSubscribed ? (
                <button
                  onClick={handleUnsubscribe}
                  className="w-full bg-gray-200 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-300"
                >
                  Unsubscribe from Updates
                </button>
              ) : (
                <button
                  onClick={handleSubscribe}
                  className="w-full bg-indigo-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Subscribe to Updates
                </button>
              )}
            </div>
          </div>

          {/* Subscribers */}
          {order.subscriptions && order.subscriptions.length > 0 && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Subscribers</h2>
              <ul className="space-y-2">
                {order.subscriptions.map((sub) => (
                  <li key={sub.id} className="text-sm text-gray-700">
                    {sub.user?.name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Related Orders */}
          {((order.relationshipsFrom && order.relationshipsFrom.length > 0) ||
            (order.relationshipsTo && order.relationshipsTo.length > 0)) && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Related Orders</h2>
              <div className="space-y-2">
                {order.relationshipsFrom?.map((rel: any) => (
                  <div key={rel.id}>
                    <a
                      href={`/orders/${rel.toOrder.id}`}
                      className="text-sm text-indigo-600 hover:text-indigo-500"
                    >
                      {rel.toOrder.orderNumber}
                    </a>
                    <span className="text-xs text-gray-500 ml-2">
                      ({rel.relationshipType.toLowerCase()})
                    </span>
                  </div>
                ))}
                {order.relationshipsTo?.map((rel: any) => (
                  <div key={rel.id}>
                    <a
                      href={`/orders/${rel.fromOrder.id}`}
                      className="text-sm text-indigo-600 hover:text-indigo-500"
                    >
                      {rel.fromOrder.orderNumber}
                    </a>
                    <span className="text-xs text-gray-500 ml-2">
                      ({rel.relationshipType.toLowerCase()})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
