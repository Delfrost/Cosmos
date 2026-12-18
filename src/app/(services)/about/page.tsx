import Link from 'next/link';

const practices = [
  ['Design around real use', 'We start with the people who will use the product and the job it needs to do.'],
  ['Review work early', 'We share decisions and working builds while there is still time to change them.'],
  ['Build for handover', 'We leave your team with the source, documentation and context it needs to run the product.'],
];

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="studio-wrap">
          <p className="studio-kicker">About the studio</p>
          <h1 className="page-title">Kestro Studios</h1>
          <p className="studio-lead">An independent software engineering studio based in India, working across games, AI, applications and enterprise systems.</p>
        </div>
      </section>
      <section className="studio-wrap studio-section">
        <div className="section-heading">
          <h2>How we build</h2>
          <p>We work with teams from the first brief through testing, deployment and handover.</p>
        </div>
        <ul className="capabilities">{practices.map(([title, description]) => <li key={title}><h3>{title}</h3><p>{description}</p></li>)}</ul>
      </section>
      <section className="studio-band studio-section">
        <div className="studio-wrap end-cta">
          <h2>Tell us what you’re building</h2>
          <Link className="studio-button" href="/contact">Get in touch</Link>
        </div>
      </section>
    </>
  );
}
