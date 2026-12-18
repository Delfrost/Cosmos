import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, Boxes, CodeXml, Gamepad2, Workflow } from 'lucide-react';
import SceneLens from '@/components/layout/SceneLens';
import GlassBackdrop from '@/components/layout/GlassBackdrop';
import { serviceKeys, services } from '@/lib/services';
import styles from './studio.module.css';

const serviceIcons = { ai: Workflow, enterprise: Boxes, fullstack: CodeXml, gaming: Gamepad2 };

const projects = [
  { name: 'PayUp', type: 'Android · Personal finance', description: 'Expense tracking with on-device transaction detection, receipt OCR and envelope budgeting.', href: 'https://github.com/Delfrost/PayUp' },
  { name: 'TypeSlayer', type: 'Web · Game', description: 'A typing combat game with words-per-minute tracking, enemy encounters and saved progress.', href: 'https://github.com/Delfrost/TypeSlayer' },
  { name: 'CalMed', type: 'Web · Healthcare', description: 'Clinic operations software for appointments, staff, pharmacy inventory and patient records.', href: 'https://github.com/Delfrost/Calmed' },
];

const steps = [
  { title: 'Scope the work', description: 'We start with your goals, constraints and the people who will use the product.' },
  { title: 'Design and build', description: 'We turn the brief into a technical plan and build in stages you can review.' },
  { title: 'Prepare for launch', description: 'We test, deploy and hand over the work with the context your team needs.' },
];

const questions = [
  { question: 'How do engagements work?', answer: 'We start by reviewing your requirements together. From there we agree on the scope, how we’ll work with your team and what delivery will look like.' },
  { question: 'Can we discuss an NDA?', answer: 'Yes. Let us know before sharing confidential project details.' },
  { question: 'What technologies do you work with?', answer: 'We work across web and mobile applications, interactive 3D, AI integrations and enterprise systems. Each service page describes our tools and approach.' },
  { question: 'How long will my project take?', answer: 'Timing depends on the scope, integrations and review process. We can establish a schedule after understanding the brief.' },
];

export default function Home() {
  return (
    <div className={styles.studioDark}>
      <section className={styles.hero} aria-labelledby="home-title" data-glass-scene>
        <GlassBackdrop className={styles.heroImage} priority />
        <div className={styles.heroCopy}>
          <h1 id="home-title">Software, built<br /> around you.</h1>
          <p>AI automation, ERP, web and mobile development, and interactive experiences.</p>
          <div className={styles.heroActions}>
            <Link className="studio-button" href="/contact">Start a project <ArrowRight size={16} aria-hidden="true" /></Link>
            <a className={styles.heroLink} href="#services">Explore services <ArrowDown size={15} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      <section id="services" className={styles.services} aria-labelledby="services-title" data-glass-scene>
        <GlassBackdrop className={styles.servicesImage} detail />
        <div className={`studio-wrap ${styles.servicesInner}`}>
          <div className={styles.sectionHeading}><h2 id="services-title">What we build.</h2></div>
          <div className={styles.serviceGrid}>
            {serviceKeys.map((service) => {
              const { title, href, description } = services[service];
              const Icon = serviceIcons[service];
              return (
                <Link key={service} className={`liquid-glass ${styles.serviceCard}`} href={href}>
                  <SceneLens />
                  <Icon className={styles.serviceIcon} size={24} strokeWidth={1.5} aria-hidden="true" />
                  <div className={styles.serviceCardCopy}><h3>{title}</h3><p>{description}</p></div>
                  <span className={styles.serviceArrow}><ArrowUpRight size={20} strokeWidth={1.7} aria-hidden="true" /></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section id="work" className="studio-section studio-band" aria-labelledby="work-title">
        <div className="studio-wrap">
          <div className="section-heading">
            <h2 id="work-title">Selected work</h2>
            <p>Independent projects you can explore on GitHub.</p>
          </div>
          <div className="work-list">
            {projects.map(({ name, type, description, href }) => (
              <a className="work-row" key={href} href={href}>
                <div><h3>{name}</h3><p>{type}</p></div>
                <p>{description}</p>
                <ArrowUpRight size={21} strokeWidth={1.5} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="studio-wrap studio-section" aria-labelledby="process-title">
        <div className="section-heading"><h2 id="process-title">How we work</h2></div>
        <ol className="process-list">
          {steps.map(({ title, description }) => <li key={title}><h3>{title}</h3><p>{description}</p></li>)}
        </ol>
      </section>

      <section className="studio-wrap studio-section studio-faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Before we begin</h2>
        <div>{questions.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="studio-section studio-band">
        <div className="studio-wrap end-cta">
          <h2>Have a project in mind?</h2>
          <Link className="studio-button" href="/contact">Tell us about it</Link>
        </div>
      </section>
    </div>
  );
}
