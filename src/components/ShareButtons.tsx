import { useEffect, useRef } from 'react';
import type { ShareOptions } from '../lib/share';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'genwise-share': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}

/** The standard GenWise Share + Copy pair (<genwise-share> from games-api's share.js). */
export default function ShareButtons({ options }: { options: ShareOptions }) {
  const ref = useRef<HTMLElement & { options?: ShareOptions }>(null);
  // React 18 passes attributes, not properties, to custom elements: set the object directly
  useEffect(() => {
    if (ref.current) ref.current.options = options;
  }, [options]);
  return <genwise-share ref={ref} style={{ maxWidth: 420, margin: '16px auto 0' }} />;
}
