'use client';

import { Bot, Check, FileSearch, Globe2, GripVertical, Inbox, Warehouse } from 'lucide-react';
import { useRef, useState, type CSSProperties } from 'react';
import SceneLens from '@/components/layout/SceneLens';
import styles from '@/app/service-scenes.module.css';

const requests = [
  {
    name: 'Change of address',
    message: 'Can I change the delivery address? I placed my order this morning.',
    policy: 'Orders can be updated before dispatch. Verify the order number and delivery address with the customer.',
    reply: 'We can update the address before dispatch. Please confirm your order number and the new delivery address.',
    source: 'Fulfillment policy · Address changes',
  },
  {
    name: 'Return eligibility',
    message: 'Can I return an unopened item from last week?',
    policy: 'Unopened products are eligible for return within 30 days of delivery. The order number is required to open a return.',
    reply: 'Unopened items can be returned within 30 days of delivery. Send us the order number and we’ll start the return.',
    source: 'Returns policy · Standard returns',
  },
  {
    name: 'Invoice request',
    message: 'Could I get a copy of the invoice for my latest order?',
    policy: 'Account holders can download invoices from Orders. Guest orders need to be located by order number.',
    reply: 'You can download an invoice from your account under Orders. If you checked out as a guest, reply with your order number.',
    source: 'Billing guide · Downloading invoices',
  },
];

const workflow = [
  { label: 'Request', icon: Inbox },
  { label: 'Find source', icon: FileSearch },
  { label: 'Draft', icon: Bot },
  { label: 'Review', icon: Check },
];

export function AiWalkthrough() {
  const [request, setRequest] = useState(0);
  const [step, setStep] = useState(0);
  const [approvals, setApprovals] = useState<Record<number, boolean>>({});
  const sample = requests[request];
  const text = [sample.message, sample.policy, sample.reply, sample.reply];
  const labels = ['Customer message', 'Matched policy', 'Suggested reply', 'Reply for review'];

  return (
    <div className={`liquid-glass ${styles.aiConsole}`}>
      <SceneLens />
      <div className={styles.aiToolbar}>
        <label>Sample request <select value={request} onChange={event => setRequest(Number(event.target.value))}>
          {requests.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}
        </select></label>
        <label className={styles.rangeControl}>
          <span>Workflow step <output>{step + 1} of {workflow.length}</output></span>
          <input type="range" min={0} max={workflow.length - 1} value={step}
            aria-valuetext={workflow[step].label} onChange={event => setStep(event.target.valueAsNumber)} />
        </label>
      </div>
      <ol className={styles.workflow} aria-label="AI workflow" style={{ '--step': step / 3 } as CSSProperties}>
        {workflow.map(({ label, icon: Icon }, index) => (
          <li key={label} data-reached={index <= step} aria-current={index === step ? 'step' : undefined}>
            <span><Icon size={23} strokeWidth={1.6} aria-hidden="true" /></span>{label}
          </li>
        ))}
      </ol>
      <div className={styles.aiEvidence}>
        <div aria-live="polite">
          <p className={styles.label}>{labels[step]}</p>
          <p className={styles.evidenceText}>{text[step]}</p>
          {step > 0 && <p className={styles.evidenceSource}><FileSearch size={15} aria-hidden="true" /> {sample.source}</p>}
        </div>
        {step === 3 && (
          <label className={styles.approval}>
            <input type="checkbox" checked={!!approvals[request]} onChange={event => setApprovals({ ...approvals, [request]: event.target.checked })} />
            Approve this draft
            <output>{approvals[request] ? 'Approved for handoff' : 'Awaiting review'}</output>
          </label>
        )}
      </div>
    </div>
  );
}

