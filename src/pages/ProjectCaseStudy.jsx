import { useState } from 'react';
import { useParams } from 'react-router-dom';
import LocalizedLink from '../components/LocalizedLink.jsx';
import ContactClosing from '../components/editorial/ContactClosing';
import { ArrowUpRight } from '../components/ui/Icons';
import {
  CaseArchitecture, CaseBrief, CaseDecisions, CaseFacts, CasePager, CaseProof, CaseStack,
} from '../components/case/Shared';
import {
  ApiExperience, ApiMasthead, InfinityExperience, InfinityMasthead, IpanelExperience, IpanelMasthead,
  MetroExperience, MetroMasthead,
} from '../components/case/Experiences';
import { PROJECTS } from '../data/portfolioData';
import { CASE_NOTES } from '../data/caseNotes';
import { useLanguage } from '../i18n/LanguageContext';
import { AR_CASE_NOTES, getLocalizedProject } from '../i18n/translations';

function ApiCase({ project, note }) {
  const [selection, setSelection] = useState({ index: 2, malformed: false });
  const [pulse, setPulse] = useState(0);
  return (
    <>
      <ApiMasthead project={project} selection={selection} setSelection={setSelection} onSend={() => setPulse((p) => p + 1)} />
      <ApiExperience project={project} note={note} selection={selection} pulse={pulse} />
    </>
  );
}

export default function ProjectCaseStudy() {
  const { slug } = useParams();
  const { isArabic, language } = useLanguage();
  const sourceProject = PROJECTS[slug];
  const project = sourceProject ? getLocalizedProject(language, sourceProject) : null;

  if (!project) {
    return (
      <main id="main-content" className="page-main not-found wrap">
        <p className="mark mono">{isArabic ? 'مشروع / غير موجود' : 'Project / Not found'}</p>
        <h1 className="h-page">{isArabic ? 'هذا المشروع غير متاح.' : 'This project isn’t here.'}</h1>
        <p className="lead">{isArabic ? 'قد تكون دراسة المشروع انتقلت إلى مسار آخر. عد إلى الأعمال المختارة واختر مشروعًا آخر.' : 'The case study may have moved. Return to the selected work and choose another project.'}</p>
        <LocalizedLink className="btn" to="/#selected-work">{isArabic ? 'العودة للأعمال المختارة' : 'Back to selected work'} <ArrowUpRight className="btn__arrow" /></LocalizedLink>
      </main>
    );
  }

  const note = isArabic ? AR_CASE_NOTES[project.id] : CASE_NOTES[project.id];
  let top;
  if (project.id === 'ipanel') top = <><IpanelMasthead project={project} /><CaseFacts project={project} /><CaseBrief project={project} note={note} /><IpanelExperience note={note} /></>;
  else if (project.id === 'infinity-cts') top = <><InfinityMasthead project={project} /><CaseFacts project={project} /><CaseBrief project={project} note={note} /><InfinityExperience note={note} /></>;
  else if (project.id === 'metrosync') top = <><MetroMasthead project={project} /><CaseFacts project={project} /><MetroExperience note={note} /><CaseBrief project={project} note={note} /></>;
  else top = <><ApiCase project={project} note={note} /><CaseFacts project={project} /><CaseBrief project={project} note={note} /></>;

  return (
    <main id="main-content" className={`page-main case case--${project.id}`}>
      {top}
      <CaseProof project={project} />
      <CaseArchitecture project={project} note={note} />
      <CaseDecisions project={project} />
      <CaseStack project={project} />
      <CasePager project={project} />
      <ContactClosing eyebrow={isArabic ? `عمل مشترك · ${project.title}` : `Work together · ${project.title}`} title={isArabic ? 'هل لديك مشكلة مشابهة؟' : 'Have a similar problem to solve?'} />
    </main>
  );
}
