import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Order, ServiceOffering } from '../types';

const RequestManager = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [services, setServices] = useState<ServiceOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'services'>('orders');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ordersRes, servicesRes] = await Promise.all([
        api.get<Order[]>('/orders'),
        api.get<ServiceOffering[]>('/services')
      ]);
      setOrders(ordersRes.data);
      setServices(servicesRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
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

  const stats = {
    totalOrders: orders.length,
    pendingReview: orders.filter(o => o.status === 'WAITING_FOR_SAMPLES' || o.status === 'SAMPLES_RECEIVED').length,
    inProgress: orders.filter(o => o.status === 'IN_PROGRESS').length,
    totalServices: services.length,
    activeServices: services.filter(s => s.active).length
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Request Manager</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage service offerings and fulfill orders
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="text-3xl font-bold text-gray-900">{stats.totalOrders}</div>
            <div className="text-sm font-medium text-gray-500">Total Orders</div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="text-3xl font-bold text-yellow-600">{stats.pendingReview}</div>
            <div className="text-sm font-medium text-gray-500">Pending Review</div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="text-3xl font-bold text-indigo-600">{stats.inProgress}</div>
            <div className="text-sm font-medium text-gray-500">In Progress</div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="text-3xl font-bold text-gray-900">{stats.totalServices}</div>
            <div className="text-sm font-medium text-gray-500">Total Services</div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="text-3xl font-bold text-green-600">{stats.activeServices}</div>
            <div className="text-sm font-medium text-gray-500">Active Services</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('orders')}
              className={`${
                activeTab === 'orders'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveTab('services')}
              className={`${
                activeTab === 'services'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Service Offerings
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="mt-6">
        {activeTab === 'orders' ? (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {orders.length === 0 ? (
                <li className="px-4 py-5 sm:px-6 text-center text-gray-500">
                  No orders found
                </li>
              ) : (
                orders.map((order) => (
                  <li key={order.id}>
                    <Link
                      to={`/orders/${order.id}`}
                      className="block hover:bg-gray-50 px-4 py-4 sm:px-6"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-indigo-600 truncate">
                              {order.orderNumber}
                            </p>
                            <div className="ml-2 flex-shrink-0">
                              <span
                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                                  order.status
                                )}`}
                              >
                                {formatStatus(order.status)}
                              </span>
                            </div>
                          </div>
                          <div className="mt-2">
                            <div className="flex items-center text-sm text-gray-500">
                              <span className="font-medium">{order.service?.name}</span>
                              <span className="mx-2">•</span>
                              <span>Created by {order.createdBy?.name}</span>
                              {order.assignedTo && (
                                <>
                                  <span className="mx-2">•</span>
                                  <span>Assigned to {order.assignedTo.name}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {services.length === 0 ? (
                <li className="px-4 py-5 sm:px-6 text-center text-gray-500">
                  No service offerings found
                </li>
              ) : (
                services.map((service) => (
                  <li key={service.id} className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {service.name}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {service.lab?.name}
                          {service.description && ` • ${service.description}`}
                        </p>
                        <div className="mt-2 flex items-center space-x-4">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              service.active
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {service.active ? 'Active' : 'Inactive'}
                          </span>
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              service.availableInRequestEntry
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {service.availableInRequestEntry ? 'Available' : 'Not Available'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestManager;
