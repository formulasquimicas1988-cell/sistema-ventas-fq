// ============================================
// 📄 ARCHIVO: honduras.config.ts
// 📋 PROPÓSITO: Configuración regional para Honduras
// 🏢 EMPRESA: Fórmulas Químicas (FQ)
// ============================================

export const HONDURAS_CONFIG = {
  // Datos de la empresa
  empresa: {
    nombre: 'Fórmulas Químicas',
    nombreCorto: 'FQ',
    slogan: 'N°1 EN SERVICIOS Y CALIDAD',
  },

  // Configuración de país
  pais: {
    nombre: 'Honduras',
    codigo: 'HN',
    zonaHoraria: 'America/Tegucigalpa',
  },

  // Configuración de moneda
  moneda: {
    nombre: 'Lempira',
    codigo: 'HNL',
    simbolo: 'L',
    decimales: 2,
  },

  // Configuración de fechas
  fecha: {
    formato: 'DD/MM/YYYY',
    formatoConHora: 'DD/MM/YYYY HH:mm',
    idioma: 'es-HN',
  },

  // Impuestos (para uso futuro)
  impuestos: {
    isv: {
      nombre: 'Impuesto Sobre Ventas',
      tasa: 0.15, // 15%
    },
  },

  // Colores corporativos
  colores: {
    primario: '#0066CC',
    secundario: '#00A86B',
    acento: '#FF6B35',
  },
};

// Función para formatear moneda
export const formatearMoneda = (monto: number): string => {
  return `${HONDURAS_CONFIG.moneda.simbolo} ${monto.toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

// Función para formatear fecha
export const formatearFecha = (fecha: Date | string): string => {
  const fechaObj = typeof fecha === 'string' ? new Date(fecha) : fecha;
  
  const dia = String(fechaObj.getDate()).padStart(2, '0');
  const mes = String(fechaObj.getMonth() + 1).padStart(2, '0');
  const anio = fechaObj.getFullYear();
  
  return `${dia}/${mes}/${anio}`;
};