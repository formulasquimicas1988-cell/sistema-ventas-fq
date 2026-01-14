// ============================================
// 📄 ARCHIVO: DetallesVenta.tsx
// 📋 PROPÓSITO: Ver y editar detalles de una venta
// 🔒 SEGURIDAD: Modo lectura, confirmaciones, resumen de cambios
// ============================================

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ventasService, clientesService, vendedoresService } from '../services/api.service';
import { formatearMoneda, formatearFecha } from '../config/honduras.config';
import ModalConfirmacion from '../components/ModalConfirmacion';
import toast from 'react-hot-toast';
import ClienteSearch from '../components/ClienteSearch';

interface Venta {
  id: number;
  numero_factura: string;
  fecha: string;
  cliente_id: number;
  cliente_nombre: string;
  vendedor_id: number | null;
  vendedor_nombre: string | null;
  tipo_venta: string;
  gravado: number;
  impuesto: number;
  exento: number;
   monto_exonerado: number;
    subtotal: number; 
  total: number;
  estatus: string;
  condicion_pago: string;
  forma_pago: string | null;
  banco: string | null;
 referencia_pago: string | null;
  numero_recibo: string | null;
  orden_compra: string | null;
  pre_compromiso: string | null;
  compromiso: string | null;
  devengado: string | null;
  f01: string | null;
  exonerado: string | null;
  retencion: string | null;
}

interface Cliente {
  id: number;
  nombre: string;
}

interface Vendedor {
  id: number;
  nombre: string;
}

interface Cambio {
  campo: string;
  anterior: any;
  nuevo: any;
}

export default function DetallesVenta() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Estados principales
  const [venta, setVenta] = useState<Venta | null>(null);
  const [ventaOriginal, setVentaOriginal] = useState<Venta | null>(null);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [cargando, setCargando] = useState(true);

  // Estados de modales
 // Estados de modales
const [modalCampoCritico, setModalCampoCritico] = useState<{
  isOpen: boolean;
  campo: string;
  valorAnterior: string;
  valorNuevo: string;
  callback: () => void;
}>({
  isOpen: false,
  campo: '',
  valorAnterior: '',
  valorNuevo: '',
  callback: () => {}
});

  const [modalResumenFinal, setModalResumenFinal] = useState({
    isOpen: false,
    cambios: [] as Cambio[]
  });

  // Cargar datos iniciales
  useEffect(() => {
    cargarDatos();
  }, [id]);

  const cargarDatos = async () => {
  try {
    setCargando(true);
    const [ventaData, clientesData, vendedoresData] = await Promise.all([
      ventasService.obtenerPorId(Number(id)),
      clientesService.obtenerActivos(),
      vendedoresService.obtenerActivos()
    ]);

    // Extraer datos correctamente
    const venta = ventaData.data || ventaData;
    const clientes = clientesData.data || clientesData || [];
    const vendedores = vendedoresData.data || vendedoresData || [];

    setVenta(venta);
    setVentaOriginal(JSON.parse(JSON.stringify(venta)));
    setClientes(Array.isArray(clientes) ? clientes : []);
    setVendedores(Array.isArray(vendedores) ? vendedores : []);
  } catch (error) {
    toast.error('Error al cargar los datos');
    console.error(error);
  } finally {
    setCargando(false);
  }
};

  // Habilitar modo edición
  const habilitarEdicion = () => {
    setModoEdicion(true);
    toast.success('Modo edición habilitado', { icon: '✏️' });
  };

  // Cancelar edición
  const cancelarEdicion = () => {
    setVenta(JSON.parse(JSON.stringify(ventaOriginal))); // Restaurar original
    setModoEdicion(false);
    toast.success('Cambios cancelados');
  };

// Detectar cambio en campo crítico
const handleChangeCampoCritico = (campo: string, valor: any) => {
  if (!venta || !ventaOriginal) return;

  const camposCriticos = ['total', 'cliente_id', 'estatus'];
  const nombresCampos: { [key: string]: string } = {
    total: 'Total',
    cliente_id: 'Cliente',
    estatus: 'Estatus'
  };

  if (camposCriticos.includes(campo)) {
    const valorAnterior = ventaOriginal[campo as keyof Venta];
    
    if (valorAnterior !== valor) {
      // Mostrar modal de confirmación
      setModalCampoCritico({
        isOpen: true,
        campo: nombresCampos[campo],
        valorAnterior: formatearValor(campo, valorAnterior),
        valorNuevo: formatearValor(campo, valor),
        callback: () => {
          setVenta(prev => prev ? { ...prev, [campo]: valor } : null);
          setModalCampoCritico(prev => ({ ...prev, isOpen: false }));
        }
      });
    } else {
      setVenta(prev => prev ? { ...prev, [campo]: valor } : null);
    }
  } else {
    setVenta(prev => prev ? { ...prev, [campo]: valor } : null);
  }
};

