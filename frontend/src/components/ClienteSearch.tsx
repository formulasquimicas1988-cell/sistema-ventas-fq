import { useEffect, useRef, useState } from "react";
import { clientesService } from "../services/api.service";

type Cliente = { id: number; nombre: string; rtn?: string | null };

function useDebounce<T>(value: T, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function ClienteSearch({
  value,
  onSelect,
  required,
}: {
  value: string;
  onSelect: (clienteId: string) => void;
  required?: boolean;
}) {
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 250);

  const [items, setItems] = useState<Cliente[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);

  const boxRef = useRef<HTMLDivElement | null>(null);
  const isFirstRender = useRef(true); // NUEVO: Controlar primera carga

  // Limpiar cuando value está vacío
  useEffect(() => {
    if (value === "" || value === null || value === undefined) {
      setQ("");
      setSelectedCliente(null);
    }
  }, [value]);

  // Cerrar al click afuera
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Buscar en backend - MODIFICADO para no buscar en primera carga
  useEffect(() => {
    // NUEVO: Ignorar primera carga
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    let cancelled = false;

    const run = async () => {
  setLoading(true);
  try {
    const response = await clientesService.buscar(debouncedQ);
    const data = response.data || response || [];
    if (!cancelled) setItems(Array.isArray(data) ? data : []);
  } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    // Solo buscar si está abierto y hay texto
    if (open && debouncedQ.trim().length >= 1) {
      run();
    } else if (open && debouncedQ.trim().length === 0) {
      setItems([]);
    }

    return () => {
      cancelled = true;
    };
  }, [debouncedQ, open]);

  const pick = (c: Cliente) => {
    onSelect(String(c.id));
    setSelectedCliente(c);
    setQ(c.nombre);
    setOpen(false);
  };

  const clearSelection = () => {
    onSelect("");
    setSelectedCliente(null);
    setQ("");
  };

  return (
    <div className="w-full" ref={boxRef}>
      <div className="relative">
        {selectedCliente ? (
          <div className="flex items-center gap-2">
            <div className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50">
              <div className="font-medium text-gray-900">{selectedCliente.nombre}</div>
              {selectedCliente.rtn && (
                <div className="text-xs text-gray-500">RTN: {selectedCliente.rtn}</div>
              )}
            </div>
            <button
              type="button"
              onClick={clearSelection}
              className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg border border-red-200"
              title="Cambiar cliente"
            >
              ✕
            </button>
          </div>
        ) : (
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (!open) setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="Escribe para buscar cliente…"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        )}

        <input type="hidden" value={value} readOnly />

        {open && !selectedCliente && (
          <div className="absolute z-50 mt-2 w-full rounded-lg border border-gray-200 bg-white shadow-lg max-h-64 overflow-auto">
            {loading ? (
              <div className="px-3 py-2 text-sm text-gray-500">Buscando…</div>
            ) : items.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                {debouncedQ.trim() ? "No se encontraron clientes" : "Escribe para buscar (nombre o RTN)"}
              </div>
            ) : (
              items.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => pick(c)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 border-b last:border-b-0"
                >
                  <div className="font-medium">{c.nombre}</div>
                  {c.rtn ? (
                    <div className="text-xs text-gray-500">RTN: {c.rtn}</div>
                  ) : null}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}