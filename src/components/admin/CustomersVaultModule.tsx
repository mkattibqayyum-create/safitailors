import { useState, type FormEvent } from 'react';
import { History, Phone, Plus, Search, Users } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import type { MeasurementSet } from '../../types/tailor';
import { getInitials } from '../../utils/tailorMath';

type BodyZoneKey = 'neck' | 'shoulder' | 'chest' | 'waist' | 'sleeve' | 'length';

export function CustomersVaultModule() {
  const { customers, categories, addCustomer, addMeasurementSnapshot } = useAtelier();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(customers[0]?.id || '');
  const [activeZone, setActiveZone] = useState<BodyZoneKey>('chest');
  const [showAddCustomer, setShowAddCustomer] = useState(false);

  const [newCust, setNewCust] = useState({
    name: '',
    phone: '',
    address: '',
    headCustomerId: '',
    relationToHead: '',
    notes: '',
  });

  const [mCategory, setMCategory] = useState(categories[0]?.name || 'Shalwar Qameez');
  const [mValues, setMValues] = useState({
    neck: '16',
    chest: '40',
    waist: '34',
    shoulder: '18.5',
    sleeve: '25',
    length: '42',
    trouserLength: '40',
    pancha: '8',
    notes: '',
  });
  const [savedNotice, setSavedNotice] = useState('');

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.id.toLowerCase().includes(q)
    );
  });

  const selectedCustomer =
    customers.find((c) => c.id === selectedId) || filtered[0] || customers[0];

  const familyMembers = selectedCustomer
    ? customers.filter(
        (c) =>
          c.headCustomerId === selectedCustomer.id ||
          (selectedCustomer.headCustomerId && c.id === selectedCustomer.headCustomerId)
      )
    : [];

  const handleSelectCustomer = (id: string) => {
    setSelectedId(id);
    const c = customers.find((item) => item.id === id);
    const latest = c?.measurements[0];
    if (latest) {
      setMCategory(latest.garmentCategory);
      setMValues({
        neck: String(latest.neck || ''),
        chest: String(latest.chest || ''),
        waist: String(latest.waist || ''),
        shoulder: String(latest.shoulder || ''),
        sleeve: String(latest.sleeve || ''),
        length: String(latest.length || ''),
        trouserLength: String(latest.trouserLength || ''),
        pancha: String(latest.pancha || ''),
        notes: '',
      });
    }
    setSavedNotice('');
  };

  const handleCreateCustomer = (e: FormEvent) => {
    e.preventDefault();
    if (!newCust.name.trim() || !newCust.phone.trim()) return;
    const created = addCustomer({
      name: newCust.name.trim(),
      phone: newCust.phone.trim(),
      address: newCust.address.trim() || undefined,
      headCustomerId: newCust.headCustomerId || undefined,
      relationToHead: newCust.relationToHead.trim() || undefined,
      notes: newCust.notes.trim() || undefined,
    });
    setSelectedId(created.id);
    setShowAddCustomer(false);
    setNewCust({ name: '', phone: '', address: '', headCustomerId: '', relationToHead: '', notes: '' });
  };

  const handleSaveMeasurement = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    addMeasurementSnapshot(selectedCustomer.id, {
      garmentCategory: mCategory,
      neck: Number(mValues.neck) || 0,
      chest: Number(mValues.chest) || 0,
      waist: Number(mValues.waist) || 0,
      shoulder: Number(mValues.shoulder) || 0,
      sleeve: Number(mValues.sleeve) || 0,
      length: Number(mValues.length) || 0,
      trouserLength: Number(mValues.trouserLength) || undefined,
      pancha: Number(mValues.pancha) || undefined,
      notes: mValues.notes.trim() || 'Recorded via anatomical body diagram',
      recordedBy: 'Master Katib',
    });
    setMValues((prev) => ({ ...prev, notes: '' }));
    setSavedNotice('Immutable measurement snapshot archived to client audit log.');
  };

  const bodyZones: { key: BodyZoneKey; label: string; cx: number; cy: number }[] = [
    { key: 'neck', label: 'Neck', cx: 100, cy: 52 },
    { key: 'shoulder', label: 'Shoulder', cx: 142, cy: 76 },
    { key: 'chest', label: 'Chest', cx: 100, cy: 108 },
    { key: 'sleeve', label: 'Sleeve', cx: 42, cy: 142 },
    { key: 'waist', label: 'Waist', cx: 100, cy: 158 },
    { key: 'length', label: 'Length', cx: 100, cy: 215 },
  ];

  const latestSnapshot: MeasurementSet | undefined = selectedCustomer?.measurements[0];

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label className="relative flex-1 max-w-md flex items-center">
          <span className="sr-only">Search customers</span>
          <Search className="w-4 h-4 absolute left-3.5 text-[#544244]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, mobile, or CUST ID..."
            className="w-full rounded-full border border-[#DAC0C2] bg-white pl-10 pr-4 py-2 text-[14px] focus:border-[#4E051A] focus:outline-none"
          />
        </label>
        <button
          type="button"
          onClick={() => setShowAddCustomer((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4E051A] text-white px-5 py-2.5 text-[12px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Add Customer Form */}
      {showAddCustomer && (
        <form
          onSubmit={handleCreateCustomer}
          className="rounded-[16px] border border-[#DAC0C2] bg-white p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <input
            required
            placeholder="Full Name *"
            value={newCust.name}
            onChange={(e) => setNewCust((p) => ({ ...p, name: e.target.value }))}
            className="rounded-[10px] border border-[#DAC0C2] px-3 py-2 text-[13px]"
          />
          <input
            required
            placeholder="Mobile Number *"
            value={newCust.phone}
            onChange={(e) => setNewCust((p) => ({ ...p, phone: e.target.value }))}
            className="rounded-[10px] border border-[#DAC0C2] px-3 py-2 text-[13px] font-mono"
          />
          <input
            placeholder="Address"
            value={newCust.address}
            onChange={(e) => setNewCust((p) => ({ ...p, address: e.target.value }))}
            className="rounded-[10px] border border-[#DAC0C2] px-3 py-2 text-[13px]"
          />
          <select
            value={newCust.headCustomerId}
            onChange={(e) => setNewCust((p) => ({ ...p, headCustomerId: e.target.value }))}
            className="rounded-[10px] border border-[#DAC0C2] px-3 py-2 text-[13px] bg-white"
          >
            <option value="">Primary Account (no family head)</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                Link under: {c.name} ({c.id})
              </option>
            ))}
          </select>
          <input
            placeholder="Relation (e.g. Son, Brother)"
            value={newCust.relationToHead}
            onChange={(e) => setNewCust((p) => ({ ...p, relationToHead: e.target.value }))}
            className="rounded-[10px] border border-[#DAC0C2] px-3 py-2 text-[13px]"
          />
          <button
            type="submit"
            className="rounded-full bg-[#4E051A] text-white px-5 py-2 text-[12px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
          >
            Save Customer
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* CRM List */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {filtered.map((c) => {
            const active = selectedCustomer?.id === c.id;
            return (
              <div
                key={c.id}
                className={`rounded-[14px] border p-4 transition-colors ${
                  active
                    ? 'border-[#4E051A] bg-[#FFF0F1]'
                    : 'border-[#DAC0C2] bg-white hover:border-[#4E051A]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleSelectCustomer(c.id)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#4E051A] text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                      {getInitials(c.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-[14px] text-[#22191A] truncate">
                        {c.name}
                      </div>
                      <div className="font-mono text-[11px] text-[#7D571B]">{c.id}</div>
                      {c.headCustomerId && (
                        <div className="text-[11px] text-[#544244]">
                          Family ({c.relationToHead || 'Member'}) of {c.headCustomerId}
                        </div>
                      )}
                    </div>
                  </button>
                  <a
                    href={`tel:${c.phone}`}
                    aria-label={`Call ${c.name}`}
                    className="w-9 h-9 rounded-full border border-[#DAC0C2] bg-white flex items-center justify-center text-[#004425] hover:bg-[#FBEAEB] shrink-0"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
                <div className="mt-2 pt-2 border-t border-[#F5E4E5] flex items-center justify-between text-[12px] text-[#544244]">
                  <span className="font-mono">{c.phone}</span>
                  <span>{c.measurements.length} snapshots</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Body Measurement Diagram & Audit Log */}
        {selectedCustomer && (
          <div className="lg:col-span-8 flex flex-col gap-5">
            <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#F5E4E5]">
                <div>
                  <div className="text-[12px] font-mono text-[#7D571B]">{selectedCustomer.id}</div>
                  <h2 className="font-headline text-[22px] text-[#22191A]">
                    {selectedCustomer.name}
                  </h2>
                  <p className="text-[13px] text-[#544244]">
                    {selectedCustomer.phone} · {selectedCustomer.address || 'Lahore'}
                  </p>
                </div>
                {familyMembers.length > 0 && (
                  <div className="inline-flex items-center gap-2 text-[12px] text-[#4E051A] bg-[#FFF0F1] px-3 py-1.5 rounded-lg border border-[#DAC0C2]">
                    <Users className="w-3.5 h-3.5" />
                    <span>
                      Linked: {familyMembers.map((f) => f.name).join(', ')}
                    </span>
                  </div>
                )}
              </div>

              {/* Anatomical Diagram + Entry Form */}
              <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 flex flex-col items-center">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#544244] mb-2">
                    Tap Body Zone to Record
                  </div>
                  <svg
                    viewBox="0 0 200 280"
                    className="w-full max-w-[210px] h-auto select-none"
                    aria-label="Interactive human body measurement diagram"
                  >
                    {/* Minimalist tailor silhouette */}
                    <circle cx="100" cy="28" r="18" fill="#FBEAEB" stroke="#4E051A" strokeWidth="1.5" />
                    <path
                      d="M84 46 L116 46 L120 60 L156 76 L168 168 L148 170 L138 106 L136 225 L108 225 L104 185 L96 185 L92 225 L64 225 L62 106 L52 170 L32 168 L44 76 L80 60 Z"
                      fill="#FFF0F1"
                      stroke="#4E051A"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    {/* Measurement guide lines */}
                    <line x1="65" y1="108" x2="135" y2="108" stroke="#DAC0C2" strokeDasharray="3 3" />
                    <line x1="66" y1="158" x2="134" y2="158" stroke="#DAC0C2" strokeDasharray="3 3" />
                    {bodyZones.map((zone) => {
                      const active = activeZone === zone.key;
                      return (
                        <g
                          key={zone.key}
                          onClick={() => setActiveZone(zone.key)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={zone.cx}
                            cy={zone.cy}
                            r={active ? 11 : 8}
                            fill={active ? '#4E051A' : '#FFFFFF'}
                            stroke="#4E051A"
                            strokeWidth="2"
                          />
                          <text
                            x={zone.cx}
                            y={zone.cy + 3.5}
                            textAnchor="middle"
                            fontSize="8"
                            fontWeight="bold"
                            fill={active ? '#FFFFFF' : '#4E051A'}
                          >
                            {mValues[zone.key] || '—'}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                  <div className="text-[12px] text-[#4E051A] font-bold mt-1">
                    Active Zone: <span className="capitalize">{activeZone}</span> ({mValues[activeZone] || '0'}&Prime;)
                  </div>
                </div>

                <form onSubmit={handleSaveMeasurement} className="md:col-span-7 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-[12px] font-bold text-[#544244]">Garment Template</label>
                    <select
                      value={mCategory}
                      onChange={(e) => setMCategory(e.target.value)}
                      className="rounded-[8px] border border-[#DAC0C2] px-3 py-1.5 text-[13px] bg-white"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {bodyZones.map((zone) => (
                      <label
                        key={zone.key}
                        className={`rounded-[10px] border p-2 flex flex-col gap-1 cursor-pointer ${
                          activeZone === zone.key
                            ? 'border-[#4E051A] bg-[#FFF0F1]'
                            : 'border-[#DAC0C2] bg-white'
                        }`}
                        onClick={() => setActiveZone(zone.key)}
                      >
                        <span className="text-[11px] font-bold text-[#544244]">{zone.label} (&Prime;)</span>
                        <input
                          type="number"
                          step="0.25"
                          value={mValues[zone.key]}
                          onChange={(e) =>
                            setMValues((prev) => ({ ...prev, [zone.key]: e.target.value }))
                          }
                          className="font-mono text-[14px] font-bold text-[#22191A] tabular-nums bg-transparent focus:outline-none"
                        />
                      </label>
                    ))}
                    <label className="rounded-[10px] border border-[#DAC0C2] bg-white p-2 flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-[#544244]">Trouser Len</span>
                      <input
                        type="number"
                        step="0.25"
                        value={mValues.trouserLength}
                        onChange={(e) =>
                          setMValues((prev) => ({ ...prev, trouserLength: e.target.value }))
                        }
                        className="font-mono text-[14px] font-bold text-[#22191A] tabular-nums bg-transparent focus:outline-none"
                      />
                    </label>
                    <label className="rounded-[10px] border border-[#DAC0C2] bg-white p-2 flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-[#544244]">Pancha</span>
                      <input
                        type="number"
                        step="0.25"
                        value={mValues.pancha}
                        onChange={(e) =>
                          setMValues((prev) => ({ ...prev, pancha: e.target.value }))
                        }
                        className="font-mono text-[14px] font-bold text-[#22191A] tabular-nums bg-transparent focus:outline-none"
                      />
                    </label>
                  </div>

                  <input
                    placeholder="Fitting note (e.g. +0.5 in chest allowance)"
                    value={mValues.notes}
                    onChange={(e) => setMValues((prev) => ({ ...prev, notes: e.target.value }))}
                    className="rounded-[10px] border border-[#DAC0C2] px-3 py-2 text-[13px]"
                  />

                  <button
                    type="submit"
                    className="rounded-full bg-[#4E051A] text-white px-6 py-2.5 text-[12px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
                  >
                    Append Measurement Snapshot
                  </button>

                  {savedNotice && (
                    <p className="text-[12px] font-bold text-[#004425]">{savedNotice}</p>
                  )}
                </form>
              </div>
            </div>

            {/* Immutable Measurement Audit Log */}
            <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-[#4E051A]" />
                  <h3 className="font-headline text-[18px] text-[#22191A]">
                    Immutable Measurement Audit Log
                  </h3>
                </div>
                {latestSnapshot && (
                  <span className="text-[11px] font-mono text-[#7D571B]">
                    Latest: {latestSnapshot.recordedAt}
                  </span>
                )}
              </div>

              {selectedCustomer.measurements.length === 0 ? (
                <p className="text-[13px] text-[#544244]">
                  No measurement history recorded yet for this client. Use the diagram above to log their first snapshot.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-[#DAC0C2] text-[11px] uppercase tracking-wider text-[#544244]">
                        <th className="py-2 pr-3">Date</th>
                        <th className="py-2 pr-3">Garment</th>
                        <th className="py-2 pr-3">Neck</th>
                        <th className="py-2 pr-3">Chest</th>
                        <th className="py-2 pr-3">Waist</th>
                        <th className="py-2 pr-3">Shoulder</th>
                        <th className="py-2 pr-3">Sleeve</th>
                        <th className="py-2 pr-3">Len</th>
                        <th className="py-2">Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F5E4E5]">
                      {selectedCustomer.measurements.map((m) => (
                        <tr key={m.id}>
                          <td className="py-2.5 pr-3 font-mono text-[12px] whitespace-nowrap">{m.recordedAt}</td>
                          <td className="py-2.5 pr-3 font-bold text-[#22191A] whitespace-nowrap">{m.garmentCategory}</td>
                          <td className="py-2.5 pr-3 font-mono tabular-nums">{m.neck}</td>
                          <td className="py-2.5 pr-3 font-mono tabular-nums">{m.chest}</td>
                          <td className="py-2.5 pr-3 font-mono tabular-nums">{m.waist}</td>
                          <td className="py-2.5 pr-3 font-mono tabular-nums">{m.shoulder}</td>
                          <td className="py-2.5 pr-3 font-mono tabular-nums">{m.sleeve}</td>
                          <td className="py-2.5 pr-3 font-mono tabular-nums">{m.length}</td>
                          <td className="py-2.5 text-[#544244] text-[12px]">{m.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
