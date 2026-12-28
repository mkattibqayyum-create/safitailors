import { useState, type FormEvent } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';

export function RatesEngineModule() {
  const { rates, updateRate, addRateItem } = useAtelier();
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<'base' | 'addon'>('addon');
  const [newPrice, setNewPrice] = useState('450');
  const [newKarigar, setNewKarigar] = useState('200');
  const [savedId, setSavedId] = useState('');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addRateItem({
      name: newName.trim(),
      type: newType,
      price: Math.max(0, Number(newPrice) || 0),
      karigarPayout: Math.max(0, Number(newKarigar) || 0),
      description: 'Custom rate item synced with storefront & AI concierge',
    });
    setNewName('');
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-[14px] border border-[#DAC0C2] bg-[#FFF0F1] px-5 py-3.5 flex items-center gap-3 text-[13px] text-[#4E051A]">
        <RefreshCw className="w-4 h-4 shrink-0" />
        <span>
          Changes here sync immediately with the <strong>Online Storefront Pricing</strong>, Custom Order Estimator, and <strong>AI Chatbot Rates Lookup</strong>.
        </span>
      </div>

      <div className="rounded-[16px] border border-[#DAC0C2] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#FFF8F7] border-b border-[#DAC0C2] text-[11px] uppercase tracking-wider text-[#544244]">
                <th className="py-3 px-5">Service / Styling Modifier</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Customer Price (PKR)</th>
                <th className="py-3 px-4">Karigar Payout (PKR)</th>
                <th className="py-3 px-5">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5E4E5]">
              {rates.map((rate) => (
                <tr key={rate.id} className="hover:bg-[#FFF8F7]">
                  <td className="py-3 px-5">
                    <div className="font-bold text-[#22191A]">{rate.name}</div>
                    {rate.description && (
                      <div className="text-[11px] text-[#544244]">{rate.description}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 capitalize text-[#7D571B] font-bold text-[12px]">
                    {rate.type === 'base' ? 'Base Suit' : 'Add-On'}
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      value={rate.price}
                      aria-label={`Price for ${rate.name}`}
                      onChange={(e) => {
                        updateRate(rate.id, Number(e.target.value) || 0, rate.karigarPayout);
                        setSavedId(rate.id);
                      }}
                      className="w-28 rounded-[8px] border border-[#DAC0C2] bg-white px-2.5 py-1.5 font-mono font-bold tabular-nums focus:border-[#4E051A] focus:outline-none"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      value={rate.karigarPayout}
                      aria-label={`Karigar payout for ${rate.name}`}
                      onChange={(e) => {
                        updateRate(rate.id, rate.price, Number(e.target.value) || 0);
                        setSavedId(rate.id);
                      }}
                      className="w-28 rounded-[8px] border border-[#DAC0C2] bg-white px-2.5 py-1.5 font-mono tabular-nums focus:border-[#4E051A] focus:outline-none"
                    />
                  </td>
                  <td className="py-3 px-5 font-mono text-[12px] text-[#544244]">
                    {savedId === rate.id ? (
                      <span className="text-[#004425] font-bold">Synced</span>
                    ) : (
                      rate.updatedAt
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-[16px] border border-[#DAC0C2] bg-white p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
      >
        <label className="sm:col-span-2 flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">New Rate / Add-On Name</span>
          <input
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Hand-Rolled Pocket Square"
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Type</span>
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as 'base' | 'addon')}
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px] bg-white"
          >
            <option value="addon">Styling Add-On</option>
            <option value="base">Base Suit Rate</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Customer Price</span>
          <input
            type="number"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px] font-mono tabular-nums"
          />
        </label>
        <button
          type="submit"
          className="rounded-full bg-[#4E051A] text-white px-5 py-2.5 text-[12px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
        >
          Add Rate
        </button>
      </form>
    </div>
  );
}
