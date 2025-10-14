'use client';

import { useState } from 'react';

interface Category {
  id: number;
  name: string;
}

interface Service {
  id: number;
  title: string;
  description: string | null;
  base_price: number | null;
  price_unit: string;
  is_active: boolean;
  created_at: string;
  categories: Category;
}

interface MyServicesClientProps {
  services: Service[];
  categories: Category[];
  showCreateForm: boolean;
  preSelectedCategoryId?: string;
}

export function MyServicesClient({
  services,
  categories,
  showCreateForm,
  preSelectedCategoryId,
}: MyServicesClientProps) {
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(showCreateForm);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [servicesList, setServicesList] = useState(services);

  const handleCreateService = async (formData: FormData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.get('title'),
          category_id: formData.get('category_id'),
          description: formData.get('description'),
          base_price: formData.get('base_price'),
          price_unit: formData.get('price_unit'),
        }),
      });

      const result = await response.json();
      if (result.ok) {
        // API sometimes returns the created row under `data` or under `service`.
        const created = result.data ?? result.service ?? null;
        if (created) {
          // Ensure the created service has a `categories` nested object so the UI can show the name
          const category = categories.find((c) => String(c.id) === String(created.category_id));
          const enriched = { ...created, categories: category ? { id: category.id, name: category.name } : { id: created.category_id, name: '' } };
          // Add to local state so it appears immediately
          setServicesList((prev) => [enriched as any, ...prev]);
          setIsCreateFormOpen(false);
          // notify other tabs/pages to reload lists
          try {
            if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
              const bc = new BroadcastChannel('services');
              bc.postMessage({ type: 'service-created', id: enriched.id });
              bc.close();
            }
          } catch (e) {
            // ignore
          }
        } else {
          // Fallback: reload current page to pick up new service (server state)
          window.location.reload();
        }
      } else {
        alert('Error creating service: ' + (result.error ?? 'Unknown error'));
      }
    } catch (error) {
      console.error('Error creating service:', error);
      alert('Error creating service. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateService = async (formData: FormData) => {
    if (!editingService) return;
    
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/services', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: editingService.id,
          title: formData.get('title'),
          category_id: formData.get('category_id'),
          description: formData.get('description'),
          base_price: formData.get('base_price'),
          price_unit: formData.get('price_unit'),
          is_active: formData.get('is_active') === 'on',
        }),
      });

      const result = await response.json();
      if (result.ok && result.data) {
        // Update the service in local state
        setServicesList((prev) => prev.map(s => (s.id === result.data.id ? result.data : s)));
        setEditingService(null);
      } else {
        alert('Error updating service: ' + result.error);
      }
    } catch (error) {
      console.error('Error updating service:', error);
      alert('Error updating service. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteService = async (serviceId: number) => {
    if (!confirm('Are you sure you want to delete this service?')) {
      return;
    }

    try {
      const response = await fetch('/api/services', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: serviceId }),
      });

      const result = await response.json();
      if (result.ok) {
        // Remove the service from the list
        setServicesList((prev) => prev.filter(s => s.id !== serviceId));
      } else {
        alert('Error deleting service: ' + result.error);
      }
    } catch (error) {
      console.error('Error deleting service:', error);
      alert('Error deleting service. Please try again.');
    }
  };

  const ServiceForm = ({ service, onSubmit, onCancel }: {
    service?: Service;
    onSubmit: (formData: FormData) => void;
    onCancel: () => void;
  }) => (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {service ? 'Edit Service' : 'Create New Service'}
      </h3>
      <form action={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            defaultValue={service?.title || ''}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 mb-1">
            Category *
          </label>
          <select
            id="category_id"
            name="category_id"
            defaultValue={service?.categories.id || preSelectedCategoryId || ''}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={service?.description || ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="base_price" className="block text-sm font-medium text-gray-700 mb-1">
              Base Price
            </label>
            <input
              type="number"
              id="base_price"
              name="base_price"
              defaultValue={service?.base_price || ''}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="price_unit" className="block text-sm font-medium text-gray-700 mb-1">
              Price Unit
            </label>
            <select
              id="price_unit"
              name="price_unit"
              defaultValue={service?.price_unit || 'event'}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="event">Per Event</option>
              <option value="hour">Per Hour</option>
              <option value="package">Per Package</option>
            </select>
          </div>
        </div>

        {service && (
          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_active"
              name="is_active"
              defaultChecked={service.is_active}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
              Active
            </label>
          </div>
        )}

        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors duration-200"
          >
            {isSubmitting ? 'Saving...' : (service ? 'Update Service' : 'Create Service')}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors duration-200"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <div>
      {isCreateFormOpen && (
        <ServiceForm
          onSubmit={handleCreateService}
          onCancel={() => setIsCreateFormOpen(false)}
        />
      )}

      {editingService && (
        <ServiceForm
          service={editingService}
          onSubmit={handleUpdateService}
          onCancel={() => setEditingService(null)}
        />
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Your Services ({servicesList.length})
          </h2>
        </div>

        {servicesList.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {servicesList.map((service) => (
                  <tr key={service.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {service.title}
                        </div>
                        {service.description && (
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {service.description}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {service.categories.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {service.base_price ? (
                        <span>
                          ${service.base_price} / {service.price_unit}
                        </span>
                      ) : (
                        <span className="text-gray-400">Not set</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          service.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {service.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => setEditingService(service)}
                        className="text-blue-600 hover:text-blue-900 transition-colors duration-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteService(service.id)}
                        className="text-red-600 hover:text-red-900 transition-colors duration-200"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-8 text-center">
            <p className="text-gray-500 mb-4">You haven't created any services yet.</p>
            <button
              onClick={() => setIsCreateFormOpen(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
            >
              Create Your First Service
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
