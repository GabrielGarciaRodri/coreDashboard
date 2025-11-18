import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, LogOut, Trash2, Smartphone, Lock, User, Menu, X, ChevronRight, Settings } from 'lucide-react';

function App() {
  const [currentView, setCurrentView] = useState('login');
  const [activeTab, setActiveTab] = useState('login');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Auth State
  const [auth, setAuth] = useState(null);
  const [tokens, setTokens] = useState(null);
  const [devices, setDevices] = useState([]);

  // Form States
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '', appId: '67b6340f093965e67c950e90' });
  const [registerForm, setRegisterForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    identification: '',
    typeIdentification: { name: 'Cédula de Ciudadanía', code: 'CC' },
    dateBirth: ''
  });

  const API_BASE = 'http://localhost:3010/auth';

  const clearMessages = () => {
    setTimeout(() => {
      setError('');
      setSuccess('');
    }, 4000);
  };

  // Login Handler
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
        credentials: 'include'
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Login failed');

      setTokens(data);
      setAuth(data.user);
      setSuccess(`¡Bienvenido ${data.user.firstName}!`);
      setLoginForm({ identifier: '', password: '', appId: '67b6340f093965e67c950e90' });
      setTimeout(() => setCurrentView('dashboard'), 1500);
      clearMessages();
    } catch (err) {
      setError(err.message);
      clearMessages();
    } finally {
      setIsLoading(false);
    }
  };

  // Register Handler
  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerForm)
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Registration failed');

      setSuccess('¡Usuario registrado! Verifica tu correo para confirmar la cuenta.');
      setRegisterForm({
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        phoneNumber: '',
        identification: '',
        typeIdentification: { name: 'Cédula de Ciudadanía', code: 'CC' },
        dateBirth: ''
      });
      setTimeout(() => setActiveTab('login'), 2000);
      clearMessages();
    } catch (err) {
      setError(err.message);
      clearMessages();
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Devices
  const fetchDevices = async (token) => {
    try {
      const response = await fetch(`${API_BASE}/devices`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setDevices(data.devices || []);
    } catch (err) {
      console.error('Error fetching devices:', err);
    }
  };

  // Logout
  const handleLogout = () => {
    setAuth(null);
    setTokens(null);
    setDevices([]);
    setCurrentView('login');
    setSuccess('Sesión cerrada correctamente');
    clearMessages();
  };

  // Revoke Device
  const revokeDevice = async (deviceId) => {
    try {
      const response = await fetch(`${API_BASE}/devices/${deviceId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${tokens.access_token}` }
      });

      if (response.ok) {
        setSuccess('Dispositivo revocado');
        fetchDevices(tokens.access_token);
        clearMessages();
      }
    } catch (err) {
      setError('Error revocando dispositivo');
      clearMessages();
    }
  };

  // Validate Token on mount
  useEffect(() => {
    const validateToken = async () => {
      if (tokens?.access_token) {
        try {
          const response = await fetch(`${API_BASE}/validate`, {
            headers: { 'Authorization': `Bearer ${tokens.access_token}` }
          });

          if (response.ok) {
            fetchDevices(tokens.access_token);
          }
        } catch (err) {
          console.error('Token validation failed');
        }
      }
    };

    validateToken();
  }, [tokens]);

  // ============ LOGIN SECTION ============
  if (currentView === 'login' || currentView === 'register') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-black flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-block bg-gradient-to-r from-blue-400 to-purple-400 p-3 rounded-xl mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">Core_in</h1>
            <p className="text-purple-300">Autenticación Centralizada</p>
          </div>

          {/* Card */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 shadow-2xl">
            {/* Tabs */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={() => { setCurrentView('login'); setActiveTab('login'); }}
                className={`flex-1 py-2 px-4 rounded-lg font-semibold transition ${
                  activeTab === 'login'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                onClick={() => { setCurrentView('register'); setActiveTab('register'); }}
                className={`flex-1 py-2 px-4 rounded-lg font-semibold transition ${
                  activeTab === 'register'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                Registrarse
              </button>
            </div>

            {/* Messages */}
            {error && (
              <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm">
                ⚠️ {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-4 bg-green-500/20 border border-green-500/50 rounded-lg text-green-300 text-sm">
                ✓ {success}
              </div>
            )}

            {/* Login Form */}
            {activeTab === 'login' && (
              <div className="space-y-4">
                <div>
                  <label className="text-white text-sm font-medium block mb-2">Email, Teléfono o ID</label>
                  <input
                    type="text"
                    value={loginForm.identifier}
                    onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                    placeholder="usuario@ejemplo.com"
                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                  />
                </div>

                <div>
                  <label className="text-white text-sm font-medium block mb-2">Contraseña</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-purple-300 hover:text-white"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleLogin}
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition disabled:opacity-50"
                >
                  {isLoading ? 'Verificando...' : 'Iniciar Sesión'}
                </button>
              </div>
            )}

            {/* Register Form */}
            {activeTab === 'register' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Nombre"
                    value={registerForm.firstName}
                    onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-purple-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <input
                    type="text"
                    placeholder="Apellido"
                    value={registerForm.lastName}
                    onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-purple-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <input
                  type="email"
                  placeholder="Correo electrónico"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-purple-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <input
                  type="password"
                  placeholder="Contraseña"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-purple-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <input
                  type="tel"
                  placeholder="Teléfono"
                  value={registerForm.phoneNumber}
                  onChange={(e) => setRegisterForm({ ...registerForm, phoneNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-purple-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <input
                  type="text"
                  placeholder="Número de Identificación"
                  value={registerForm.identification}
                  onChange={(e) => setRegisterForm({ ...registerForm, identification: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-purple-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <input
                  type="date"
                  value={registerForm.dateBirth}
                  onChange={(e) => setRegisterForm({ ...registerForm, dateBirth: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-purple-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <button
                  onClick={handleRegister}
                  disabled={isLoading}
                  className="w-full py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition disabled:opacity-50 text-sm"
                >
                  {isLoading ? 'Registrando...' : 'Crear Cuenta'}
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <p className="text-center text-purple-300 text-sm mt-6">
            Sistema centralizado de autenticación seguro
          </p>
        </div>
      </div>
    );
  }

  // ============ DASHBOARD SECTION ============
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-black">
      {/* Header */}
      <header className="backdrop-blur-xl bg-white/5 border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-blue-400 to-purple-400 p-2 rounded-lg">
              <Lock className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Core_in</h1>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden text-white"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <button
            onClick={handleLogout}
            className="hidden lg:flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition"
          >
            <LogOut size={18} /> Cerrar Sesión
          </button>
        </div>

        {menuOpen && (
          <div className="lg:hidden px-4 py-4 border-t border-white/10 flex flex-col gap-2">
            <button
              onClick={() => { setCurrentView('dashboard'); setMenuOpen(false); }}
              className="flex items-center gap-2 px-4 py-2 text-blue-300 hover:text-blue-400"
            >
              <Settings size={18} /> Dashboard
            </button>
            <button
              onClick={() => { setCurrentView('devices'); setMenuOpen(false); }}
              className="flex items-center gap-2 px-4 py-2 text-purple-300 hover:text-purple-400"
            >
              <Smartphone size={18} /> Dispositivos
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-300 hover:text-red-400"
            >
              <LogOut size={18} /> Cerrar Sesión
            </button>
          </div>
        )}
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Card */}
        <div className="mb-8 backdrop-blur-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-400/30 rounded-2xl p-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">
                ¡Bienvenido, {auth?.firstName}!
              </h2>
              <p className="text-purple-300">
                {auth?.email} • Rol: {auth?.roles?.[0] || 'user'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-blue-400 to-purple-400 p-3 rounded-xl">
                <User className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 sticky top-24">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <Settings size={20} /> Menú
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className={`w-full text-left px-4 py-3 rounded-lg transition flex items-center gap-2 ${
                    currentView === 'dashboard'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50'
                      : 'text-purple-300 hover:bg-white/5'
                  }`}
                >
                  <Settings size={18} /> Aplicaciones
                </button>
                <button
                  onClick={() => setCurrentView('devices')}
                  className={`w-full text-left px-4 py-3 rounded-lg transition flex items-center gap-2 ${
                    currentView === 'devices'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50'
                      : 'text-purple-300 hover:bg-white/5'
                  }`}
                >
                  <Smartphone size={18} /> Dispositivos
                </button>
              </div>
            </div>
          </div>

          {/* Main Panel */}
          <div className="lg:col-span-2">
            {currentView === 'dashboard' && (
              <div>
                <h3 className="text-2xl font-bold text-white mb-6">Aplicaciones Disponibles</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { id: '67b6340f093965e67c950e90', name: 'SportsLeague', desc: 'Gestión de ligas deportivas', icon: '⚽', color: 'from-green-500 to-emerald-500' },
                    { id: '67b64cc40b6a55a6fb46dbbd', name: 'ContableNIFT', desc: 'Contabilidad y finanzas', icon: '💰', color: 'from-amber-500 to-orange-500' },
                    { id: '68dc9c9c3c671d36be7319a3', name: 'Pulstock', desc: 'Sistema de inventarios', icon: '📦', color: 'from-blue-500 to-cyan-500' }
                  ].map(app => (
                    <div
                      key={app.id}
                      className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-6 hover:border-white/30 transition group cursor-pointer"
                    >
                      <div className={`inline-block bg-gradient-to-r ${app.color} p-3 rounded-lg mb-4 group-hover:scale-110 transition`}>
                        <span className="text-2xl">{app.icon}</span>
                      </div>
                      <h4 className="text-white font-bold mb-1">{app.name}</h4>
                      <p className="text-purple-300 text-sm mb-4">{app.desc}</p>
                      <button
                        onClick={() => alert(`Simulando acceso a ${app.name}...`)}
                        className="flex items-center gap-2 text-blue-300 hover:text-blue-200 font-semibold text-sm group/btn"
                      >
                        Acceder <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentView === 'devices' && (
              <div>
                <h3 className="text-2xl font-bold text-white mb-6">Dispositivos de Confianza</h3>
                {devices.length > 0 ? (
                  <div className="space-y-4">
                    {devices.map((device) => (
                      <div
                        key={device.id}
                        className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-6 flex justify-between items-center hover:border-white/30 transition"
                      >
                        <div className="flex items-center gap-4">
                          <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-3 rounded-lg">
                            <Smartphone className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h4 className="text-white font-bold">{device.name || 'Dispositivo'}</h4>
                            <p className="text-purple-300 text-sm">{device.ip}</p>
                            <p className="text-gray-400 text-xs mt-1">
                              Último uso: {new Date(device.lastUsed).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => revokeDevice(device.id)}
                          className="p-2 text-red-300 hover:bg-red-500/20 rounded-lg transition"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-12 text-center">
                    <Smartphone className="w-12 h-12 text-purple-300 mx-auto mb-4 opacity-50" />
                    <p className="text-purple-300">No hay dispositivos registrados aún</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;