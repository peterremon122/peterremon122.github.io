import { useEffect } from 'react';
import styles from './LoadingScreen.module.css';

export default function LoadingScreen() {
  useEffect(() => {
    const bodyOverflow = document.body.style.overflow;
    const htmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = htmlOverflow;
    };
  }, []);

  return (
    <div className={styles.screen} role="status" aria-live="polite" aria-busy="true">
      <div className={styles.content}>
        <span className={styles.mark}>
          <span className={styles.markPulse} aria-hidden="true" />
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />
        </span>
        <p className={styles.message}>Good things take a moment. Thanks for your patience.</p>
        <span className={styles.progress} aria-hidden="true">
          <span className={styles.progressPulse} />
        </span>
      </div>
    </div>
  );
}
