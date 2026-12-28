import type { CategoryMeasurementSpec, GarmentDiagramKey } from '../../data/measurementSpecs';

interface CalloutDef {
  key: string;
  label: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  lx: number;
  ly: number;
  anchor?: 'start' | 'middle' | 'end';
}

const CALLOUTS_BY_GARMENT: Record<GarmentDiagramKey, CalloutDef[]> = {
  'shalwar-qameez': [
    { key: 'neck', label: 'Collar/Neck', x1: 122, y1: 42, x2: 162, y2: 42, lx: 142, ly: 28, anchor: 'middle' },
    { key: 'shoulder', label: 'Teera', x1: 88, y1: 58, x2: 196, y2: 58, lx: 142, ly: 50, anchor: 'middle' },
    { key: 'chest', label: 'Chest', x1: 96, y1: 98, x2: 188, y2: 98, lx: 142, ly: 92, anchor: 'middle' },
    { key: 'waist', label: 'Waist', x1: 100, y1: 146, x2: 184, y2: 146, lx: 142, ly: 140, anchor: 'middle' },
    { key: 'daman', label: 'Daman', x1: 92, y1: 214, x2: 192, y2: 214, lx: 142, ly: 230, anchor: 'middle' },
    { key: 'length', label: 'Length', x1: 214, y1: 44, x2: 214, y2: 214, lx: 220, ly: 130, anchor: 'start' },
    { key: 'sleeve', label: 'Sleeve', x1: 68, y1: 62, x2: 42, y2: 164, lx: 38, ly: 112, anchor: 'end' },
    { key: 'armhole', label: 'Armhole', x1: 88, y1: 64, x2: 96, y2: 104, lx: 78, ly: 86, anchor: 'end' },
    { key: 'trouserLength', label: 'Shalwar Len', x1: 214, y1: 248, x2: 214, y2: 344, lx: 222, ly: 298, anchor: 'start' },
    { key: 'pancha', label: 'Pancha', x1: 104, y1: 350, x2: 136, y2: 350, lx: 120, ly: 367, anchor: 'middle' },
  ],
  waistcoat: [
    { key: 'neck', label: 'Neck/Collar', x1: 118, y1: 58, x2: 166, y2: 58, lx: 142, ly: 42, anchor: 'middle' },
    { key: 'shoulder', label: 'Shoulder', x1: 78, y1: 78, x2: 206, y2: 78, lx: 142, ly: 70, anchor: 'middle' },
    { key: 'armhole', label: 'Armhole', x1: 78, y1: 84, x2: 92, y2: 152, lx: 70, ly: 122, anchor: 'end' },
    { key: 'chest', label: 'Chest', x1: 94, y1: 154, x2: 190, y2: 154, lx: 142, ly: 146, anchor: 'middle' },
    { key: 'waist', label: 'Waist', x1: 98, y1: 222, x2: 186, y2: 222, lx: 142, ly: 214, anchor: 'middle' },
    { key: 'length', label: 'Length', x1: 222, y1: 68, x2: 222, y2: 292, lx: 229, ly: 182, anchor: 'start' },
  ],
  'pent-coat': [
    { key: 'shoulder', label: 'Shoulder', x1: 86, y1: 60, x2: 198, y2: 60, lx: 142, ly: 38, anchor: 'middle' },
    { key: 'chest', label: 'Chest', x1: 94, y1: 98, x2: 190, y2: 98, lx: 142, ly: 90, anchor: 'middle' },
    { key: 'waist', label: 'Waist', x1: 99, y1: 142, x2: 185, y2: 142, lx: 142, ly: 133, anchor: 'middle' },
    { key: 'hip', label: 'Hip', x1: 92, y1: 182, x2: 192, y2: 182, lx: 142, ly: 173, anchor: 'middle' },
    { key: 'sleeve', label: 'Sleeve', x1: 68, y1: 62, x2: 46, y2: 174, lx: 40, ly: 118, anchor: 'end' },
    { key: 'length', label: 'Coat Len', x1: 214, y1: 48, x2: 214, y2: 198, lx: 222, ly: 124, anchor: 'start' },
    { key: 'trouserWaist', label: 'Tr. Waist', x1: 102, y1: 230, x2: 182, y2: 230, lx: 142, ly: 220, anchor: 'middle' },
    { key: 'thigh', label: 'Thigh', x1: 100, y1: 274, x2: 140, y2: 274, lx: 92, ly: 278, anchor: 'end' },
    { key: 'trouserLength', label: 'Tr. Length', x1: 202, y1: 232, x2: 202, y2: 348, lx: 210, ly: 292, anchor: 'start' },
    { key: 'bottom', label: 'Bottom', x1: 105, y1: 350, x2: 133, y2: 350, lx: 119, ly: 367, anchor: 'middle' },
  ],
  sherwani: [
    { key: 'neck', label: 'Neck/Collar', x1: 120, y1: 44, x2: 164, y2: 44, lx: 142, ly: 29, anchor: 'middle' },
    { key: 'shoulder', label: 'Shoulder', x1: 82, y1: 64, x2: 202, y2: 64, lx: 142, ly: 56, anchor: 'middle' },
    { key: 'armhole', label: 'Armhole', x1: 82, y1: 70, x2: 96, y2: 120, lx: 74, ly: 96, anchor: 'end' },
    { key: 'sleeve', label: 'Sleeve', x1: 64, y1: 68, x2: 42, y2: 196, lx: 38, ly: 134, anchor: 'end' },
    { key: 'chest', label: 'Chest', x1: 96, y1: 118, x2: 188, y2: 118, lx: 142, ly: 111, anchor: 'middle' },
    { key: 'waist', label: 'Waist', x1: 102, y1: 170, x2: 182, y2: 170, lx: 142, ly: 163, anchor: 'middle' },
    { key: 'hip', label: 'Hip', x1: 94, y1: 228, x2: 190, y2: 228, lx: 142, ly: 220, anchor: 'middle' },
    { key: 'length', label: 'Length', x1: 220, y1: 50, x2: 220, y2: 332, lx: 226, ly: 192, anchor: 'start' },
  ],
  'dress-shirt': [
    { key: 'neck', label: 'Collar/Neck', x1: 116, y1: 54, x2: 168, y2: 54, lx: 142, ly: 36, anchor: 'middle' },
    { key: 'shoulder', label: 'Shoulder', x1: 78, y1: 76, x2: 206, y2: 76, lx: 142, ly: 67, anchor: 'middle' },
    { key: 'chest', label: 'Chest', x1: 94, y1: 132, x2: 190, y2: 132, lx: 142, ly: 124, anchor: 'middle' },
    { key: 'waist', label: 'Waist', x1: 100, y1: 196, x2: 184, y2: 196, lx: 142, ly: 188, anchor: 'middle' },
    { key: 'sleeve', label: 'Sleeve', x1: 66, y1: 84, x2: 40, y2: 228, lx: 36, ly: 156, anchor: 'end' },
    { key: 'cuff', label: 'Cuff', x1: 30, y1: 234, x2: 62, y2: 242, lx: 46, ly: 260, anchor: 'middle' },
    { key: 'length', label: 'Length', x1: 222, y1: 62, x2: 222, y2: 274, lx: 228, ly: 168, anchor: 'start' },
  ],
};

