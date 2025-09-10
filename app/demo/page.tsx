'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function DemoPage() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const demoFeatures = {
    dashboard: {
      title: 'Dashboard Principal',
      description: 'Panel de control con métricas en tiempo real',
      image: '📊',
      features: [
        'Métricas de subscripciones activas',
        'Ingresos mensuales recurrentes',
        'Gráficos de crecimiento',
        'Actividad reciente',
        'Accesos rápidos'
      ]
    },
    employees: {
      title: 'Gestión de Empleados',
      description: 'Control completo sobre el acceso de tu equipo',
      image: '👥',
      features: [
        'Crear cuentas de empleados',
        'Asignar permisos personalizados',
        'Control de acceso por roles',
        'Historial de actividad',
        'Gestión de equipos'
      ]
    },
    subscriptions: {
      title: 'Subscripciones',
      description: 'Administra todas las subscripciones desde un solo lugar',
      image: '💳',
      features: [
        'Integración con Stripe',
        'Pagos automáticos',
        'Gestión de planes',
        'Cancelaciones y renovaciones',
        'Historial de pagos'
      ]
    },
    coupons: {
      title: 'Sistema de Cupones',
      description: 'Crea y gestiona cupones de descuento',
      image: '🎟️',
      features: [
        'Compatible con Shopify',
        'Compatible con WooCommerce',
        'Cupones por porcentaje o monto fijo',
        'Control de uso y expiración',
        'Seguimiento de conversiones'
      ]
    },
    branding: {
      title: 'Personalización',
      description: 'Tu marca, tu estilo',
      image: '🎨',
      features: [
        'Logo personalizado',
        'Colores corporativos',
        'Landing pages personalizadas',
        'Emails con tu branding',
        'Dominio personalizado'
      ]
    },
    integrations: {
      title: 'Integraciones',
      description: 'Conecta con las herramientas que ya usas',
      image: '🔌',
      features: [
        'Stripe para pagos',
        'Shopify para e-commerce',
        'WooCommerce para WordPress',
        'SMTP personalizado',
        'Webhooks y API'
      ]
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold text-gray-900">
                Easy Business Subscription
              </Link>
              <span className="ml-3 px-3 py-1 bg-blue-100 text-blue-600 text-sm font-semibold rounded-full">
                DEMO
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                Inicio
              </Link>
              <Link
                href="/auth/register"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Comenzar Ahora
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">
              Explora Todas las Funcionalidades
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Descubre cómo Easy Business Subscription puede transformar tu programa de subscripciones.
              Todo lo que necesitas en una sola plataforma.
            </p>
          </div>
        </div>
      </div>

      {/* Demo Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Características</h3>
              <nav className="space-y-2">
                {Object.entries(demoFeatures).map(([key, feature]) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-colors duration-200 flex items-center ${
                      activeTab === key
                        ? 'bg-blue-50 text-blue-600 font-medium'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className="mr-3 text-xl">{feature.image}</span>
                    <span>{feature.title}</span>
                  </button>
                ))}
              </nav>
            </div>

            {/* CTA Box */}
            <div className="mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
              <h3 className="font-semibold mb-2">¿Listo para empezar?</h3>
              <p className="text-sm text-blue-100 mb-4">
                Crea tu cuenta y comienza a gestionar tus subscripciones hoy mismo.
              </p>
              <Link
                href="/auth/register"
                className="block w-full text-center bg-white text-blue-600 py-2 px-4 rounded-lg font-medium hover:bg-blue-50 transition-colors duration-200"
              >
                Crear Cuenta Gratis
              </Link>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow">
              {/* Feature Header */}
              <div className="border-b px-8 py-6">
                <div className="flex items-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center text-3xl mr-4">
                    {demoFeatures[activeTab].image}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {demoFeatures[activeTab].title}
                    </h2>
                    <p className="text-gray-600 mt-1">
                      {demoFeatures[activeTab].description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature Content */}
              <div className="p-8">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Feature List */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Características Principales</h3>
                    <ul className="space-y-3">
                      {demoFeatures[activeTab].features.map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <svg
                            className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Demo Preview */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Vista Previa</h3>
                    <div className="bg-gray-100 rounded-lg p-6 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-6xl mb-4">{demoFeatures[activeTab].image}</div>
                        <p className="text-gray-600">
                          Interfaz intuitiva y fácil de usar
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Info */}
                <div className="mt-8 bg-blue-50 rounded-lg p-6">
                  <h4 className="font-semibold text-blue-900 mb-2">
                    💡 ¿Sabías que...?
                  </h4>
                  <p className="text-blue-800">
                    {activeTab === 'dashboard' && 'Puedes personalizar completamente tu dashboard para mostrar las métricas más importantes para tu negocio.'}
                    {activeTab === 'employees' && 'Puedes crear roles personalizados con permisos específicos para cada miembro de tu equipo.'}
                    {activeTab === 'subscriptions' && 'Las subscripciones se sincronizan automáticamente con Stripe, sin necesidad de intervención manual.'}
                    {activeTab === 'coupons' && 'Los cupones creados se sincronizan automáticamente con tu tienda Shopify o WooCommerce.'}
                    {activeTab === 'branding' && 'Tu branding se aplica automáticamente a todos los puntos de contacto con el cliente.'}
                    {activeTab === 'integrations' && 'Todas las integraciones se configuran en minutos, sin necesidad de conocimientos técnicos.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Stats Section */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">100%</div>
                <p className="text-gray-600">Personalizable</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">24/7</div>
                <p className="text-gray-600">Soporte Disponible</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">5 min</div>
                <p className="text-gray-600">Setup Completo</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-8 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">
            Comienza tu prueba gratuita hoy
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            No se requiere tarjeta de crédito. Configura tu programa de subscripciones en minutos.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-colors duration-200"
            >
              Crear Cuenta Gratis
            </Link>
            <Link
              href="/auth/login"
              className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors duration-200"
            >
              Ya tengo cuenta
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            © 2024 Easy Business Subscription. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}