// Cambio en campos normales
const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
  const { name, value } = e.target;
  
  // Para campos numéricos de montos
  if (['gravado', 'impuesto', 'exento', 'monto_exonerado'].includes(name)) {
    // Permitir string vacío (para poder borrar)
    if (value === '') {
      setVenta(prev => {
        if (!prev) return null;
        return {
          ...prev,
          [name]: 0,
          impuesto: 0, // También resetear impuesto si se borra gravado
          subtotal: 0,
          total: 0
        };
      });
      return;
    }
    
    // Convertir a número
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return;
    
    // Actualizar el campo y recalcular
    setVenta(prev => {
      if (!prev) return null;
      
      // Obtener valores actuales
      let gravado = parseFloat(String(prev.gravado)) || 0;
      let impuesto = parseFloat(String(prev.impuesto)) || 0;
      let exento = parseFloat(String(prev.exento)) || 0;
      let montoExonerado = parseFloat(String(prev.monto_exonerado)) || 0;
      
      // Actualizar el campo que cambió
      if (name === 'gravado') {
        gravado = numValue;
        // 👇 CALCULAR IMPUESTO AUTOMÁTICAMENTE (15%)
        impuesto = parseFloat((numValue * 0.15).toFixed(2));
      } else if (name === 'impuesto') {
        impuesto = numValue;
      } else if (name === 'exento') {
        exento = numValue;
      } else if (name === 'monto_exonerado') {
        montoExonerado = numValue;
      }
      
      // Cálculos de subtotal y total
      const subtotal = gravado + exento + montoExonerado;
      const total = subtotal + impuesto;
      
      console.log('🔢 Debug:', { gravado, exento, montoExonerado, subtotal, impuesto, total });
      
      return {
        ...prev,
        gravado: name === 'gravado' ? numValue : gravado,
        impuesto: impuesto, // 👈 Siempre actualizar impuesto
        exento: name === 'exento' ? numValue : exento,
        monto_exonerado: name === 'monto_exonerado' ? numValue : montoExonerado,
        subtotal: parseFloat(subtotal.toFixed(2)),
        total: parseFloat(total.toFixed(2))
      };
    });
  } 
  // Para cliente_id y estatus
  else if (['cliente_id', 'estatus'].includes(name)) {
    const valorConvertido = name === 'cliente_id' ? Number(value) : value;
    setVenta(prev => prev ? { ...prev, [name]: valorConvertido } : null);
  } 
  // Para todos los demás campos
  else {
    setVenta(prev => prev ? { ...prev, [name]: value } : null);
  }
};



  // Calcular total
  const calcularTotal = (gravado: number, impuesto: number, exento: number): number => {
    return Number((gravado + impuesto + exento).toFixed(2));
  };

  // Formatear valor para mostrar en modal
  const formatearValor = (campo: string, valor: any): string => {
    if (campo === 'total') {
      return formatearMoneda(Number(valor));
    } else if (campo === 'cliente_id') {
      const cliente = clientes.find(c => c.id === Number(valor));
      return cliente?.nombre || 'N/A';
    }
    return String(valor);
  };

  // Detectar todos los cambios
