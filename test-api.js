// Simple API test script
const axios = require('axios');

const API_BASE = 'http://localhost:3002/api';

async function testAPI() {
  console.log('🚀 Iniciando pruebas de API...\n');

  try {
    // Test 1: Check server is running
    console.log('1. Verificando servidor...');
    try {
      const response = await axios.get(`${API_BASE}/auth/me`);
      console.log('   ❌ No debería estar autenticado');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('   ✅ Servidor corriendo, autenticación requerida');
      } else {
        throw error;
      }
    }

    // Test 2: Register new business
    console.log('\n2. Registrando nuevo negocio...');
    const businessData = {
      name: 'Juan Pérez',
      email: 'juan@ejemplo.com',
      password: '123456',
      businessName: 'La Mattress Test',
      businessEmail: 'info@lamattresstest.com',
      businessPhone: '+1234567890',
      businessWebsite: 'https://lamattresstest.com'
    };

    try {
      const registerResponse = await axios.post(`${API_BASE}/auth/register`, businessData);
      console.log('   ✅ Negocio registrado exitosamente');
      console.log(`   📧 Usuario: ${registerResponse.data.data.user.email}`);
      console.log(`   🏢 Negocio: ${registerResponse.data.data.business.name}`);
    } catch (error) {
      if (error.response && error.response.status === 400 && error.response.data.error?.includes('already exists')) {
        console.log('   ⚠️  Usuario ya existe - continuando con login...');
      } else {
        throw error;
      }
    }

    // Test 3: Login
    console.log('\n3. Iniciando sesión...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: businessData.email,
      password: businessData.password
    });

    const authToken = loginResponse.data.data.token;
    console.log('   ✅ Login exitoso');
    console.log(`   👤 Usuario: ${loginResponse.data.data.user.name}`);
    console.log(`   🔑 Token obtenido: ${authToken.substring(0, 20)}...`);

    // Test 4: Get user profile
    console.log('\n4. Obteniendo perfil de usuario...');
    const profileResponse = await axios.get(`${API_BASE}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('   ✅ Perfil obtenido exitosamente');
    console.log(`   👤 Usuario: ${profileResponse.data.data.user.name}`);
    console.log(`   🏢 Negocio: ${profileResponse.data.data.business.name}`);
    console.log(`   🎨 Color primario: ${profileResponse.data.data.business.primaryColor}`);

    // Test 5: Get employees
    console.log('\n5. Obteniendo empleados...');
    const employeesResponse = await axios.get(`${API_BASE}/employees`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('   ✅ Lista de empleados obtenida');
    console.log(`   👥 Total empleados: ${employeesResponse.data.data.length}`);

    // Test 6: Create employee
    console.log('\n6. Creando empleado...');
    try {
      const employeeData = {
        name: 'Ana García',
        email: 'ana@lamattresstest.com',
        password: 'password123',
        permissions: ['manage_coupons', 'view_subscriptions']
      };

      const createEmployeeResponse = await axios.post(`${API_BASE}/employees`, employeeData, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      console.log('   ✅ Empleado creado exitosamente');
      console.log(`   👤 Empleado: ${createEmployeeResponse.data.data.name}`);
      console.log(`   📧 Email: ${createEmployeeResponse.data.data.email}`);
      console.log(`   🔑 Permisos: ${createEmployeeResponse.data.data.permissions.join(', ')}`);
    } catch (error) {
      if (error.response && error.response.status === 400 && error.response.data.error?.includes('already exists')) {
        console.log('   ⚠️  Empleado ya existe');
      } else {
        throw error;
      }
    }

    console.log('\n🎉 ¡Todas las pruebas completadas exitosamente!');
    console.log('\n📊 Resumen:');
    console.log('   ✅ Servidor funcionando');
    console.log('   ✅ Registro de negocio');
    console.log('   ✅ Autenticación');
    console.log('   ✅ Autorización');
    console.log('   ✅ Gestión de empleados');
    console.log('   ✅ Base de datos conectada');
    
    console.log('\n🌐 Accede a la aplicación en: http://localhost:3002');

  } catch (error) {
    console.error('\n❌ Error en pruebas:', error.response?.data || error.message);
    process.exit(1);
  }
}

// Run tests
testAPI();