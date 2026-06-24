import React, { useState } from 'react';
import { 
  ClipboardPaste, Send, Users, History, LayoutDashboard, LogOut, 
  FileText, CheckCircle, AlertCircle, Phone, Calculator, DollarSign, 
  AlertTriangle, Menu, X, Pizza, Trash2, MapPin, Download, Check, ClipboardCheck
} from 'lucide-react';

const initialDrivers = [
  { id: 1, name: 'Gaspar', phone: '5492644856889', debe_rendir: false, efectivo_acumulado: 0 },
  { id: 2, name: 'Tomas', phone: '5492644152298', debe_rendir: true, efectivo_acumulado: 15000 },
  { id: 3, name: 'Valentin', phone: '5492644152298', debe_rendir: false, efectivo_acumulado: 0 },
];

const initialOrders = [
  { id: 101, numero_pedido: '#30300', direccion: 'Calle Falsa 123', metodo_pago: 'Efectivo', total: 15000, costo_envio: 3000, repartidor: 'Tomas', fecha: '2026-06-21', despachado_por: 'Esteban / Pocha' }
];

// Componente Sidebar (Desktop y Mobile Drawer)
const Sidebar = ({ view, setView, user, isOpen, onClose }) => {
  const menuItems = [
    { id: 'dashboard', name: 'Despacho', icon: LayoutDashboard },
    { id: 'repartidores', name: 'Repartidores', icon: Users },
    { id: 'historial', name: 'Historial y Caja', icon: History },
  ];

  const content = (
    <div className="flex flex-col h-full bg-[#181512] text-stone-200">
      {/* Header Sidebar */}
      <div className="p-6 border-b border-stone-800">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-orange-600 rounded-lg text-white animate-bounce-subtle">
            <Pizza size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight text-white">DeliCharly</h2>
            <p className="text-xs text-orange-500 font-medium">Mostrador Interno</p>
          </div>
        </div>
        {user && (
          <div className="mt-4 px-3 py-2 bg-stone-900 rounded-lg border border-stone-800 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-stone-500 uppercase font-bold">Operador</p>
              <p className="text-xs font-semibold text-stone-300">{user.name}</p>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
        )}
      </div>

      {/* Navegación */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = view === item.id || (item.id === 'historial' && view === 'cierre');
          return (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                if (onClose) onClose();
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 cursor-pointer ${
                isActive 
                  ? 'bg-gradient-to-r from-orange-600 to-red-500 text-white shadow-lg shadow-orange-900/30 translate-x-1' 
                  : 'hover:bg-stone-900 text-stone-400 hover:text-stone-200'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-white' : 'text-stone-400'} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Sidebar */}
      <div className="p-4 border-t border-stone-800">
        <button
          onClick={() => {
            setView('login');
            if (onClose) onClose();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-950/20 rounded-xl transition-all duration-200 cursor-pointer border border-transparent hover:border-red-900/30"
        >
          <LogOut size={16} />
          <span className="text-sm font-semibold">Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Fija) */}
      <div className="hidden md:flex flex-col w-64 h-screen fixed inset-y-0 left-0 border-r border-stone-800 z-30">
        {content}
      </div>

      {/* Mobile Drawer (Slide over) */}
      <div className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        {/* Backdrop overlay */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
        {/* Drawer container */}
        <div className={`absolute inset-y-0 left-0 w-64 transform transition-transform duration-300 ease-out flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          {content}
          <button 
            onClick={onClose}
            className="absolute top-4 right-[-44px] bg-[#181512] text-white p-2 rounded-r-lg border-y border-r border-stone-800 focus:outline-none cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    </>
  );
};

export default function App() {
  const [view, setView] = useState('login');
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  // Estado de la DB simulada
  const [drivers, setDrivers] = useState(initialDrivers);
  const [orders, setOrders] = useState(initialOrders);

  // Estado del Dashboard
  const [orderText, setOrderText] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');
  
  const [isTransfer, setIsTransfer] = useState(false);
  const [pagoVerificado, setPagoVerificado] = useState(false);
  const [baseDelDia, setBaseDelDia] = useState(10000);

  // Estados para Modal de Rendición
  const [showRendirModal, setShowRendirModal] = useState(false);
  const [pendingDriverId, setPendingDriverId] = useState('');

  const triggerToast = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleDriverChange = (driverId) => {
    if (!driverId) {
      setSelectedDriver('');
      return;
    }
    const driver = drivers.find(d => d.id === parseInt(driverId));
    if (driver && driver.debe_rendir) {
      setPendingDriverId(driverId);
      setShowRendirModal(true);
    } else {
      setSelectedDriver(driverId);
    }
  };

  const handleRendirConfirm = () => {
    const driverIdInt = parseInt(pendingDriverId);
    setDrivers(drivers.map(d => d.id === driverIdInt ? { ...d, debe_rendir: false, efectivo_acumulado: 0 } : d));
    setSelectedDriver(pendingDriverId);
    setShowRendirModal(false);
    const driver = drivers.find(d => d.id === driverIdInt);
    triggerToast(`Efectivo de ${driver.name} rendido y saldo actualizado`);
  };

  const handleRendirIgnore = () => {
    setSelectedDriver(pendingDriverId);
    setShowRendirModal(false);
  };

  const handleRendirCancel = () => {
    setShowRendirModal(false);
    setPendingDriverId('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setUser({ name: 'Esteban / Pocha', role: 'Despacho' });
    setView('dashboard');
    triggerToast('¡Sesión iniciada con éxito!');
  };

  const handleParse = (text) => {
    setOrderText(text);
    if (!text.trim()) {
      setParsedData(null);
      setIsTransfer(false);
      return;
    }

    // Eliminamos los asteriscos de formato de WhatsApp de todo el texto
    // para facilitar y robustecer el parseo con expresiones regulares.
    const cleanText = text.replace(/\*/g, '');

    const extract = (regex) => {
      const match = cleanText.match(regex);
      return match ? match[1].trim() : '';
    };

    const pago = extract(/Forma de pago:\s*([^\n]+)/i);
    const totalStr = extract(/TOTAL:\s*\$?([^\n]+)/i) || '0';
    const envioStr = extract(/Costo de envío:\s*\+?\$?([^\n]+)/i) || '0';
    const numero = extract(/Pedido:\s*([^\n]+)/i) || '';
    const direccion = extract(/Dirección:\s*([^\n]+)/i) || '';
    const nombre = extract(/Nombre:\s*([^\n]+)/i) || '';
    const telefono = extract(/Teléfono:\s*([^\n]+)/i) || '';
    const referencia = extract(/Referencia:\s*([^\n]+)/i) || '';

    const data = {
      numero,
      direccion,
      pago,
      nombre,
      telefono,
      referencia,
      total: parseFloat(totalStr.replace(/\D/g, '')) || 0,
      envio: parseFloat(envioStr.replace(/\D/g, '')) || 0,
    };

    setParsedData(data);
    
    // Detección de Transferencia / Pago Online / Mercado Pago / Tarjetas
    const lowerPago = pago.toLowerCase();
    const isTransf = 
      lowerPago.includes('transferencia') || 
      lowerPago.includes('mercado pago') || 
      lowerPago.includes('mercadopago') || 
      lowerPago.includes('pago online') || 
      lowerPago.includes('débito') || 
      lowerPago.includes('debito') || 
      lowerPago.includes('crédito') || 
      lowerPago.includes('credito');
    setIsTransfer(isTransf);
    setPagoVerificado(false); // Reset al pegar un nuevo pedido
    setSelectedDriver('');
    setGeneratedLink('');
  };

  const handleDespachar = () => {
    if (!selectedDriver) return;

    const driverInfo = drivers.find(d => d.id === parseInt(selectedDriver));
    
    // 1. Generar enlace wa.me usando el TEXTO CRUDO (limpiando advertencias previas si las hay)
    // Usamos una expresión regular para cortar cualquier variante de "ATENCIÓN REPARTIDOR" (con o sin emoji/asterisco)
    let wpMessage = orderText.split(/\n*(?:⚠️\s*\*?|\*?)ATENCIÓN REPARTIDOR/i)[0].trim();
    
    // Agregar advertencia si es transferencia/pago online y no está verificado, o si es efectivo
    if (isTransfer && !pagoVerificado) {
      wpMessage += '\n\n⚠️ *ATENCIÓN REPARTIDOR: El pedido todavía NO está pagado. NO entregar sin comprobar pago.*';
    } else if (parsedData && parsedData.pago.toLowerCase().includes('efectivo')) {
      wpMessage += '\n\n⚠️ *ATENCIÓN REPARTIDOR: El pago es en EFECTIVO. NO entregar sin cobrar.*';
    }

    const url = `https://wa.me/${driverInfo.phone}?text=${encodeURIComponent(wpMessage)}`;
    setGeneratedLink(url);

    // 2. Guardar en "Supabase" simulada
    const newOrder = {
      id: Date.now(),
      numero_pedido: parsedData.numero.split('/')[0].trim() || `#${Math.floor(10000 + Math.random() * 90000)}`,
      direccion: parsedData.direccion || 'Retira en sucursal / Sin dirección',
      metodo_pago: parsedData.pago || 'No especificado',
      total: parsedData.total || 0,
      costo_envio: parsedData.envio || 0,
      repartidor: driverInfo.name,
      fecha: new Date().toISOString().split('T')[0],
      despachado_por: user?.name || 'Sistema'
    };

    setOrders([newOrder, ...orders]);
    
    // 3. Si era efectivo, marcamos al delivery con deuda y sumamos el monto
    if (parsedData.pago.toLowerCase().includes('efectivo')) {
      setDrivers(drivers.map(d => d.id === driverInfo.id ? { 
        ...d, 
        debe_rendir: true,
        efectivo_acumulado: d.efectivo_acumulado + parsedData.total
      } : d));
    }

    triggerToast(`Pedido despachado a ${driverInfo.name}`);
  };

  const handleClear = () => {
    setOrderText('');
    setParsedData(null);
    setSelectedDriver('');
    setGeneratedLink('');
    setIsTransfer(false);
    setPagoVerificado(false);
  };

  const getCierreData = () => {
    return drivers.map(driver => {
      const driverOrders = orders.filter(o => o.repartidor === driver.name);
      const cantidadEnvios = driverOrders.length;
      const recaudadoEnvios = driverOrders.reduce((sum, o) => sum + (o.costo_envio || 0), 0);
      
      return {
        ...driver,
        cantidadEnvios,
        recaudadoEnvios,
        efectivoRendir: driver.efectivo_acumulado,
        totalPagar: recaudadoEnvios + (cantidadEnvios > 0 ? Number(baseDelDia) : 0)
      };
    });
  };

  // Renderizador del Login con Estilos Premium
  if (view === 'login') {
    return (
      <div className="min-h-screen bg-[#181512] flex items-center justify-center px-4 relative overflow-hidden font-sans">
        {/* Fondo decorativo con luces radiales */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-orange-900/10 blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-red-900/10 blur-[120px] pointer-events-none"></div>

        <div className="bg-[#241F1A] border border-stone-800 p-8 md:p-10 rounded-2xl shadow-2xl w-full max-w-md relative z-10 transition-all duration-300 hover:shadow-orange-950/20">
          <div className="text-center mb-8">
            <div className="inline-flex p-4 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl text-white shadow-lg shadow-orange-600/30 mb-4 animate-bounce-subtle">
              <Pizza size={40} />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white">🍕 DeliCharly</h1>
            <p className="text-stone-400 text-sm mt-2 font-medium">Panel de Despacho Interno</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">Email del Operador</label>
              <input 
                type="email" 
                required 
                defaultValue="esteban@delicharly.com" 
                className="w-full px-4 py-3 bg-[#1e1916] border border-stone-800 text-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all duration-200 text-sm" 
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">Contraseña</label>
              <input 
                type="password" 
                required 
                defaultValue="password123" 
                className="w-full px-4 py-3 bg-[#1e1916] border border-stone-800 text-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all duration-200 text-sm" 
              />
            </div>
            <button 
              type="submit" 
              className="w-full py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-orange-600 to-red-500 hover:from-orange-500 hover:to-red-400 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-orange-900/30 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Ingresar al Sistema</span>
              <Send size={16} />
            </button>
          </form>
          
          <div className="mt-8 text-center border-t border-stone-800/80 pt-6">
            <span className="inline-block px-3 py-1 bg-stone-900 text-stone-400 text-[10px] uppercase font-bold rounded-full tracking-widest border border-stone-800">
              Esteban y Pocha Edition
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col md:flex-row text-stone-800 font-sans">
      
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#181512] text-white border border-stone-800 px-4 py-3.5 rounded-xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5">
          <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Navigation Sidebar */}
      <Sidebar 
        view={view} 
        setView={setView} 
        user={user} 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />
      
      {/* Mobile Top Navbar */}
      <div className="md:hidden flex items-center justify-between bg-[#181512] text-white p-4 sticky top-0 z-40 border-b border-stone-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-orange-600 rounded-lg text-white">
            <Pizza size={18} />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white">DeliCharly</h2>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 hover:bg-stone-900 rounded-lg text-stone-300 cursor-pointer"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 md:ml-64 p-4 md:p-8 flex flex-col min-h-screen">
        
        {/* --- VIEW: DASHBOARD --- */}
        {view === 'dashboard' && (
          <div className="max-w-6xl mx-auto w-full space-y-6 flex-1">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-5">
              <div>
                <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Despachar Pedidos</h2>
                <p className="text-stone-500 text-sm mt-1">Copia desde WhatsApp y gestiona el envío de inmediato.</p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleParse(`¡Hola! Te paso el resumen de mi pedido\n\nPedido: #30389 / 91YH-FKTH-QZF2\nTienda: charly-pizza\nFecha: 21/06/26 - 22:59hs\n*Nombre:* Gabriela Miranda\n*Teléfono:* 2645858625\n\n*Forma de pago:* Transferencia\n*TOTAL:* *$90.000*\n► Alias: charlypizza.12\n\nEntrega: Delivery\n*Dirección:* Ruta 20 km, San Juan\nReferencia: Complejo Rodriguez\nUbicación: https://pedix.app/pedidos/91YH-FKTH-QZF2/mapa\n\n*Costo de envío:* *+$3.500*`)} 
                  className="text-xs bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer"
                >
                  Probar Transf. (*)
                </button>
                <button 
                  onClick={() => handleParse(`¡Hola! Te paso el resumen de mi pedido\n\nPedido: #30343 / 3MMU-1VHF-HV6W\nTienda: charly-pizza\nFecha: 20/06/26 - 23:43hs\n*Nombre:* Santiago hassen\n*Teléfono:* 2646188212\n\n*Forma de pago:* Efectivo\n*TOTAL:* *$20.000*\n\nEntrega: Delivery\n*Dirección:* Nose, San Juan, Argentina\nReferencia: Punto 25\nUbicación: https://pedix.app/pedidos/91YH-FKTH-QZF2/mapa\n\n*Costo de envío:* *+$3.000*`)} 
                  className="text-xs bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer"
                >
                  Probar Efectivo (*)
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Columna Izquierda: Input de texto */}
              <div className="lg:col-span-7 bg-white p-5 md:p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-stone-800 flex items-center gap-2">
                    <ClipboardPaste size={18} className="text-orange-600" /> 
                    <span>Pegar Resumen del Pedido</span>
                  </h3>
                  {orderText && (
                    <button 
                      onClick={handleClear}
                      className="text-xs text-stone-400 hover:text-red-500 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                      <span>Limpiar</span>
                    </button>
                  )}
                </div>
                <textarea
                  className="w-full min-h-[300px] lg:min-h-[420px] p-4 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent focus:outline-none text-sm font-mono bg-stone-50 text-stone-700 resize-none transition-all placeholder-stone-400"
                  placeholder="Pega el mensaje completo de WhatsApp que contiene el pedido..."
                  value={orderText}
                  onChange={(e) => handleParse(e.target.value)}
                />
              </div>

              {/* Columna Derecha: Previsualización de Ticket y Selección */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                {parsedData ? (
                  <div className="bg-white p-5 md:p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col space-y-5">
                    <h3 className="font-bold text-stone-800 flex items-center gap-2 pb-2 border-b border-stone-100">
                      <FileText size={18} className="text-orange-600" />
                      <span>Detección del Sistema</span>
                    </h3>

                    {/* Falso Ticket de Pizzería */}
                    <div className="bg-stone-50 border border-stone-200 p-5 rounded-xl text-stone-700 text-sm font-mono relative overflow-hidden">
                      {/* Líneas dentadas superiores/inferiores simuladas en el fondo */}
                      <div className="absolute top-0 left-0 right-0 h-1 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-stone-300 to-transparent"></div>
                      
                      <div className="text-center pb-3 border-b border-stone-300 border-dashed">
                        <p className="font-bold text-base text-stone-900">DELICHARLY TICKET</p>
                        <p className="text-xs text-stone-400">Despacho de Pedidos</p>
                        {parsedData.numero && <p className="text-xs mt-1 bg-stone-200/80 px-2 py-0.5 rounded inline-block text-stone-800 font-bold">{parsedData.numero}</p>}
                      </div>

                      <div className="py-4 space-y-2 border-b border-stone-300 border-dashed text-xs">
                        {parsedData.nombre && (
                          <div className="flex justify-between">
                            <span className="text-stone-400">CLIENTE:</span>
                            <span className="font-bold text-stone-900">{parsedData.nombre}</span>
                          </div>
                        )}
                        {parsedData.telefono && (
                          <div className="flex justify-between">
                            <span className="text-stone-400">TELÉFONO:</span>
                            <span className="text-stone-900">{parsedData.telefono}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-stone-400">DIRECCIÓN:</span>
                          <span className="font-bold text-stone-950 text-right max-w-[180px] truncate block" title={parsedData.direccion}>
                            {parsedData.direccion || 'No especificada'}
                          </span>
                        </div>
                        {parsedData.referencia && (
                          <div className="flex justify-between">
                            <span className="text-stone-400">REF:</span>
                            <span className="text-stone-700 italic max-w-[180px] truncate block">{parsedData.referencia}</span>
                          </div>
                        )}
                      </div>

                      <div className="py-3 border-b border-stone-300 border-dashed space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-stone-400">FORMA PAGO:</span>
                          <span className={`px-1.5 py-0.5 font-bold rounded text-[10px] ${
                            isTransfer ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {parsedData.pago.toUpperCase() || 'NO DETECTADO'}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-stone-400">COSTO ENVÍO:</span>
                          <span className="font-bold text-stone-900">${parsedData.envio.toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="pt-3 flex justify-between items-center text-stone-900">
                        <span className="font-bold text-sm">TOTAL:</span>
                        <span className="font-black text-xl">${parsedData.total.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Alerta de Transferencia / Mercado Pago */}
                    {isTransfer && !generatedLink && (
                      <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-3">
                        <AlertTriangle className="text-amber-600 shrink-0 mt-0.5 animate-pulse" size={20} />
                        <div className="flex-1">
                          <p className="text-xs font-bold text-amber-800 uppercase tracking-wider">Pago por Transferencia</p>
                          <label className="flex items-center gap-2 mt-2 cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              className="w-4 h-4 text-orange-600 rounded border-stone-300 focus:ring-orange-500"
                              checked={pagoVerificado}
                              onChange={(e) => setPagoVerificado(e.target.checked)}
                            />
                            <span className="text-xs font-semibold text-amber-900">Confirmar acreditación en cuenta</span>
                          </label>
                          {!pagoVerificado && (
                            <p className="text-[10px] text-amber-700 mt-2 italic font-medium">
                              *Si no marcas este check, agregaremos un aviso automático al repartidor para que verifique/cobre al llegar.
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Control de Asignación */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">Asignar Repartidor</label>
                        <select 
                          className="w-full p-3 bg-stone-50 border border-stone-200 text-stone-800 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                          value={selectedDriver}
                          onChange={(e) => handleDriverChange(e.target.value)}
                          disabled={!!generatedLink}
                        >
                          <option value="">-- Seleccionar Repartidor --</option>
                          {drivers.map(d => (
                            <option key={d.id} value={d.id}>
                              {d.name} {d.debe_rendir ? `⚠️ (Lleva $${d.efectivo_acumulado.toLocaleString()})` : '✓ (Limpio)'}
                            </option>
                          ))}
                        </select>
                      </div>

                      {!generatedLink ? (
                        <button 
                          onClick={handleDespachar}
                          disabled={!selectedDriver}
                          className="w-full bg-gradient-to-r from-orange-600 to-red-500 hover:from-orange-500 hover:to-red-400 disabled:from-stone-200 disabled:to-stone-200 disabled:text-stone-400 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-200 shadow-md hover:shadow-lg disabled:shadow-none cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                        >
                          <Send size={16} /> 
                          <span>Guardar y Generar WhatsApp</span>
                        </button>
                      ) : (
                        <div className="space-y-3 pt-2">
                          <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl text-xs border border-emerald-200 flex items-start gap-3">
                            <CheckCircle className="shrink-0 mt-0.5 text-emerald-600" size={18} />
                            <div>
                              <p className="font-bold">¡Pedido registrado correctamente!</p>
                              <p className="mt-1 text-emerald-700">El viaje ha sido registrado. Envía el mensaje de despacho por WhatsApp.</p>
                            </div>
                          </div>
                          
                          <a 
                            href={generatedLink} 
                            target="_blank" 
                            rel="noreferrer"
                            className="w-full bg-[#25D366] hover:bg-[#1ebd5a] text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md hover:scale-[1.01] active:scale-[0.99] text-center"
                          >
                            <Phone size={16} /> 
                            <span>Enviar Mensaje a Repartidor</span>
                          </a>
                          
                          <button 
                            onClick={handleClear} 
                            className="w-full text-stone-500 hover:text-stone-800 hover:bg-stone-100 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                          >
                            Preparar Nuevo Pedido
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border-2 border-dashed border-stone-200 rounded-2xl h-full flex flex-col items-center justify-center text-stone-400 p-8 text-center min-h-[300px] flex-1">
                    <div className="p-4 bg-stone-50 rounded-full border border-stone-100 text-stone-300 mb-4">
                      <ClipboardPaste size={36} />
                    </div>
                    <p className="text-sm font-semibold text-stone-500">Esperando resumen de WhatsApp</p>
                    <p className="text-xs text-stone-400 mt-1.5 max-w-[280px]">Pega el texto del pedido en la pantalla izquierda para que el sistema auto-detecte los detalles de cobro y despacho.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW: REPARTIDORES --- */}
        {view === 'repartidores' && (
          <div className="max-w-4xl mx-auto w-full space-y-6 flex-1">
            <div className="border-b border-stone-200 pb-5">
              <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Personal de Reparto</h2>
              <p className="text-stone-500 text-sm mt-1">Monitorea y gestiona las deudas de efectivo por repartidor.</p>
            </div>

            {/* Listado de Repartidores (Responsive: Tarjetas en mobile, Tabla en desktop) */}
            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              
              {/* Tabla Desktop */}
              <div className="hidden md:block">
                <table className="w-full text-left">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-500">
                    <tr>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider">Nombre</th>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider">Teléfono</th>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider">Monto Acumulado</th>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider">Estado de Rendición</th>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {drivers.map(driver => (
                      <tr key={driver.id} className="hover:bg-stone-50/50 transition-colors">
                        <td className="p-4.5 font-bold text-stone-950">{driver.name}</td>
                        <td className="p-4.5 text-stone-500 font-mono text-sm">{driver.phone}</td>
                        <td className="p-4.5 font-mono text-sm font-bold text-stone-700">
                          ${driver.efectivo_acumulado.toLocaleString()}
                        </td>
                        <td className="p-4.5">
                          {driver.debe_rendir ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200 animate-pulse">
                              <AlertCircle size={14} className="shrink-0" />
                              <span>Debe Rendir Efectivo</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle size={14} className="shrink-0" />
                              <span>Al Día (Sin Efectivo)</span>
                            </span>
                          )}
                        </td>
                        <td className="p-4.5 text-right">
                          {driver.debe_rendir ? (
                            <button 
                              onClick={() => {
                                setDrivers(drivers.map(d => d.id === driver.id ? { ...d, debe_rendir: false, efectivo_acumulado: 0 } : d));
                                triggerToast(`Alerta de efectivo de ${driver.name} saldada`);
                              }}
                              className="bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 px-4 py-2 rounded-xl text-xs font-bold transition-all hover:border-stone-300 shadow-sm cursor-pointer hover:text-red-600"
                            >
                              Saldar Caja / Limpiar
                            </button>
                          ) : (
                            <span className="text-xs text-stone-400 italic">No requiere acción</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Cards Mobile */}
              <div className="md:hidden divide-y divide-stone-100">
                {drivers.map(driver => (
                  <div key={driver.id} className="p-5 flex flex-col space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-stone-900 text-base">{driver.name}</h4>
                        <p className="text-stone-500 text-xs font-mono mt-0.5">{driver.phone}</p>
                      </div>
                      <div>
                        {driver.debe_rendir ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                            <AlertCircle size={12} />
                            <span>Pendiente</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle size={12} />
                            <span>Al Día</span>
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center text-xs bg-stone-50 p-3 rounded-xl border border-stone-150">
                      <span className="text-stone-500 font-medium">Efectivo en mano:</span>
                      <span className="font-bold font-mono text-stone-900 text-sm">${driver.efectivo_acumulado.toLocaleString()}</span>
                    </div>

                    {driver.debe_rendir && (
                      <button 
                        onClick={() => {
                          setDrivers(drivers.map(d => d.id === driver.id ? { ...d, debe_rendir: false, efectivo_acumulado: 0 } : d));
                          triggerToast(`Alerta de efectivo de ${driver.name} saldada`);
                        }}
                        className="w-full bg-[#FAF8F4] border border-stone-200 hover:bg-stone-50 text-stone-700 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center hover:text-red-650"
                      >
                        Saldar Caja / Limpiar Alerta
                      </button>
                    )}
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}

        {/* --- VIEW: HISTORIAL --- */}
        {view === 'historial' && (
          <div className="max-w-6xl mx-auto w-full space-y-6 flex-1">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-5">
              <div>
                <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Historial de Despachos</h2>
                <p className="text-stone-500 text-sm mt-1">Listado histórico de pedidos gestionados esta noche.</p>
              </div>
              <div className="flex gap-2.5">
                <button 
                  onClick={() => triggerToast('Simulando exportar CSV de Supabase...')}
                  className="bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 px-4.5 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-all hover:border-stone-300 flex items-center gap-2 cursor-pointer"
                >
                  <Download size={14} />
                  <span>Exportar CSV</span>
                </button>
                <button 
                  onClick={() => setView('cierre')}
                  className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-red-900/10 flex items-center gap-2 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                >
                  <Calculator size={14} />
                  <span>Cierre de Jornada</span>
                </button>
              </div>
            </div>

            {/* Tarjetas de Métricas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-orange-50 rounded-xl text-orange-600 border border-orange-100">
                  <ClipboardCheck size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Pedidos Totales</p>
                  <p className="text-2xl font-black text-stone-900 mt-0.5">{orders.length}</p>
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-red-50 rounded-xl text-red-600 border border-red-100">
                  <MapPin size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Caja Envíos</p>
                  <p className="text-2xl font-black text-stone-900 mt-0.5">
                    ${orders.reduce((sum, order) => sum + (order.costo_envio || 0), 0).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
                  <DollarSign size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Recaudación Total</p>
                  <p className="text-2xl font-black text-stone-900 mt-0.5">
                    ${orders.reduce((sum, order) => sum + (order.total || 0), 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Listado de Pedidos (Responsive) */}
            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              
              {/* Tabla Desktop */}
              <div className="hidden md:block">
                <table className="w-full text-left">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-500">
                    <tr>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider">Pedido</th>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider">Repartidor</th>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider">Dirección</th>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider">Pago</th>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider">Costo Envío</th>
                      <th className="p-4.5 text-xs font-bold uppercase tracking-wider text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="p-8 text-center text-stone-400 italic">No hay pedidos registrados en esta jornada.</td>
                      </tr>
                    ) : (
                      orders.map(order => (
                        <tr key={order.id} className="hover:bg-stone-50/50 transition-colors">
                          <td className="p-4.5 text-sm font-bold text-stone-900 font-mono">{order.numero_pedido}</td>
                          <td className="p-4.5 text-sm font-semibold text-stone-800">{order.repartidor}</td>
                          <td className="p-4.5 text-sm text-stone-500 max-w-xs truncate" title={order.direccion}>{order.direccion}</td>
                          <td className="p-4.5">
                            <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              order.metodo_pago.toLowerCase().includes('efectivo') 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {order.metodo_pago}
                            </span>
                          </td>
                          <td className="p-4.5 text-sm font-bold text-stone-600 font-mono">${order.costo_envio.toLocaleString()}</td>
                          <td className="p-4.5 text-sm font-black text-stone-900 font-mono text-right">${order.total.toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Cards Mobile */}
              <div className="md:hidden divide-y divide-stone-100">
                {orders.length === 0 ? (
                  <div className="p-8 text-center text-stone-400 italic text-sm">No hay pedidos registrados en esta jornada.</div>
                ) : (
                  orders.map(order => (
                    <div key={order.id} className="p-4 flex flex-col space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono font-bold bg-stone-100 px-2 py-0.5 rounded text-stone-800">{order.numero_pedido}</span>
                        <span className="text-xs font-semibold text-stone-500">{order.repartidor}</span>
                      </div>
                      <p className="text-xs text-stone-600 truncate">{order.direccion}</p>
                      <div className="flex justify-between items-center pt-1 border-t border-stone-50">
                        <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                          order.metodo_pago.toLowerCase().includes('efectivo') 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {order.metodo_pago}
                        </span>
                        <div className="text-right">
                          <p className="text-[10px] text-stone-400">Envío: ${order.costo_envio.toLocaleString()}</p>
                          <p className="text-sm font-black text-stone-900 font-mono mt-0.5">Total: ${order.total.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
          </div>
        )}

        {/* --- VIEW: CIERRE --- */}
        {view === 'cierre' && (
          <div className="max-w-4xl mx-auto w-full space-y-6 flex-1">
            <div className="flex items-center gap-3 border-b border-stone-200 pb-5">
              <button 
                onClick={() => setView('historial')} 
                className="p-2 hover:bg-stone-200 text-stone-600 rounded-xl transition-all cursor-pointer"
                title="Volver"
              >
                ← Volver al Historial
              </button>
              <div>
                <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Cierre de Caja y Pagos</h2>
                <p className="text-stone-500 text-sm mt-1">Calcula los pagos de bases y rendiciones de efectivo en tiempo real.</p>
              </div>
            </div>

            {/* Ajuste de Base del día */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex flex-col md:flex-row items-start md:items-center gap-5">
              <div className="w-full md:w-auto">
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Base Fija del Día</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                    <DollarSign size={16} />
                  </div>
                  <input
                    type="number"
                    value={baseDelDia}
                    onChange={(e) => setBaseDelDia(e.target.value)}
                    className="pl-9 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all w-full md:w-48 font-bold text-stone-800"
                  />
                </div>
              </div>
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-150 flex-1">
                <p className="text-xs text-stone-600 leading-relaxed font-medium">
                  💡 <b>Regla del Negocio:</b> La base se abona únicamente a los repartidores que realizaron al menos 1 envío en la noche. Modifica la base del día para que el sistema recalcule todo al instante.
                </p>
              </div>
            </div>

            {/* Desglose de cada repartidor */}
            <div className="space-y-4">
              {getCierreData().map(driver => (
                <div key={driver.id} className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden flex flex-col md:flex-row">
                  
                  {/* Resumen del Repartidor */}
                  <div className="p-6 bg-stone-50 md:w-2/5 border-b md:border-b-0 md:border-r border-stone-200 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-stone-900">{driver.name}</h3>
                      <p className="text-xs text-stone-500 mt-1 font-semibold">{driver.cantidadEnvios} {driver.cantidadEnvios === 1 ? 'envío despachado' : 'envíos despachados'}</p>
                    </div>
                    
                    {driver.efectivoRendir > 0 ? (
                      <div className="mt-4 bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-xl text-xs space-y-1">
                        <div className="flex items-center gap-1.5 font-bold">
                          <AlertCircle size={14} className="shrink-0 text-red-600" /> 
                          <span>Efectivo a rendir:</span>
                        </div>
                        <p className="text-lg font-black text-red-700 font-mono">${driver.efectivoRendir.toLocaleString()}</p>
                      </div>
                    ) : (
                      <div className="mt-4 bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-xl text-xs flex items-center gap-1.5 font-medium">
                        <Check size={14} className="text-emerald-600 shrink-0" />
                        <span>No retuvo efectivo en la noche</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Desglose Matemático de Pagos */}
                  <div className="p-6 md:w-3/5 flex flex-col justify-between">
                    <div className="grid grid-cols-2 gap-4 pb-4 border-b border-stone-100 text-xs">
                      <div>
                        <p className="text-stone-400 uppercase font-bold tracking-wider text-[10px]">Costo de Envíos</p>
                        <p className="text-sm font-bold text-stone-800 mt-1 font-mono">${driver.recaudadoEnvios.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-stone-400 uppercase font-bold tracking-wider text-[10px]">Base por salir</p>
                        <p className="text-sm font-bold text-stone-800 mt-1 font-mono">${driver.cantidadEnvios > 0 ? Number(baseDelDia).toLocaleString() : '0'}</p>
                      </div>
                    </div>
                    
                    <div className="pt-4 flex justify-between items-center">
                      <div>
                        <p className="text-stone-400 uppercase font-extrabold tracking-wider text-[10px]">A Pagar al Repartidor</p>
                        <p className="text-3xl font-black text-emerald-600 font-mono mt-1">${driver.totalPagar.toLocaleString()}</p>
                      </div>
                      
                      {driver.efectivoRendir > 0 && (
                        <div className="text-right">
                          <p className="text-stone-400 uppercase font-bold tracking-wider text-[10px]">Neto Final</p>
                          <p className={`text-base font-bold mt-1 font-mono ${
                            (driver.totalPagar - driver.efectivoRendir) >= 0 ? 'text-stone-700' : 'text-red-600'
                          }`}>
                            {(driver.totalPagar - driver.efectivoRendir) >= 0 ? '+' : ''}
                            {(driver.totalPagar - driver.efectivoRendir).toLocaleString()}
                          </p>
                          <span className="text-[10px] text-stone-400 italic">
                            {(driver.totalPagar - driver.efectivoRendir) >= 0 ? 'El repartidor cobra' : 'El repartidor debe poner'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              ))}
            </div>

            {/* Acciones Finales de Cierre */}
            <div className="pt-4 flex justify-end gap-3">
              <button 
                onClick={() => {
                  triggerToast('Simulando guardado y cierre del día en base de datos...');
                  setView('historial');
                }}
                className="w-full sm:w-auto bg-[#181512] hover:bg-[#2e2924] text-white py-3.5 px-8 rounded-xl text-sm font-bold shadow-lg transition-all cursor-pointer text-center"
              >
                Guardar y Cerrar Jornada Nocturna
              </button>
            </div>
          </div>
        )}

      {/* Modal de Rendición de Dinero */}
      {showRendirModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleRendirCancel}></div>
          <div className="bg-[#241F1A] border border-stone-800 p-6 md:p-8 rounded-2xl shadow-2xl w-full max-w-md relative z-10 text-stone-200">
            <div className="flex items-center gap-3 text-amber-500 mb-4">
              <div className="p-3 bg-amber-500/10 rounded-xl">
                <AlertTriangle size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Alerta de Efectivo</h3>
                <p className="text-xs text-stone-400 font-medium">Repartidor con saldo pendiente</p>
              </div>
            </div>
            
            <p className="text-stone-300 text-sm leading-relaxed mb-6">
              El repartidor <strong className="text-white">
                {drivers.find(d => d.id === parseInt(pendingDriverId))?.name}
              </strong> tiene un saldo pendiente de <strong className="text-orange-500">
                ${drivers.find(d => d.id === parseInt(pendingDriverId))?.efectivo_acumulado.toLocaleString()}
              </strong>.
              <br /><br />
              ¿Rindió el dinero de los pedidos anteriores en este momento?
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleRendirConfirm}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Check size={16} />
                <span>SÍ, ya rindió el dinero</span>
              </button>
              
              <button
                onClick={handleRendirIgnore}
                className="w-full bg-stone-800 hover:bg-stone-750 text-stone-300 border border-stone-700 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
              >
                NO, asignar con deuda acumulada
              </button>
              
              <button
                onClick={handleRendirCancel}
                className="w-full text-stone-500 hover:text-stone-400 py-2 text-xs font-bold transition-colors cursor-pointer text-center"
              >
                Cancelar y elegir otro
              </button>
            </div>
          </div>
        </div>
      )}

      </div>
    </div>
  );
}