const inventory = [
  { name: 'Desk lamp', perKit: 1, cost: 35 },
  { name: 'Monitor stand', perKit: 1, cost: 28 },
  { name: 'Cable kit', perKit: 3, cost: 6 },
];
const warehouses = [
  { name: 'Central warehouse', stock: [24, 16, 42] },
  { name: 'East warehouse', stock: [14, 12, 21] },
];
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export function ErpWalkthrough() {
  const [quantity, setQuantity] = useState(8);
  const [warehouse, setWarehouse] = useState(0);
  const stock = warehouses[warehouse].stock;
  const ready = Math.min(quantity, ...inventory.map(({ perKit }, i) => Math.floor(stock[i] / perKit)));
  const blocked = quantity - ready;
  const value = inventory.reduce((total, item) => total + item.perKit * item.cost * ready, 0);

  return (
    <div className={`liquid-glass ${styles.erpBoard}`}>
      <SceneLens />
      <div className={styles.erpHead}>
        <div><p className={styles.label}>Sample order</p><h3>Desk setup kits</h3></div>
        <Warehouse size={29} strokeWidth={1.2} aria-hidden="true" />
      </div>
      <div className={styles.erpControls}>
        <label>Fulfillment location <select value={warehouse} onChange={event => setWarehouse(Number(event.target.value))}>
          {warehouses.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}
        </select></label>
        <label className={styles.rangeControl}>
          <span>Kits in this order <output>{quantity}</output></span>
          <input type="range" min={1} max={18} value={quantity} onChange={event => setQuantity(event.target.valueAsNumber)} />
        </label>
      </div>
      <div className={styles.erpContent}>
        <table className={styles.erpTable}>
          <caption className="sr-only">Warehouse stock and allocated items for this order</caption>
          <thead><tr><th scope="col">Inventory</th><th scope="col">Reserved</th><th scope="col">Left</th></tr></thead>
          <tbody>{inventory.map(({ name, perKit }, index) => {
            const reserved = perKit * ready;
            return (
              <tr key={name}>
                <th scope="row">{name}<span className={styles.inventoryMeter} aria-hidden="true">
                  <i style={{ '--stock': reserved / stock[index] } as CSSProperties} />
                </span></th>
                <td>{reserved}</td><td>{stock[index] - reserved}</td>
              </tr>
            );
          })}</tbody>
        </table>
        <dl className={styles.erpSummary} aria-live="polite">
          <div><dt>Ready to pick</dt><dd>{ready}</dd></div>
          <div data-blocked={blocked > 0}><dt>On backorder</dt><dd>{blocked}</dd></div>
          <div><dt>Reserved stock value</dt><dd>{currency.format(value)}</dd></div>
        </dl>
      </div>
    </div>
  );
}

const projectRows = [
  { name: 'Homepage', status: 'In review', team: 'Design' },
  { name: 'Account settings', status: 'In progress', team: 'Engineering' },
  { name: 'Release notes', status: 'Ready', team: 'Product' },
];

export function WebWalkthrough() {
  const [width, setWidth] = useState(1120);
  const drag = useRef<{ origin: number; width: number; travel: number } | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const layout = width < 580 ? 'Mobile' : width < 900 ? 'Tablet' : 'Desktop';
  const preview = 49 + (width - 320) / (1440 - 320) * 51;

  return (
    <div className={styles.webScene}>
      <label className={`${styles.webWidth} ${styles.rangeControl}`}>
        <span>Viewport width <output>{layout} · {width} px</output></span>
        <input type="range" min={320} max={1440} value={width} aria-valuetext={`${width} pixels, ${layout}`}
          onChange={event => setWidth(event.target.valueAsNumber)} />
      </label>
      <div ref={track} className={styles.previewTrack}>
        <div className={`liquid-glass ${styles.browserFrame}`} style={{ '--preview-width': `${preview}%` } as CSSProperties}>
          <SceneLens />
          <div className={styles.browserBar}><Globe2 size={15} aria-hidden="true" /><span>studio / projects</span></div>
          <div className={styles.workspace} data-layout={layout.toLowerCase()}>
            <div className={styles.workspaceNav}><strong>Studio workspace</strong><span>Projects</span></div>
            <div className={styles.workspaceMain}>
              <p className={styles.label}>Website launch</p><h3>Project overview</h3>
              <ul className={styles.projectRows}>
                {projectRows.map(({ name, status, team }) => (
                  <li key={name}><strong>{name}</strong><span>{team}</span><span>{status}</span></li>
                ))}
              </ul>
            </div>
          </div>
          <div className={styles.resizeGrip} title="Drag to resize" aria-hidden="true"
            onPointerDown={event => {
              if (event.button !== 0 || !track.current) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { origin: event.clientX, width, travel: track.current.clientWidth * .255 };
            }}
            onPointerMove={event => {
              if (!drag.current) return;
              const next = drag.current.width + (event.clientX - drag.current.origin) * 1120 / drag.current.travel;
              setWidth(Math.round(Math.min(1440, Math.max(320, next))));
            }}
            onLostPointerCapture={() => { drag.current = null; }}>
            <GripVertical size={19} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
