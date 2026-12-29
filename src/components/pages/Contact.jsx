import React from 'react';
import PageLayout from './PageLayout';
import { CONTACT_EMAIL } from '../../ads/config';

const Contact = () => (
  <PageLayout title="Contact">
    <p>Found a bug, spotted a data error, or have a suggestion? Get in touch.</p>
    {CONTACT_EMAIL ? (
      <p>
        Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>
    ) : (
      <p className="muted">A contact form is coming soon.</p>
    )}
  </PageLayout>
);

export default Contact;
