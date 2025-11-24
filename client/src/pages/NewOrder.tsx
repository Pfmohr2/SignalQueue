import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  ServiceOffering,
  Project,
  StudyType,
  TaskType,
  CustomField
} from '../types';

const NewOrder = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState<ServiceOffering[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [studyTypes, setStudyTypes] = useState<StudyType[]>([]);
  const [taskTypes, setTaskTypes] = useState<TaskType[]>([]);

  const [selectedService, setSelectedService] = useState<ServiceOffering | null>(null);
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedStudyType, setSelectedStudyType] = useState('');
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedService) {
      loadTaskTypes(selectedService.labId);
      // Pre-select required tasks
      const requiredTaskIds = selectedService.requiredTasks
        ?.filter(t => t.required)
        .map(t => t.taskTypeId) || [];
      setSelectedTasks(requiredTaskIds);
    }
  }, [selectedService]);

  const loadData = async () => {
    try {
      const [servicesRes, projectsRes, studyTypesRes] = await Promise.all([
        api.get<ServiceOffering[]>('/services', { params: { availableOnly: true } }),
        api.get<Project[]>('/master-data/projects'),
        api.get<StudyType[]>('/master-data/study-types')
      ]);

      setServices(servicesRes.data);
      setProjects(projectsRes.data);
      setStudyTypes(studyTypesRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
      setError('Failed to load form data');
    } finally {
      setLoading(false);
    }
  };

  const loadTaskTypes = async (labId: string) => {
    try {
      const response = await api.get<TaskType[]>('/master-data/task-types', {
        params: { labId }
      });
      setTaskTypes(response.data);
    } catch (error) {
      console.error('Failed to load task types:', error);
    }
  };

  const handleServiceSelect = async (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    if (service) {
      // Load full service details including custom fields
      const response = await api.get<ServiceOffering>(`/services/${serviceId}`);
      setSelectedService(response.data);
      setCustomFieldValues({});
    } else {
      setSelectedService(null);
    }
  };

  const handleTaskToggle = (taskTypeId: string) => {
    // Check if it's a required task
    const isRequired = selectedService?.requiredTasks?.some(
      t => t.taskTypeId === taskTypeId && t.required
    );

    if (isRequired) return; // Cannot deselect required tasks

    if (selectedTasks.includes(taskTypeId)) {
      setSelectedTasks(selectedTasks.filter(id => id !== taskTypeId));
    } else {
      setSelectedTasks([...selectedTasks, taskTypeId]);
    }
  };

  const handleCustomFieldChange = (fieldId: string, value: string) => {
    setCustomFieldValues({
      ...customFieldValues,
      [fieldId]: value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      // Validate required fields
      if (selectedService?.customFields) {
        for (const field of selectedService.customFields) {
          if (field.required && !customFieldValues[field.id]) {
            throw new Error(`${field.label} is required`);
          }
        }
      }

      const orderData = {
        serviceId: selectedService?.id,
        projectId: selectedProject || undefined,
        studyTypeId: selectedStudyType || undefined,
        tasks: selectedTasks.map(taskTypeId => ({
          taskTypeId,
          required: selectedService?.requiredTasks?.some(
            t => t.taskTypeId === taskTypeId && t.required
          ) || false
        })),
        customFields: Object.entries(customFieldValues).map(([fieldId, value]) => ({
          fieldId,
          value
        }))
      };

      const response = await api.post('/orders', orderData);
      navigate(`/orders/${response.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to create order');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">New Order</h1>
        <p className="mt-2 text-sm text-gray-700">
          Create a new service request
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-white shadow px-4 py-5 sm:rounded-lg sm:p-6">
        {/* Service Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Service <span className="text-red-500">*</span>
          </label>
          <select
            required
            value={selectedService?.id || ''}
            onChange={(e) => handleServiceSelect(e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="">Select a service...</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} ({service.lab?.name})
              </option>
            ))}
          </select>
          {selectedService?.description && (
            <p className="mt-2 text-sm text-gray-500">{selectedService.description}</p>
          )}
        </div>

        {selectedService && (
          <>
            {/* Project */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Project
              </label>
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">Select a project...</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Study Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Study Type
              </label>
              <select
                value={selectedStudyType}
                onChange={(e) => setSelectedStudyType(e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">Select a study type...</option>
                {studyTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Fields */}
            {selectedService.customFields && selectedService.customFields.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Additional Information</h3>
                {selectedService.customFields.map((field) => (
                  <div key={field.id}>
                    <label className="block text-sm font-medium text-gray-700">
                      {field.label}
                      {field.required && <span className="text-red-500"> *</span>}
                    </label>
                    {field.fieldType === 'TEXT' && (
                      <input
                        type="text"
                        required={field.required}
                        value={customFieldValues[field.id] || ''}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    )}
                    {field.fieldType === 'NUMBER' && (
                      <input
                        type="number"
                        required={field.required}
                        value={customFieldValues[field.id] || ''}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    )}
                    {field.fieldType === 'DATE' && (
                      <input
                        type="date"
                        required={field.required}
                        value={customFieldValues[field.id] || ''}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    )}
                    {field.fieldType === 'DROPDOWN' && field.options && (
                      <select
                        required={field.required}
                        value={customFieldValues[field.id] || ''}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                      >
                        <option value="">Select...</option>
                        {field.options.map((option) => (
                          <option key={option.id} value={option.value}>
                            {option.value}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Tasks */}
            {taskTypes.length > 0 && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Tasks</h3>
                <div className="space-y-2">
                  {taskTypes.map((taskType) => {
                    const isRequired = selectedService.requiredTasks?.some(
                      t => t.taskTypeId === taskType.id && t.required
                    );
                    const isSelected = selectedTasks.includes(taskType.id);

                    return (
                      <label
                        key={taskType.id}
                        className="flex items-center p-3 border rounded-md hover:bg-gray-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={isRequired}
                          onChange={() => handleTaskToggle(taskType.id)}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded disabled:opacity-50"
                        />
                        <span className="ml-3 text-sm">
                          {taskType.name}
                          {isRequired && (
                            <span className="ml-2 text-xs text-gray-500">(Required)</span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/request-entry')}
            className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selectedService || submitting}
            className="bg-indigo-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? 'Creating...' : 'Create Order'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewOrder;
