'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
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
  Calendar, 
  Shield,
  Search,
  Filter,
  Download
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    password: '',
    permissions: [] as string[],
  });

  const availablePermissions = [
    { value: 'manage_coupons', label: 'Gestionar cupones' },
    { value: 'view_subscriptions', label: 'Ver suscripciones' },
    { value: 'manage_customers', label: 'Gestionar clientes' },
    { value: 'view_reports', label: 'Ver reportes' },
    { value: 'manage_products', label: 'Gestionar productos' },
    { value: 'manage_settings', label: 'Configurar sistema' }
  ];

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await fetch('/api/employees');
      if (response.ok) {
        const data = await response.json();
        setEmployees(data.data || []);
      } else {
        toast.error('Error al cargar empleados');
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      toast.error('Error al cargar empleados');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newEmployee),
      });

      if (response.ok) {
        toast.success('Empleado creado exitosamente');
        setShowCreateModal(false);
        setNewEmployee({ name: '', email: '', password: '', permissions: [] });
        fetchEmployees();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Error al crear empleado');
      }
    } catch (error) {
      console.error('Error creating employee:', error);
      toast.error('Error al crear empleado');
    }
  };

  const handleDeleteEmployee = async (employeeId: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este empleado?')) {
      return;
    }

    try {
      const response = await fetch(`/api/employees/${employeeId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Empleado eliminado exitosamente');
        fetchEmployees();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Error al eliminar empleado');
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast.error('Error al eliminar empleado');
    }
  };

  const handleTogglePermission = (permission: string) => {
    setNewEmployee(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission]
    }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredEmployees = employees.filter(employee =>
    employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchQuery.toLowerCase())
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
          <h1 className="text-3xl font-bold text-black">Empleados</h1>
          <p className="text-black mt-1">Gestiona el acceso de tu equipo</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} icon={<Plus size={20} />}>
          Agregar Empleado
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-black">Total Empleados</p>
                <p className="text-2xl font-bold">{employees.length}</p>
              </div>
              <Users className="text-blue-500" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-black">Activos</p>
                <p className="text-2xl font-bold">
                  {employees.filter(e => e.isActive).length}
                </p>
              </div>
              <Shield className="text-green-500" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-black">Super Admins</p>
                <p className="text-2xl font-bold">
                  {employees.filter(e => e.role === 'super_admin').length}
                </p>
              </div>
              <Shield className="text-purple-500" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-black">Nuevos (30d)</p>
                <p className="text-2xl font-bold">
                  {employees.filter(e => {
                    const created = new Date(e.createdAt);
                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                    return created > thirtyDaysAgo;
                  }).length}
                </p>
              </div>
              <Calendar className="text-orange-500" size={32} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employees Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle>Lista de Empleados</CardTitle>
              <CardDescription>Todos los empleados con acceso al sistema</CardDescription>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black" size={18} />
                <input
                  type="text"
                  placeholder="Buscar empleados..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <Button variant="outline" size="md" icon={<Filter size={18} />}>
                Filtros
              </Button>
              <Button variant="outline" size="md" icon={<Download size={18} />}>
                Exportar
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredEmployees.length === 0 ? (
            <div className="text-center py-12">
              <Users className="mx-auto text-black mb-4" size={48} />
              <h3 className="text-lg font-medium text-black mb-2">Sin empleados</h3>
              <p className="text-black mb-4">
                {searchQuery 
                  ? 'No se encontraron empleados con ese criterio de búsqueda.'
                  : 'Aún no has agregado empleados a tu negocio.'}
              </p>
              {!searchQuery && (
                <Button onClick={() => setShowCreateModal(true)} icon={<Plus size={20} />}>
                  Agregar Primer Empleado
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Empleado</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Permisos</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Último Acceso</TableHead>
                    <TableHead>Creado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-medium">
                              {employee.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-black">{employee.name}</p>
                            <p className="text-sm text-black">{employee.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={employee.role === 'super_admin' ? 'primary' : 'secondary'}>
                          {employee.role === 'super_admin' ? 'Super Admin' : 'Empleado'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {employee.permissions.slice(0, 2).map((permission) => (
                            <Badge key={permission} variant="default" size="sm">
                              {permission}
                            </Badge>
                          ))}
                          {employee.permissions.length > 2 && (
                            <Badge variant="default" size="sm">
                              +{employee.permissions.length - 2} más
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={employee.isActive ? 'success' : 'danger'}>
                          {employee.isActive ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-black">
                        {employee.lastLoginAt ? formatDate(employee.lastLoginAt) : 'Nunca'}
                      </TableCell>
                      <TableCell className="text-sm text-black">
                        {formatDate(employee.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedEmployee(employee);
                              setShowEditModal(true);
                            }}
                          >
                            <Edit size={16} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteEmployee(employee.id)}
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

      {/* Create Employee Modal */}
      <AppleModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Agregar Nuevo Empleado"
        subtitle="Crea una cuenta para un nuevo miembro del equipo"
        size="md"
      >
        <form onSubmit={handleCreateEmployee} className="space-y-5">
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Nombre Completo
            </label>
            <input
              type="text"
              required
              value={newEmployee.name}
              onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
              placeholder="Juan Pérez"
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
              value={newEmployee.email}
              onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
              placeholder="juan@empresa.com"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
            />
            <p className="text-xs text-gray-500 mt-1">Se enviará un email de bienvenida a esta dirección</p>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Contraseña Temporal
            </label>
            <input
              type="password"
              required
              value={newEmployee.password}
              onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
            />
            <p className="text-xs text-gray-500 mt-1">Mínimo 8 caracteres. El empleado deberá cambiarla en su primer acceso.</p>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Permisos
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-white">
              {availablePermissions.map((permission) => (
                <label key={permission.value} className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded">
                  <input
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    checked={newEmployee.permissions.includes(permission.value)}
                    onChange={() => handleTogglePermission(permission.value)}
                  />
                  <span className="ml-3 text-sm text-gray-700">{permission.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Crear Empleado
            </button>
          </div>
        </form>
      </AppleModal>
    </div>
  );
}