const detectarCambios = (): Cambio[] => {
  if (!venta || !ventaOriginal) return [];

  const cambios: Cambio[] = [];
  const camposImportantes = [
    'numero_factura', 'fecha', 'cliente_id', 'vendedor_id', 'tipo_venta',
    'gravado', 'impuesto', 'exento', 'total', 'estatus', 'condicion_pago',
    'forma_pago', 'banco', 'referencia_pago', 'numero_recibo',
    'orden_compra', 'pre_compromiso', 'compromiso', 'devengado',  // ✅ AGREGADOS
    'f01', 'exonerado', 'retencion'  // ✅ AGREGADOS
  ];

  const nombresCampos: { [key: string]: string } = {
    numero_factura: 'Número de Factura',
    fecha: 'Fecha',
    cliente_id: 'Cliente',
    vendedor_id: 'Vendedor',
    tipo_venta: 'Tipo de Venta',
    gravado: 'Gravado',
    impuesto: 'Impuesto',
    exento: 'Exento',
    total: 'Total',
    estatus: 'Estatus',
    condicion_pago: 'Condición de Pago',
    forma_pago: 'Forma de Pago',
    banco: 'Banco',
    referencia_pago: 'Número de Referencia',
    numero_recibo: 'Número de Recibo',
    orden_compra: 'Orden de Compra',  // ✅ AGREGADO
    pre_compromiso: 'Pre-Compromiso',  // ✅ AGREGADO
    compromiso: 'Compromiso',  // ✅ AGREGADO
    devengado: 'Devengado',  // ✅ AGREGADO
    f01: 'F-01',  // ✅ AGREGADO
    exonerado: 'Exonerado',  // ✅ AGREGADO
    retencion: 'Retención'  // ✅ AGREGADO
  };

  camposImportantes.forEach(campo => {
    const valorOriginal = ventaOriginal[campo as keyof Venta];
    const valorNuevo = venta[campo as keyof Venta];

    if (valorOriginal !== valorNuevo) {
      cambios.push({
        campo: nombresCampos[campo] || campo,
        anterior: formatearValorCambio(campo, valorOriginal),
        nuevo: formatearValorCambio(campo, valorNuevo)
      });
    }
  });

  return cambios;
};

  // Formatear valor para mostrar en resumen
  const formatearValorCambio = (campo: string, valor: any): string => {
    if (valor === null || valor === undefined || valor === '') return '(vacío)';
    
    if (['gravado', 'impuesto', 'exento', 'total'].includes(campo)) {
      return formatearMoneda(Number(valor));
    } else if (campo === 'cliente_id') {
      const cliente = clientes.find(c => c.id === Number(valor));
      return cliente?.nombre || 'N/A';
    } else if (campo === 'vendedor_id') {
      const vendedor = vendedores.find(v => v.id === Number(valor));
      return vendedor?.nombre || 'Sin vendedor';
    } else if (campo === 'fecha') {
      return formatearFecha(String(valor));
    }
    
    return String(valor);
  };

  // Intentar guardar cambios
  const intentarGuardar = () => {
    const cambios = detectarCambios();

    if (cambios.length === 0) {
      toast.error('No hay cambios para guardar');
      return;
    }

    // Mostrar modal de resumen
    setModalResumenFinal({
      isOpen: true,
      cambios
    });
  };

  // Guardar cambios definitivamente
