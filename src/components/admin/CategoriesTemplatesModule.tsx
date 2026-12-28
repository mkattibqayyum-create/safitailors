import { useState, type FormEvent } from 'react';
import { Lock, Ruler, Trash2 } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { formatPKR } from '../../utils/tailorMath';

export function CategoriesTemplatesModule() {
  const { categories, addCategory, deleteCategory } = useAtelier();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState('5500');
  const [karigarRate, setKarigarRate] = useState('2000');
  const [fieldsCsv, setFieldsCsv] = useState('Neck, Chest, Waist, Shoulder, Sleeve, Length');
  const [notice, setNotice] = useState('');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const fields = fieldsCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    addCategory({
      name: name.trim(),
      description: description.trim() || 'Custom garment tailoring template',
      basePrice: Math.max(0, Number(basePrice) || 0),
      karigarRate: Math.max(0, Number(karigarRate) || 0),
      fields: fields.length > 0 ? fields : ['Chest', 'Waist', 'Length'],
    });
    setName('');
    setDescription('');
    setNotice('Custom category created and synced with the storefront booking form.');
  };

  const handleDelete = (id: string) => {
    const res = deleteCategory(id);
    if (!res.ok) {
      setNotice(res.error || 'Unable to delete category.');
    } else {
      setNotice('Custom category removed.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {notice && (
        <div className="rounded-[10px] border border-[#DAC0C2] bg-[#FFF0F1] px-4 py-2.5 text-[13px] font-bold text-[#4E051A]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-[16px] border border-[#DAC0C2] bg-white p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7D571B]">
                  {cat.isDefault ? 'Protected Default' : 'Custom Category'}
                </span>
                {cat.isDefault ? (
                  <Lock className="w-4 h-4 text-[#877274]" aria-label="Protected category" />
                ) : (
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                    className="text-[#BA1A1A] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <h3 className="font-headline text-[20px] text-[#22191A]">{cat.name}</h3>
              <p className="text-[13px] text-[#544244] mt-1">{cat.description}</p>
            </div>

            <div className="pt-3 border-t border-[#F5E4E5] flex items-center justify-between text-[13px]">
              <span className="inline-flex items-center gap-1.5 text-[#4E051A] font-bold tabular-nums">
                <Ruler className="w-4 h-4" />
                {cat.fields.length} fields
              </span>
              <span className="font-mono font-bold text-[#22191A] tabular-nums">
                {formatPKR(cat.basePrice)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Category */}
      <form
        onSubmit={handleAdd}
        className="rounded-[16px] border border-[#DAC0C2] bg-white p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
      >
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Category Name *</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Prince Coat"
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Base Price (PKR)</span>
          <input
            type="number"
            value={basePrice}
            onChange={(e) => setBasePrice(e.target.value)}
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px] font-mono tabular-nums"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Karigar Payout</span>
          <input
            type="number"
            value={karigarRate}
            onChange={(e) => setKarigarRate(e.target.value)}
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px] font-mono tabular-nums"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Measurement Fields (comma-separated)</span>
          <input
            value={fieldsCsv}
            onChange={(e) => setFieldsCsv(e.target.value)}
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px]"
          />
        </label>
        <label className="sm:col-span-2 lg:col-span-3 flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Description</span>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short storefront & template description"
            className="rounded-[8px] border border-[#DAC0C2] px-3 py-2 text-[13px]"
          />
        </label>
        <button
          type="submit"
          className="rounded-full bg-[#4E051A] text-white px-5 py-2.5 text-[12px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
        >
          Create Category
        </button>
      </form>
    </div>
  );
}
