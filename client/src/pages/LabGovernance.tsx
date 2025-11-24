import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Order, Lab } from '../types';

const LabGovernance = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [selectedLab, setSelectedLab] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedLab) {
      loadOrders();
    }
  }, [selectedLab]);

  const loadData = async () => {
    try {
      const [ordersRes, labsRes] = await Promise.all([
        api.get<Order[]>('/orders'),
        api.get<Lab[]>('/labs')
      ]);
      setOrders(ordersRes.data);
      setLabs(labsRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await api.get<Order[]>('/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  const filteredOrders = selectedLab
    ? orders.filter(o => o.service?.labId === selectedLab)
    : orders;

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

  // Calculate stats by lab
  const labStats = labs.map(lab => {
    const labOrders = orders.filter(o => o.service?.labId === lab.id);
    return {
      lab,
      total: labOrders.length,
      pending: labOrders.filter(o =>
        ['WAITING_FOR_SAMPLES', 'SAMPLES_RECEIVED', 'AWAITING_FURTHER_INSTRUCTIONS'].includes(o.status)
      ).length,
      inProgress: labOrders.filter(o => o.status === 'IN_PROGRESS').length,
      completed: labOrders.filter(o => o.status === 'COMPLETED').length
    };
  });

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Lab Governance</h1>
          <p className="mt-2 text-sm text-gray-700">
            Global oversight of all laboratory operations
          </p>
        </div>
      </div>

      {/* Lab Overview */}
      <div className="mt-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Lab Overview</h2>
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {labStats.map((stat) => (
              <li key={stat.lab.id} className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {stat.lab.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      Business Unit: {stat.lab.businessUnit}
                    </p>
                  </div>
                  <div className="flex items-center space-x-8">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">{stat.total}</div>
                      <div className="text-xs text-gray-500">Total</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">{stat.pending}</div>
                      <div className="text-xs text-gray-500">Pending</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-indigo-600">{stat.inProgress}</div>
                      <div className="text-xs text-gray-500">In Progress</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{stat.completed}</div>
                      <div className="text-xs text-gray-500">Completed</div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Filter */}
      <div className="mt-8">
        <label className="block text-sm font-medium text-gray-700">
          Filter by Lab
        </label>
        <select
          value={selectedLab}
          onChange={(e) => setSelectedLab(e.target.value)}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
        >
          <option value="">All Labs</option>
          {labs.map((lab) => (
            <option key={lab.id} value={lab.id}>
              {lab.name}
            </option>
          ))}
        </select>
      </div>

      {/* Orders */}
      <div className="mt-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          {selectedLab
            ? `Orders for ${labs.find(l => l.id === selectedLab)?.name}`
            : 'All Orders'}
        </h2>
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {filteredOrders.length === 0 ? (
              <li className="px-4 py-5 sm:px-6 text-center text-gray-500">
                No orders found
              </li>
            ) : (
              filteredOrders.map((order) => (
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
                            <span>{order.service?.lab?.name}</span>
                            <span className="mx-2">•</span>
                            <span>Created by {order.createdBy?.name}</span>
                            <span className="mx-2">•</span>
                            <span>{new Date(order.createdAt).toLocaleDateString()}</span>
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
      </div>
    </div>
  );
};

export default LabGovernance;
