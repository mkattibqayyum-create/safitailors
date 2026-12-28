import { useState, type FormEvent } from 'react';
import { AlertTriangle, Minus, Plus } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { formatPKR, getLowStockItems } from '../../utils/tailorMath';

export function InventoryModule() {
  const { inventory, updateInventoryQty, addInventoryItem } = useAtelier();
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [quantity, setQuantity] = useState('20');
  const [reorderThreshold, setReorderThreshold] = useState('10');
  const [unitCost, setUnitCost] = useState('150');

  const lowStock = getLowStockItems(inventory);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addInventoryItem({
      name: name.trim(),
      sku: sku.trim() || `MAT-${Date.now().toString().slice(-3)}`,
      unit: unit.trim() || 'pcs',
      quantity: Math.max(0, Number(quantity) || 0),
      reorderThreshold: Math.max(0, Number(reorderThreshold) || 0),
      unitCost: Math.max(0, Number(unitCost) || 0),
    });
    setName('');
    setSku('');
  };

  return (
    <div className="flex flex-col gap-6">
      {lowStock.length > 0 && (
        <div className="rounded-[14px] border border-[#BA1A1A]/30 bg-[#FFDAD6]/60 px-5 py-3.5 flex items-center gap-3 text-[13px] text-[#93000A]">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>
            <strong>{lowStock.length} raw materials</strong> are at or below minimum reorder threshold:{' '}
            {lowStock.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(', ')}.
          </span>
        </div>
      )}

      <div className="rounded-[16px] border border-[#DAC0C2] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#FFF8F7] border-b border-[#DAC0C2] text-[11px] uppercase tracking-wider text-[#544244]">
                <th className="py-3 px-5">Material</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4 text-right">Unit Cost</th>
                <th className="py-3 px-4 text-right">Reorder At</th>
                <th className="py-3 px-4 text-center">Current Stock</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5E4E5]">
              {inventory.map((item) => {
                const isLow = item.quantity <= item.reorderThreshold;
                return (
                  <tr key={item.id} className="hover:bg-[#FFF8F7]">
                    <td className="py-3.5 px-5 font-bold text-[#22191A]">{item.name}</td>
                    <td className="py-3.5 px-4 font-mono text-[12px] text-[#7D571B]">{item.sku}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">{formatPKR(item.unitCost)}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#544244]">
                      {item.reorderThreshold} {item.unit}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateInventoryQty(item.id, item.quantity - 1)}
                          aria-label={`Decrease ${item.name}`}
                          className="w-7 h-7 rounded-full border border-[#DAC0C2] flex items-center justify-center hover:bg-[#FFF0F1] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono font-bold tabular-nums w-14 text-center">
                          {item.quantity} {item.unit}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateInventoryQty(item.id, item.quantity + 1)}
                          aria-label={`Increase ${item.name}`}
                          className="w-7 h-7 rounded-full border border-[#DAC0C2] flex items-center justify-center hover:bg-[#FFF0F1] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`text-[12px] font-bold ${
                          isLow ? 'text-[#BA1A1A]' : 'text-[#004425]'
                        }`}
                      >
                        {isLow ? 'Low Stock — Reorder' : 'Nominal'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Material Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-[16px] border border-[#DAC0C2] bg-white p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
      >
        <label className="sm:col-span-2 flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Material Name</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Satin Coat Lining"
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Unit</span>
          <input
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="meters"
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Qty</span>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px] font-mono tabular-nums"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Reorder Min</span>
          <input
            type="number"
            value={reorderThreshold}
            onChange={(e) => setReorderThreshold(e.target.value)}
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px] font-mono tabular-nums"
          />
        </label>
        <button
          type="submit"
          className="rounded-full bg-[#4E051A] text-white px-5 py-2.5 text-[12px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
        >
          Add Item
        </button>
      </form>
    </div>
  );
}
