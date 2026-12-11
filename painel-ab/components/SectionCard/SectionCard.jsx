import './section-card.css';

export default function SectionCard({ id, number, title, description, className = '', action, children }) {
  const titleId = id + '-title';
  return <section className={'surface card ' + className} id={id} aria-labelledby={titleId}>
    <div className="section-heading">
      <span className="step" aria-hidden="true">{number}</span>
      <div className="section-copy"><h2 id={titleId}>{title}</h2><p>{description}</p></div>
      {action}
    </div>
    {children}
  </section>;
}