function renderGarmentSilhouette(slug: GarmentDiagramKey) {
  switch (slug) {
    case 'shalwar-qameez':
      return (
        <g fill="#FFFFFF" stroke="#544244" strokeWidth="1.6" strokeLinejoin="round">
          {/* Ban collar & placket */}
          <path d="M122 40 L162 40 L166 52 L142 58 L118 52 Z" fill="#FFF8F7" />
          <line x1="142" y1="58" x2="142" y2="112" stroke="#877274" strokeWidth="1.3" />
          {/* Qameez body + sleeves */}
          <path d="M118 52 L88 58 L54 166 L76 172 L96 106 L96 146 L90 214 L194 214 L188 146 L188 106 L208 172 L230 166 L196 58 L166 52" />
          {/* Shalwar silhouette */}
          <path d="M104 246 L180 246 L186 346 L150 346 L142 292 L134 346 L98 346 Z" fill="#FFFDFD" />
          <line x1="104" y1="258" x2="180" y2="258" stroke="#DAC0C2" strokeDasharray="3 3" />
        </g>
      );
    case 'waistcoat':
      return (
        <g fill="#FFFFFF" stroke="#544244" strokeWidth="1.6" strokeLinejoin="round">
          {/* Mandarin collar */}
          <path d="M118 56 L166 56 L170 72 L142 84 L114 72 Z" fill="#FFF8F7" />
          {/* Structured sleeveless waistcoat body */}
          <path d="M114 72 L78 82 L88 122 L94 154 L94 268 L142 292 L190 268 L190 154 L196 122 L206 82 L170 72" />
          {/* Front placket & buttons */}
          <line x1="142" y1="84" x2="142" y2="292" stroke="#877274" strokeWidth="1.3" />
          {[126, 158, 190, 222, 254].map((cy) => (
            <circle key={cy} cx="142" cy={cy} r="2.6" fill="#7D571B" stroke="none" />
          ))}
          {/* Welt pockets */}
          <line x1="158" y1="138" x2="178" y2="138" stroke="#877274" strokeWidth="1.4" />
          <line x1="104" y1="234" x2="128" y2="234" stroke="#877274" strokeWidth="1.4" />
          <line x1="156" y1="234" x2="180" y2="234" stroke="#877274" strokeWidth="1.4" />
        </g>
      );
    case 'pent-coat':
      return (
        <g fill="#FFFFFF" stroke="#544244" strokeWidth="1.6" strokeLinejoin="round">
          {/* Coat silhouette */}
          <path d="M118 46 L86 58 L54 176 L78 180 L94 106 L94 148 L88 198 L138 198 L142 186 L146 198 L196 198 L190 148 L190 106 L206 180 L230 176 L198 58 L166 46 Z" />
          {/* Lapels */}
          <path d="M118 46 L142 124 L166 46" fill="none" stroke="#877274" strokeWidth="1.4" />
          <line x1="142" y1="124" x2="142" y2="186" stroke="#877274" strokeWidth="1.2" />
          <circle cx="142" cy="140" r="2.3" fill="#4E051A" stroke="none" />
          <circle cx="142" cy="162" r="2.3" fill="#4E051A" stroke="none" />
          {/* Trousers silhouette */}
          <path d="M102 232 L182 232 L180 348 L152 348 L142 276 L132 348 L104 348 Z" fill="#FFFDFD" />
          <line x1="102" y1="244" x2="182" y2="244" stroke="#DAC0C2" />
        </g>
      );
    case 'sherwani':
      return (
        <g fill="#FFFFFF" stroke="#544244" strokeWidth="1.6" strokeLinejoin="round">
          {/* High royal ban collar */}
          <path d="M120 42 L164 42 L168 58 L142 64 L116 58 Z" fill="#FFF8F7" />
          {/* Long regal achkan / sherwani silhouette */}
          <path d="M116 58 L82 66 L50 198 L74 202 L96 122 L98 170 L82 332 L139 332 L142 280 L145 332 L202 332 L186 170 L188 122 L210 202 L234 198 L202 66 L168 58" />
          {/* Center button panel */}
          <line x1="142" y1="64" x2="142" y2="280" stroke="#7D571B" strokeWidth="1.3" />
          {[92, 118, 144, 170, 196, 222].map((cy) => (
            <circle key={cy} cx="142" cy={cy} r="2.4" fill="#B88B4A" stroke="none" />
          ))}
        </g>
      );
    case 'dress-shirt':
      return (
        <g fill="#FFFFFF" stroke="#544244" strokeWidth="1.6" strokeLinejoin="round">
          {/* Spread collar */}
          <path d="M114 54 L142 62 L170 54 L176 74 L142 84 L108 74 Z" fill="#FFF8F7" />
          {/* Shirt body & cuffs */}
          <path d="M108 74 L76 82 L38 232 L64 238 L94 134 L96 196 L94 268 Q142 282 190 268 L188 196 L190 134 L220 238 L246 232 L208 82 L176 74" />
          {/* Cuff seams */}
          <line x1="42" y1="216" x2="68" y2="222" stroke="#877274" strokeWidth="1.3" />
          <line x1="242" y1="216" x2="216" y2="222" stroke="#877274" strokeWidth="1.3" />
          {/* Placket & pearl buttons */}
          <line x1="142" y1="84" x2="142" y2="275" stroke="#877274" strokeWidth="1.2" />
          {[112, 142, 172, 202, 232].map((cy) => (
            <circle key={cy} cx="142" cy={cy} r="2.1" fill="#DAC0C2" stroke="#544244" strokeWidth="0.6" />
          ))}
        </g>
      );
  }
}

