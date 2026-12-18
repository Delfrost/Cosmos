export const services = {
  gaming: {
    title: 'Gaming & interactive', href: '/gaming',
    description: 'Games, multiplayer experiences and interactive 3D.',
    headline: 'Worlds worth getting lost in.',
    introduction: 'We build games and real-time experiences with responsive controls, considered systems and performance that holds up in play.',
    demoTitle: 'Take the flight controls.',
    demoDescription: 'Steer through an asteroid field and fire energy bolts. Play with a keyboard, pointer or touch controls.',
    capabilities: ['Unity & Unreal', 'Multiplayer', 'WebGL', 'VR & AR', 'Performance', 'Live game services'],
  },
  ai: {
    title: 'AI & automation', href: '/ai',
    description: 'Assistants and workflows your team can review and trust.',
    headline: 'Less manual work. More control.',
    introduction: 'We build assistants that work with your existing tools, show where their answers come from and hand important decisions back to your team.',
    demoTitle: 'Trace an AI answer.',
    demoDescription: 'Choose a sample request and scrub through the workflow from incoming message to source lookup, drafting and human review.',
    capabilities: ['Model integrations', 'Task automation', 'Knowledge search', 'Chat interfaces', 'Evaluation', 'Monitoring'],
  },
  fullstack: {
    title: 'Web & mobile development', href: '/fullstack',
    description: 'Web products and mobile apps built from interface to infrastructure.',
    headline: 'One product. Every screen.',
    introduction: 'We build responsive web platforms and mobile apps, with the APIs, data and infrastructure they need to work together.',
    demoTitle: 'Resize a live viewport.',
    demoDescription: 'Drag the browser’s right edge or use the width slider. Watch the same workspace rearrange at mobile, tablet and desktop breakpoints.',
    capabilities: ['Web platforms', 'iOS & Android', 'APIs', 'Databases', 'Cloud infrastructure', 'Authentication'],
  },
  enterprise: {
    title: 'Enterprise & ERP', href: '/enterprise',
    description: 'Connected systems for orders, inventory and finance.',
    headline: 'One view of your operations.',
    introduction: 'We connect the tools your business depends on so orders, inventory and finance share the same record, with a clear audit trail.',
    demoTitle: 'Follow an order in real time.',
    demoDescription: 'Change the order size or switch warehouses to see available stock, backorders and the inventory valuation recalculate together.',
    capabilities: ['Custom ERP', 'CRM integrations', 'Data pipelines', 'Access & auditing', 'Queue processing', 'Offline workflows'],
  },
};

export type ServiceKey = keyof typeof services;
export const serviceKeys: ServiceKey[] = ['ai', 'enterprise', 'fullstack', 'gaming'];
