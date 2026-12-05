import LocalizedLink from '../LocalizedLink.jsx';

export default function ContactPrompt({ eyebrow = 'Have a project in mind?', title = 'Let’s make it work.' }) {
  return (
    <section className="contact-prompt" aria-labelledby="contact-prompt-title" data-reveal>
      <div className="contact-prompt__inner">
        <div>
          <span className="eyebrow eyebrow--light">{eyebrow}</span>
          <h2 id="contact-prompt-title">{title}</h2>
          <p className="contact-prompt__note">Share the context. We can work out the right next step together.</p>
        </div>
        <LocalizedLink className="contact-prompt__action" to="/contact">
          Start a project conversation <span aria-hidden="true">↗</span>
        </LocalizedLink>
      </div>
    </section>
  );
}