interface GarmentMeasurementDiagramProps {
  spec: CategoryMeasurementSpec;
  activeField: string | null;
  values: Record<string, string | undefined>;
  onSelectField: (fieldKey: string) => void;
}

export function GarmentMeasurementDiagram({
  spec,
  activeField,
  values,
  onSelectField,
}: GarmentMeasurementDiagramProps) {
  const callouts = CALLOUTS_BY_GARMENT[spec.slug] ?? CALLOUTS_BY_GARMENT['shalwar-qameez'];
  const activeFieldMeta = spec.fields.find((f) => f.key === activeField) ?? null;

  return (
    <div className="rounded-[14px] border border-[#DAC0C2] bg-white p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 border-b border-[#F5E4E5] pb-2">
        <span className="text-[12px] font-bold uppercase tracking-wider text-[#7D571B]">
          {spec.displayName} Guide
        </span>
        <span className="text-[11px] text-[#544244]">
          Tap a line or input to highlight
        </span>
      </div>

      <div className="w-full flex items-center justify-center bg-[#FFF8F7] rounded-[10px] border border-[#F5E4E5] py-3 px-2">
        <svg
          viewBox="0 0 308 382"
          className="w-full max-w-[280px] h-auto select-none"
          role="img"
          aria-label={`Interactive measurement diagram for ${spec.displayName}`}
        >
          <defs>
            <marker
              id="arrow-muted"
              markerWidth="6"
              markerHeight="6"
              refX="3"
              refY="3"
              orient="auto-start-reverse"
            >
              <path d="M0,1 L5,3 L0,5 Z" fill="#B0989A" />
            </marker>
            <marker
              id="arrow-active"
              markerWidth="7"
              markerHeight="7"
              refX="3.5"
              refY="3.5"
              orient="auto-start-reverse"
            >
              <path d="M0,0.8 L6,3.5 L0,6.2 Z" fill="#4E051A" />
            </marker>
          </defs>

          {/* Subtle atelier drafting crosshair */}
          <line x1="142" y1="16" x2="142" y2="364" stroke="#F0DFE0" strokeWidth="1" strokeDasharray="4 4" />

          {renderGarmentSilhouette(spec.slug)}

          {/* Measurement Arrow Callouts */}
          {callouts.map((c) => {
            const isActive = activeField === c.key;
            const hasValue = Boolean(values[c.key]?.trim());
            const dimmed = Boolean(activeField) && !isActive;

            return (
              <g
                key={c.key}
                data-field={c.key}
                data-active={isActive ? 'true' : 'false'}
                onClick={() => onSelectField(c.key)}
                className="cursor-pointer transition-opacity duration-150"
                style={{ opacity: dimmed ? 0.38 : 1 }}
              >
                {isActive && (
                  <line
                    x1={c.x1}
                    y1={c.y1}
                    x2={c.x2}
                    y2={c.y2}
                    stroke="#FDC981"
                    strokeWidth="6"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                )}
                <line
                  x1={c.x1}
                  y1={c.y1}
                  x2={c.x2}
                  y2={c.y2}
                  stroke={isActive ? '#4E051A' : hasValue ? '#004425' : '#9B8083'}
                  strokeWidth={isActive ? 2.2 : 1.25}
                  strokeDasharray={isActive ? undefined : '2.5 2'}
                  markerStart={isActive ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
                  markerEnd={isActive ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
                />
                <circle
                  cx={c.x1}
                  cy={c.y1}
                  r={isActive ? 3.2 : 2}
                  fill={isActive ? '#4E051A' : hasValue ? '#004425' : '#9B8083'}
                />
                <circle
                  cx={c.x2}
                  cy={c.y2}
                  r={isActive ? 3.2 : 2}
                  fill={isActive ? '#4E051A' : hasValue ? '#004425' : '#9B8083'}
                />
                <text
                  x={c.lx}
                  y={c.ly}
                  textAnchor={c.anchor ?? 'middle'}
                  fontSize={isActive ? 10.5 : 8.5}
                  fontWeight={isActive ? '700' : '600'}
                  fill={isActive ? '#4E051A' : hasValue ? '#004425' : '#544244'}
                  stroke="#FFF8F7"
                  strokeWidth={3.5}
                  strokeLinejoin="round"
                  style={{ paintOrder: 'stroke' }}
                  fontFamily="PT Sans, system-ui, sans-serif"
                >
                  {c.label}
                  {values[c.key]?.trim() ? ` (${values[c.key]}")` : ''}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Active Measurement Tip */}
      <div className="rounded-[10px] bg-[#FFF0F1] border border-[#F0DFE0] px-3.5 py-2.5 text-[12px] text-[#22191A] min-h-[54px] flex flex-col justify-center">
        {activeFieldMeta ? (
          <>
            <span className="font-bold text-[#4E051A]">
              {activeFieldMeta.label}
              {values[activeFieldMeta.key]?.trim()
                ? ` — ${values[activeFieldMeta.key]}"`
                : ' (inches)'}
            </span>
            <span className="text-[#544244] leading-snug mt-0.5">{activeFieldMeta.tip}</span>
          </>
        ) : (
          <span className="text-[#544244]">
            Click any measurement input on the right (or any labeled arrow above) to see exactly where to measure your {spec.displayName.toLowerCase()}.
          </span>
        )}
      </div>
    </div>
  );
}
