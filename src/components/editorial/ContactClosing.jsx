import LocalizedLink from '../LocalizedLink.jsx';
import SceneAnchor from '../../stage/SceneAnchor';
import { ArrowUpRight } from '../ui/Icons';
import { PROFILE } from '../../data/portfolioData';
import { useLanguage } from '../../i18n/LanguageContext';

/* The one closing invitation on a page. The hero's strata return here, resolved into a
   compact stack — the opening and closing frames of the experience rhyme. */
export default function ContactClosing({ eyebrow = 'Start a conversation', title = 'Bring the brief. We’ll find the next step.' }) {
  const { isArabic } = useLanguage();
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="wrap closing__grid">
        <div className="closing__copy">
          <p className="mark mono" data-reveal="fade">{eyebrow}</p>
          <h2 id="closing-title" className="h-page closing__title" data-reveal="mask">{title}</h2>
          <p className="lead">{isArabic ? 'أخبرني بما تريد بناءه ووضعه الحالي والنتيجة التي تبحث عنها. نحدد معًا ما الخطوة التالية.' : 'Share the context — what you are building, where it is today, and what it needs to do. We can work out the right next step together.'}</p>
          <div className="closing__actions">
            <LocalizedLink className="btn btn--cta" to="/contact">{isArabic ? 'ابدأ محادثة المشروع' : 'Start a project conversation'} <ArrowUpRight className="btn__arrow" /></LocalizedLink>
            <a className="link" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          </div>
        </div>
        <SceneAnchor scene="hero" options={{ variant: 'closing' }} bleed={[0.2, 0.2, 0.2, 0.2]} className="closing__scene" />
      </div>
    </section>
  );
}
