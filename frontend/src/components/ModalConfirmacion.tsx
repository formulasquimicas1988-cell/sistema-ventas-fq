// ============================================
// 📄 ARCHIVO: ModalConfirmacion.tsx
// 📋 PROPÓSITO: Modal para confirmar cambios
// ============================================

interface ModalConfirmacionProps {
  isOpen: boolean;
  titulo: string;
  mensaje: string;
  cambios?: { campo: string; anterior: any; nuevo: any }[];
  onConfirmar: () => void;
  onCancelar: () => void;
}

export default function ModalConfirmacion({
  isOpen,
  titulo,
  mensaje,
  cambios,
  onConfirmar,
  onCancelar
}: ModalConfirmacionProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-yellow-50 px-6 py-3 border-b border-yellow-200 flex-shrink-0">
          <h3 className="text-lg font-semibold text-yellow-800 flex items-center gap-2">
            <span className="text-xl">⚠️</span>
            {titulo}
          </h3>
        </div>

        {/* Body con scroll */}
        <div className="px-6 py-4 overflow-y-auto flex-1">
          <p className="text-gray-700 mb-4 text-sm">{mensaje}</p>

          {/* Mostrar cambios si existen */}
          {cambios && cambios.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-3 space-y-2">
              {cambios.map((cambio, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-3 py-1.5">
                  <div className="font-semibold text-gray-800 text-sm mb-1">
                    {cambio.campo}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="text-red-600">
                      <span className="font-medium">Anterior:</span> {cambio.anterior || '(vacío)'}
                    </div>
                    <div className="text-green-600">
                      <span className="font-medium">Nuevo:</span> {cambio.nuevo || '(vacío)'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 border-t flex justify-end gap-3 flex-shrink-0">
          <button
            onClick={onCancelar}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
          >
            ✓ Confirmar cambios
          </button>
        </div>
      </div>
    </div>
  );
}