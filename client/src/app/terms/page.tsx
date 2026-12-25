import Link from 'next/link';

export const metadata = { title: 'Terms & Conditions' };

const sections = [
  {
    title: '1. Terms',
    body: [
      'By accessing this website, you agree to be bound by these terms and conditions and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.',
      'The materials contained on this website are provided for general information and job discovery purposes. Jobtex may update these terms at any time without prior notice.',
    ],
  },
  {
    title: '2. Use of the platform',
    body: [
      'You may use Jobtex to browse job listings, view company information, and submit applications through the methods provided by employers (external links or email). You agree not to misuse the platform, attempt unauthorized access, or submit false or misleading information.',
      'Employers and administrators are responsible for the accuracy of job postings and company details they publish. Jobtex does not guarantee the completeness, accuracy, or availability of any listing.',
    ],
  },
  {
    title: '3. Accounts and admin access',
    body: [
      'Admin access is provided to authorized users only. You are responsible for maintaining the confidentiality of your login credentials and for all activity performed under your account.',
      'We may suspend or revoke access if we believe an account is being used improperly or in violation of these terms.',
    ],
  },
  {
    title: '4. Content and intellectual property',
    body: [
      'All site content, branding, and design elements are owned by Jobtex or their respective owners and are protected by applicable intellectual property laws. Job descriptions and company marks remain the property of their respective owners.',
      'You may not reproduce, distribute, or create derivative works from site materials without prior written permission, except as permitted by law.',
    ],
  },
  {
    title: '5. Disclaimer',
    body: [
      'The materials on Jobtex are provided on an “as is” basis. Jobtex makes no warranties, expressed or implied, and disclaims all other warranties including, without limitation, implied warranties of merchantability, fitness for a particular purpose, or non-infringement.',
      'We do not warrant that the site will be uninterrupted, secure, or error-free, or that listings will always be current.',
    ],
  },
  {
    title: '6. Limitations',
    body: [
      'In no event shall Jobtex or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on this website.',
    ],
  },
  {
    title: '7. Contact',
    body: [
      'If you have questions about these Terms & Conditions, contact us at hello@jobtex.example.',
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Terms &amp; Conditions</span></div>
          <h1>Terms &amp; Conditions</h1>
        </div>
      </div>

      <section className="section">
        <div className="container terms-layout">
          <div className="terms-card">
            <p className="terms-updated">Last updated: December 25, 2026</p>
            {sections.map((s) => (
              <div key={s.title} className="terms-section">
                <h2>{s.title}</h2>
                {s.body.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            ))}
          </div>
          <aside className="terms-aside">
            <div className="side-card">
              <h3>Need help?</h3>
              <p style={{ color: 'var(--muted)', marginTop: 0 }}>Have a question about jobs, postings, or your account?</p>
              <p style={{ marginBottom: 0 }}><strong>Email:</strong> hello@jobtex.example</p>
              <div style={{ marginTop: 18 }}>
                <Link href="/jobs" className="btn btn-primary btn-sm">Browse Jobs</Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