const guardarCambios = async () => {
  if (!venta) return;



   // 🔧 Convertir strings a números para evitar warnings de MySQL
  const ventaLimpia = {
    ...venta,
    gravado: Number(venta.gravado),
    impuesto: Number(venta.impuesto),
    exento: Number(venta.exento),
    monto_exonerado: Number(venta.monto_exonerado || 0),
    total: Number(venta.total),
    cliente_id: Number(venta.cliente_id),
    vendedor_id: venta.vendedor_id ? Number(venta.vendedor_id) : null,
  };

  console.log('=== 🔍 DIAGNÓSTICO DE GUARDADO ===');
  console.log('📤 Venta completa que se enviará:', venta);
  console.log('📤 Estatus que se enviará:', venta.estatus);
  console.log('📤 Banco que se enviará:', venta.banco);

  try {
    const response = await ventasService.actualizar(venta.id, venta);
    console.log('✅ Respuesta del servidor:', response);
    
    toast.success('✅ Cambios guardados correctamente');
    setModalResumenFinal({ isOpen: false, cambios: [] });
    
    // Recargar los datos desde la BD para verificar
    await cargarDatos();
    setModoEdicion(false);
  } catch (error: any) {
    console.error('❌ ERROR:', error);
    console.error('❌ Respuesta del error:', error.response);
    toast.error('Error al guardar los cambios');
  }
};

  if (cargando) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl text-gray-600">Cargando...</div>
      </div>
    );
  }

  if (!venta) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl text-red-600">Venta no encontrada</div>
      </div>
    );
  }

  const esAnulada = venta.estatus === 'ANULADA';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {modoEdicion ? '✏️ Editando Venta' : '👁️ Detalles de Venta'}
              </h1>
              <p className="text-gray-600 mt-1">
                Factura: <span className="font-semibold">{venta.numero_factura}</span>
              </p>
            </div>
            
            <div className="flex gap-3">
              {!modoEdicion ? (
                <>
                  <button
                    onClick={() => navigate('/ventas')}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    ← Volver
                  </button>
                  {!esAnulada && (
                    <button
                      onClick={habilitarEdicion}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      ✏️ Habilitar Edición
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={cancelarEdicion}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={intentarGuardar}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                  >
                    💾 Guardar Cambios
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-lg shadow-md p-6">
          {/* Sección 1: Información de Factura */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
              📋 Información de Factura
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Factura *
                </label>
                <input
                  type="text"
                  name="numero_factura"
                  value={venta.numero_factura}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha *
                </label>
               <input
  type="date"
  name="fecha"
  value={venta.fecha.split('T')[0]}
  onChange={handleChange}
  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Venta *
                </label>
                <select
                  name="tipo_venta"
                  value={venta.tipo_venta}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                >
                  <option value="OFICINA">OFICINA</option>
                  <option value="ESTADO">ESTADO</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sección 2: Cliente y Vendedor */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
              👥 Cliente y Vendedor
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Cliente *
  </label>
  {modoEdicion ? (
    <ClienteSearch
      value={String(venta.cliente_id)}
      onSelect={(clienteId: string) => {
        setVenta(prev => prev ? { ...prev, cliente_id: Number(clienteId) } : null);
      }}
      required={true}
    />
  ) : (
    <input
      type="text"
      value={venta.cliente_nombre}
      disabled
      className="w-full px-3 py-2 border rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
    />
  )}
</div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vendedor
                </label>
                <select
                  name="vendedor_id"
                  value={venta.vendedor_id || ''}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                >
                  <option value="">Sin vendedor</option>
                  {vendedores.map(vendedor => (
                    <option key={vendedor.id} value={vendedor.id}>
                      {vendedor.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Sección 3: Montos */}
<div className="mb-8">
  <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
    💰 Montos
  </h2>
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Gravado
      </label>
     <input
  type="text"  // 👈 Cambiar de "number" a "text"
  step="0.01"
  name="gravado"
  value={venta.gravado || ''}  // 👈 Mostrar vacío si es 0
  onChange={handleChange}
  disabled={!modoEdicion}
  className={`w-full px-3 py-2 border rounded-lg ${
    !modoEdicion 
      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
  }`}
/>
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Exento
      </label>
      <input
        type="number"
        step="0.01"
        name="exento"
        value={venta.exento}
        onChange={handleChange}
        disabled={!modoEdicion}
        className={`w-full px-3 py-2 border rounded-lg ${
          !modoEdicion 
            ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
            : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
        }`}
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Monto Exonerado
      </label>
      <input
        type="number"
        step="0.01"
        name="monto_exonerado"
        value={venta.monto_exonerado || 0}
        onChange={handleChange}
        disabled={!modoEdicion}
        className={`w-full px-3 py-2 border rounded-lg ${
          !modoEdicion 
            ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
            : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
        }`}
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Subtotal * (Calculado)
      </label>
      <input
        type="text"
        value={formatearMoneda(venta.subtotal || 0)}
        disabled
        className="w-full px-3 py-2 border rounded-lg bg-green-50 text-green-900 font-bold cursor-not-allowed"
      />
    </div>

   <div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Impuesto (15% - Calculado)
  </label>
  <input
    type="text"
    value={formatearMoneda(venta.impuesto)}
    disabled
    className="w-full px-3 py-2 border rounded-lg bg-yellow-50 text-yellow-900 font-bold cursor-not-allowed"
  />
</div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Total * (Calculado)
      </label>
      <input
        type="text"
        value={formatearMoneda(venta.total)}
        disabled
        className="w-full px-3 py-2 border rounded-lg bg-blue-50 text-blue-900 font-bold cursor-not-allowed"
      />
    </div>
  </div>
</div>

          {/* Sección 4: Estatus y Pago */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
              📄 Estatus y Forma de Pago
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estatus *
                </label>
                <select
                  name="estatus"
                  value={venta.estatus}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                >
                  <option value="PENDIENTE">PENDIENTE</option>
                  <option value="PAGADO">PAGADO</option>
                  <option value="VENCIDO">VENCIDO</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Condición de Pago *
                </label>
                <select
                  name="condicion_pago"
                  value={venta.condicion_pago}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                >
                  <option value="CONTADO">CONTADO</option>
                  <option value="CREDITO 30">CREDITO 30</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Forma de Pago
                </label>
                <select
                  name="forma_pago"
                  value={venta.forma_pago || ''}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                >
                  <option value="">Seleccione</option>
                  <option value="EFECTIVO">EFECTIVO</option>
                  <option value="CHEQUE">CHEQUE</option>
                  <option value="TRANSFERENCIA">TRANSFERENCIA</option>
                </select>
              </div>

              {(venta.forma_pago === 'CHEQUE' || venta.forma_pago === 'TRANSFERENCIA') && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Banco
                    </label>
                    <select
                      name="banco"
                      value={venta.banco || ''}
                      onChange={handleChange}
                      disabled={!modoEdicion}
                      className={`w-full px-3 py-2 border rounded-lg ${
                        !modoEdicion 
                          ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                          : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                      }`}
                    >
                      <option value="">Seleccione banco</option>
                      <option value="BAC">BAC</option>
                      <option value="OCCIDENTE">Occidente</option>
                      <option value="ATLANTIDA">Atlántida</option>
                      <option value="FICOHSA">Ficohsa</option>
                      <option value="CUSCATLAN">Cuscatlán</option>
                      <option value="BANPAIS">BanPais</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Número de Referencia
                    </label>
                   <input
  type="text"
  name="referencia_pago"
  value={venta.referencia_pago || ''}
                      onChange={handleChange}
                      disabled={!modoEdicion}
                      className={`w-full px-3 py-2 border rounded-lg ${
                        !modoEdicion 
                          ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                          : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                      }`}
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Recibo
                </label>
                <input
                  type="text"
                  name="numero_recibo"
                  value={venta.numero_recibo || ''}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Sección 5: Información Adicional */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
              📋 Información Adicional
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Orden de Compra
                </label>
                <input
                  type="text"
                  name="orden_compra"
                  value={venta.orden_compra || ''}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  placeholder="Ej: OC-2025-001"
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pre-Compromiso
                </label>
                <input
                  type="text"
                  name="pre_compromiso"
                  value={venta.pre_compromiso || ''}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  placeholder="Solo números"
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Compromiso
                </label>
                <input
                  type="text"
                  name="compromiso"
                  value={venta.compromiso || ''}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  placeholder="Solo números"
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Devengado
                </label>
                <input
                  type="text"
                  name="devengado"
                  value={venta.devengado || ''}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  placeholder="Solo números"
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  F-01
                </label>
                <select
                  name="f01"
                  value={venta.f01 || ''}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                >
                  <option value="">Seleccione</option>
                  <option value="SI">SÍ</option>
                  <option value="NO">NO</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Exonerado
                </label>
                <select
                  name="exonerado"
                  value={venta.exonerado || ''}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                >
                  <option value="">-</option>
                  <option value="SI">SÍ</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Retención
                </label>
                <select
                  name="retencion"
                  value={venta.retencion || ''}
                  onChange={handleChange}
                  disabled={!modoEdicion}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    !modoEdicion 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500'
                  }`}
                >
                  <option value="">-</option>
                  <option value="SI">SÍ</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de confirmación de campo crítico */}
      <ModalConfirmacion
        isOpen={modalCampoCritico.isOpen}
        titulo="⚠️ Confirmación de Cambio"
        mensaje={`¿Estás seguro de cambiar el campo "${modalCampoCritico.campo}"?`}
        cambios={[
          {
            campo: modalCampoCritico.campo,
            anterior: modalCampoCritico.valorAnterior,
            nuevo: modalCampoCritico.valorNuevo
          }
        ]}
        onConfirmar={modalCampoCritico.callback}
        onCancelar={() => setModalCampoCritico({ ...modalCampoCritico, isOpen: false })}
      />

      {/* Modal de resumen final de cambios */}
      <ModalConfirmacion
        isOpen={modalResumenFinal.isOpen}
        titulo="📝 CAMBIOS QUE SE GUARDARÁN"
        mensaje="Revisa los cambios antes de guardar definitivamente:"
        cambios={modalResumenFinal.cambios}
        onConfirmar={guardarCambios}
        onCancelar={() => setModalResumenFinal({ isOpen: false, cambios: [] })}
      />
    </div>
  );
}