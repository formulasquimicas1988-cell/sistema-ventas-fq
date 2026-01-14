// ============================================
// 📄 ARCHIVO: exportarExcel.ts
// 📋 PROPÓSITO: Utilidades para exportar ventas a Excel
// ============================================

import * as XLSX from 'xlsx';

interface VentaExport {
  id: number;
  fecha: string;
  numero_factura: string;
  cliente_nombre: string;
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
  anulada: number | boolean;
  fecha_anulacion: string | null;
}

export const exportarVentasAExcel = (
  ventas: VentaExport[],
  nombreArchivo: string = 'Ventas'
) => {
  // Preparar datos para Excel
  const datos = ventas.map(venta => {
    const esAnulada = Boolean(venta.anulada);
    
    return {
      'Fecha': venta.fecha.split('T')[0],
      'N° Factura': venta.numero_factura,
      'Cliente': esAnulada ? '-' : venta.cliente_nombre,
      'Vendedor': esAnulada ? '-' : (venta.vendedor_nombre || '-'),
      'Tipo Venta': venta.tipo_venta,
      'Gravado': esAnulada ? 0 : Number(venta.gravado),
      'Impuesto': esAnulada ? 0 : Number(venta.impuesto),
      'Exento': esAnulada ? 0 : Number(venta.exento),
      'M. Exonerado': esAnulada ? 0 : Number(venta.monto_exonerado || 0),
      'Subtotal': esAnulada ? 0 : Number(venta.subtotal),
      'Total': esAnulada ? 0 : Number(venta.total),
      'Estatus': esAnulada ? 'ANULADA' : venta.estatus,
      'Condición Pago': esAnulada ? '-' : venta.condicion_pago,
      'Forma Pago': esAnulada ? '-' : (venta.forma_pago || '-'),
      'Banco': esAnulada ? '-' : (venta.banco || '-'),
      'N° Referencia': esAnulada ? '-' : (venta.referencia_pago || '-'),
      'N° Recibo': esAnulada ? '-' : (venta.numero_recibo || '-'),
      'Orden Compra': esAnulada ? '-' : (venta.orden_compra || '-'),
      'Pre-Compromiso': esAnulada ? '-' : (venta.pre_compromiso || '-'),
      'Compromiso': esAnulada ? '-' : (venta.compromiso || '-'),
      'Devengado': esAnulada ? '-' : (venta.devengado || '-'),
      'F-01': esAnulada ? '-' : (venta.f01 || '-'),
      'Exonerado': esAnulada ? '-' : (venta.exonerado || '-'),
      'Retención': esAnulada ? '-' : (venta.retencion || '-'),
      'ANULADA': esAnulada ? 'SÍ' : 'NO',
      'Fecha Anulación': venta.fecha_anulacion ? venta.fecha_anulacion.split('T')[0] : '-'
    };
  });

  // Calcular totales (solo ventas activas)
  const ventasActivas = ventas.filter(v => !Boolean(v.anulada));
  const totales = {
    'Fecha': '',
    'N° Factura': '',
    'Cliente': '',
    'Vendedor': 'TOTALES:',
    'Tipo Venta': '',
    'Gravado': ventasActivas.reduce((sum, v) => sum + Number(v.gravado || 0), 0),
    'Impuesto': ventasActivas.reduce((sum, v) => sum + Number(v.impuesto || 0), 0),
    'Exento': ventasActivas.reduce((sum, v) => sum + Number(v.exento || 0), 0),
    'M. Exonerado': ventasActivas.reduce((sum, v) => sum + Number(v.monto_exonerado || 0), 0),
    'Subtotal': ventasActivas.reduce((sum, v) => sum + Number(v.subtotal || 0), 0),
    'Total': ventasActivas.reduce((sum, v) => sum + Number(v.total || 0), 0),
    'Estatus': '',
    'Condición Pago': '',
    'Forma Pago': '',
    'Banco': '',
    'N° Referencia': '',
    'N° Recibo': '',
    'Orden Compra': '',
    'Pre-Compromiso': '',
    'Compromiso': '',
    'Devengado': '',
    'F-01': '',
    'Exonerado': '',
    'Retención': '',
    'ANULADA': '',
    'Fecha Anulación': ''
  };

  // Agregar fila de totales
  datos.push(totales);

  // Agregar resumen
  datos.push({
    'Fecha': '',
    'N° Factura': '',
    'Cliente': '',
    'Vendedor': '',
    'Tipo Venta': '',
    'Gravado': null as any,
    'Impuesto': null as any,
    'Exento': null as any,
    'M. Exonerado': null as any,
    'Subtotal': null as any,
    'Total': null as any,
    'Estatus': '',
    'Condición Pago': '',
    'Forma Pago': '',
    'Banco': '',
    'N° Referencia': '',
    'N° Recibo': '',
    'Orden Compra': '',
    'Pre-Compromiso': '',
    'Compromiso': '',
    'Devengado': '',
    'F-01': '',
    'Exonerado': '',
    'Retención': '',
    'ANULADA': '',
    'Fecha Anulación': ''
  });

  datos.push({
    'Fecha': 'RESUMEN:',
    'N° Factura': `Total Facturas: ${ventas.length}`,
    'Cliente': `Ventas Activas: ${ventasActivas.length}`,
    'Vendedor': `Facturas Anuladas: ${ventas.length - ventasActivas.length}`,
    'Tipo Venta': '',
    'Gravado': null as any,
    'Impuesto': null as any,
    'Exento': null as any,
    'M. Exonerado': null as any,
    'Subtotal': null as any,
    'Total': null as any,
    'Estatus': '',
    'Condición Pago': '',
    'Forma Pago': '',
    'Banco': '',
    'N° Referencia': '',
    'N° Recibo': '',
    'Orden Compra': '',
    'Pre-Compromiso': '',
    'Compromiso': '',
    'Devengado': '',
    'F-01': '',
    'Exonerado': '',
    'Retención': '',
    'ANULADA': '',
    'Fecha Anulación': ''
  });

  // Crear libro de Excel
  const ws = XLSX.utils.json_to_sheet(datos);

  // Ajustar ancho de columnas
  const columnWidths = [
    { wch: 12 }, // Fecha
    { wch: 20 }, // N° Factura
    { wch: 35 }, // Cliente
    { wch: 20 }, // Vendedor
    { wch: 12 }, // Tipo Venta
    { wch: 15 }, // Gravado
    { wch: 15 }, // Impuesto
    { wch: 15 }, // Exento
    { wch: 15 }, // M. Exonerado
    { wch: 15 }, // Subtotal
    { wch: 15 }, // Total
    { wch: 12 }, // Estatus
    { wch: 15 }, // Condición Pago
    { wch: 15 }, // Forma Pago
    { wch: 12 }, // Banco
    { wch: 15 }, // N° Referencia
    { wch: 15 }, // N° Recibo
    { wch: 15 }, // Orden Compra
    { wch: 15 }, // Pre-Compromiso
    { wch: 15 }, // Compromiso
    { wch: 15 }, // Devengado
    { wch: 10 }, // F-01
    { wch: 12 }, // Exonerado
    { wch: 12 }, // Retención
    { wch: 10 }, // ANULADA
    { wch: 15 }, // Fecha Anulación
  ];
  ws['!cols'] = columnWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Ventas');

  // Descargar archivo
  XLSX.writeFile(wb, `${nombreArchivo}.xlsx`);
};