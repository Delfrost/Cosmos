import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import GlassBackdrop from './GlassBackdrop';
import { serviceKeys, services, type ServiceKey } from '@/lib/services';
import styles from '@/app/studio.module.css';
import scenes from '@/app/service-scenes.module.css';

export default function ServicePage({ service, children }: { service: ServiceKey; children: React.ReactNode }) {
  const { title, headline, introduction, demoTitle, demoDescription, capabilities } = services[service];

  return (
    <article className={styles.studioDark} data-service={service}>
      <section className={styles.detailHero} aria-labelledby="service-title" data-glass-scene>
        <GlassBackdrop className={styles.detailImage} priority />
        <div className={`studio-wrap ${styles.detailCopy}`}>
          <p className={styles.serviceName}>{title}</p>
          <h1 id="service-title">{headline}</h1>
          <p>{introduction}</p>
          <div className={styles.heroActions}>
            <Link className="studio-button" href="/contact">Discuss a project <ArrowRight size={16} aria-hidden="true" /></Link>
            <a className={styles.heroLink} href="#walkthrough">See how it works <ArrowDown size={15} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      <section id="walkthrough" className={`${styles.walkthrough} ${scenes.scene}`} aria-labelledby="walkthrough-title" data-glass-scene>
        <GlassBackdrop className={styles.walkthroughImage} detail />
        <div className={`studio-wrap ${scenes.layout}`}>
          <div className={scenes.intro}>
            <h2 id="walkthrough-title">{demoTitle}</h2>
            <p>{demoDescription}</p>
          </div>
          {children}
        </div>
      </section>

      <section className={`studio-wrap studio-section ${styles.capabilities}`} aria-labelledby="capabilities-title">
        <div className="section-heading"><h2 id="capabilities-title">What we can build</h2></div>
        <ul>{capabilities.map(capability => <li key={capability}>{capability}</li>)}</ul>
      </section>

      <section className={`studio-wrap ${styles.moreServices}`} aria-labelledby="more-services-title">
        <h2 id="more-services-title">Explore other services</h2>
        <ul>{serviceKeys.filter(key => key !== service).map(key => (
          <li key={key}><Link href={services[key].href}>{services[key].title} <ArrowUpRight size={17} aria-hidden="true" /></Link></li>
        ))}</ul>
      </section>
    </article>
  );
}
