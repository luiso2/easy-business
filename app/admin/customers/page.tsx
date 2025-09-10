'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { AppleModal } from '@/components/ui/AppleModal';
import { 
  Table, 
  TableHeader, 
  TableBody, 
  TableHead, 
  TableRow, 
  TableCell 
} from '@/components/ui/Table';
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Mail, 
  Phone,
  CreditCard,
  Search,
  Filter,
  Download,
  UserCheck,
  TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  stripe_customer_id?: string;
  shopify_customer_id?: string;
  woocommerce_customer_id?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: '',
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/customers');
      if (response.ok) {
        const data = await response.json();
        setCustomers(data.data || []);
      } else {
        toast.error('Error al cargar clientes');
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast.error('Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCustomer),
      });

      if (response.ok) {
        toast.success('Cliente creado exitosamente');
        setShowCreateModal(false);
        setNewCustomer({ name: '', email: '', phone: '' });
        fetchCustomers();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Error al crear cliente');
      }
    } catch (error) {
      console.error('Error creating customer:', error);
      toast.error('Error al crear cliente');
    }
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    
    try {
      const response = await fetch(`/api/customers/${selectedCustomer.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(selectedCustomer),
      });

      if (response.ok) {
        toast.success('Cliente actualizado exitosamente');
        setShowEditModal(false);
        setSelectedCustomer(null);
        fetchCustomers();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Error al actualizar cliente');
      }
    } catch (error) {
      console.error('Error updating customer:', error);
      toast.error('Error al actualizar cliente');
    }
  };

  const handleDeleteCustomer = async (customerId: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      const response = await fetch(`/api/customers/${customerId}`, {
        method: 'DELETE',
        credentials: 'same-origin', // Include cookies for authentication
      });

      if (response.ok) {
        toast.success('Cliente eliminado exitosamente');
        // Remove the customer from the local state immediately for better UX
        setCustomers(customers.filter(c => c.id !== customerId));
      } else {
        const data = await response.json();
        toast.error(data.error || 'Error al eliminar cliente');
      }
    } catch (error) {
      console.error('Error deleting customer:', error);
      toast.error('Error al eliminar cliente');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.phone?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="bg-white rounded-lg p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-black">Customers</h1>
          <p className="text-black mt-1">Manage your customer base</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} icon={<Plus size={20} />}>
          Add Customer
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-black">Total Customers</p>
                <p className="text-2xl font-bold">{customers.length}</p>
              </div>
              <Users className="text-blue-500" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-black">Active</p>
                <p className="text-2xl font-bold">
                  {customers.filter(c => c.is_active).length}
                </p>
              </div>
              <UserCheck className="text-green-500" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-black">With Stripe</p>
                <p className="text-2xl font-bold">
                  {customers.filter(c => c.stripe_customer_id).length}
                </p>
              </div>
              <CreditCard className="text-purple-500" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-black">New (30d)</p>
                <p className="text-2xl font-bold">
                  {customers.filter(c => {
                    const created = new Date(c.created_at);
                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                    return created > thirtyDaysAgo;
                  }).length}
                </p>
              </div>
              <TrendingUp className="text-orange-500" size={32} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle>Customer List</CardTitle>
              <CardDescription>All your registered customers</CardDescription>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black" size={18} />
                <input
                  type="text"
                  placeholder="Search customers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <Button variant="outline" size="md" icon={<Filter size={18} />}>
                Filters
              </Button>
              <Button variant="outline" size="md" icon={<Download size={18} />}>
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="mx-auto text-black mb-4" size={48} />
              <h3 className="text-lg font-medium text-black mb-2">No customers</h3>
              <p className="text-black mb-4">
                {searchQuery 
                  ? 'No customers found with that search criteria.'
                  : 'You haven\'t added any customers yet.'}
              </p>
              {!searchQuery && (
                <Button onClick={() => setShowCreateModal(true)} icon={<Plus size={20} />}>
                  Add First Customer
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Integrations</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-medium">
                              {customer.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-black">{customer.name}</p>
                            <p className="text-sm text-black">{customer.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-black">
                            <Mail size={14} />
                            {customer.email}
                          </div>
                          {customer.phone && (
                            <div className="flex items-center gap-2 text-sm text-black">
                              <Phone size={14} />
                              {customer.phone}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {customer.stripe_customer_id && (
                            <Badge variant="primary" size="sm">Stripe</Badge>
                          )}
                          {customer.shopify_customer_id && (
                            <Badge variant="success" size="sm">Shopify</Badge>
                          )}
                          {customer.woocommerce_customer_id && (
                            <Badge variant="info" size="sm">WooCommerce</Badge>
                          )}
                          {!customer.stripe_customer_id && !customer.shopify_customer_id && !customer.woocommerce_customer_id && (
                            <Badge variant="default" size="sm">No integration</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={customer.is_active ? 'success' : 'danger'}>
                          {customer.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-black">
                        {formatDate(customer.created_at)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setShowEditModal(true);
                            }}
                          >
                            <Edit size={16} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteCustomer(customer.id)}
                          >
                            <Trash2 size={16} className="text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Customer Modal */}
      <AppleModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Add New Customer"
        subtitle="Register a new customer in your system"
        size="md"
      >
        <form onSubmit={handleCreateCustomer} className="space-y-5">
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              required
              value={newCustomer.name}
              onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
              placeholder="John Smith"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={newCustomer.email}
              onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
              placeholder="john@example.com"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Phone
            </label>
            <input
              type="tel"
              value={newCustomer.phone}
              onChange={(e) => {
                // Limit to 15 digits (international phone number max length)
                const value = e.target.value.replace(/\D/g, ''); // Remove non-digits
                if (value.length <= 15) {
                  setNewCustomer({ ...newCustomer, phone: e.target.value });
                }
              }}
              placeholder="+1 234 567 8900"
              maxLength={20}
              pattern="[\+]?[0-9\s\-\(\)]+"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
            />
            <p className="text-xs text-gray-500 mt-1">Optional. Maximum 15 digits.</p>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Create Customer
            </button>
          </div>
        </form>
      </AppleModal>

      {/* Edit Customer Modal */}
      <AppleModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedCustomer(null);
        }}
        title="Edit Customer"
        subtitle="Update customer information"
        size="md"
      >
        {selectedCustomer && (
          <form onSubmit={handleUpdateCustomer} className="space-y-5">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Nombre Completo
              </label>
              <input
                type="text"
                required
                value={selectedCustomer.name}
                onChange={(e) => setSelectedCustomer({ ...selectedCustomer, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Correo Electrónico
              </label>
              <input
                type="email"
                required
                value={selectedCustomer.email}
                onChange={(e) => setSelectedCustomer({ ...selectedCustomer, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Teléfono
              </label>
              <input
                type="tel"
                value={selectedCustomer.phone || ''}
                onChange={(e) => {
                  // Limit to 15 digits (international phone number max length)
                  const value = e.target.value.replace(/\D/g, ''); // Remove non-digits
                  if (value.length <= 15) {
                    setSelectedCustomer({ ...selectedCustomer, phone: e.target.value });
                  }
                }}
                maxLength={20}
                pattern="[\+]?[0-9\s\-\(\)]+"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
              />
              <p className="text-xs text-gray-500 mt-1">Optional. Maximum 15 digits.</p>
            </div>

            <div>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  checked={selectedCustomer.is_active}
                  onChange={(e) => setSelectedCustomer({ ...selectedCustomer, is_active: e.target.checked })}
                />
                <span className="ml-2 text-sm text-gray-700">Active customer</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedCustomer(null);
                }}
                className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </AppleModal>
    </div>
  );
}