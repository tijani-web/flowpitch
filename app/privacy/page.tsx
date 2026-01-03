import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy - FlowPitch',
  description: 'How we collect, use, and protect your data on FlowPitch.',
}

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-16 max-w-4xl">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Privacy Policy
          </h1>
          <p className="text-muted-foreground text-lg">
            Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        <div className="prose prose-lg dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Information We Collect</h2>
            <div className="space-y-3">
              <p>
                <strong>Account Information:</strong> When you create an account, we collect your name, email address, and username.
              </p>
              <p>
                <strong>Profile Information:</strong> Optional information you provide like profile picture, bio, and social links.
              </p>
              <p>
                <strong>Content You Create:</strong> Projects, features, comments, votes, and other content you submit.
              </p>
              <p>
                <strong>Usage Data:</strong> How you interact with our platform, including IP address, browser type, and pages visited.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>To provide and maintain our service</li>
              <li>To authenticate your account and keep it secure</li>
              <li>To send important notifications about your account</li>
              <li>To improve our platform and develop new features</li>
              <li>To communicate with you about updates and announcements</li>
              <li>To prevent fraud and abuse of our platform</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. Data Sharing & Disclosure</h2>
            <p>We do not sell your personal data. We may share information:</p>
            <ul className="list-disc pl-6 space-y-2 mt-3">
              <li><strong>With your consent:</strong> When you choose to make your profile or projects public</li>
              <li><strong>Service providers:</strong> With trusted third parties who help us operate our platform (like hosting, analytics)</li>
              <li><strong>Legal requirements:</strong> When required by law or to protect our rights</li>
              <li><strong>Business transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2 mt-3">
              <li>Access and download your data</li>
              <li>Correct inaccurate information</li>
              <li>Delete your account and data</li>
              <li>Object to or restrict processing of your data</li>
              <li>Withdraw consent at any time</li>
            </ul>
            <p className="mt-4">
              To exercise these rights, contact us at{' '}
              <a href="mailto:privacy@flowpitch.com" className="text-primary hover:underline">
                privacy@flowpitch.com
              </a>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Data Security</h2>
            <p>
              We implement industry-standard security measures to protect your data. However, no method of transmission over the internet is 100% secure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Cookies</h2>
            <p>
              We use cookies and similar technologies to provide and improve our service. You can control cookies through your browser settings.
              See our{' '}
              <a href="/cookie-policy" className="text-primary hover:underline">
                Cookie Policy
              </a>{' '}
              for more details.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Changes to This Policy</h2>
            <p>
              We may update this policy from time to time. We will notify you of significant changes by email or through our platform.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy, contact us at:
            </p>
            <div className="mt-3 space-y-1">
              <p>Email: <a href="mailto:privacy@flowpitch.com" className="text-primary hover:underline">privacy@flowpitch.com</a></p>
              <p>GitHub: <a href="https://github.com/tijani-web" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">github.com/tijani-web</a></p>
              <p>LinkedIn: <a href="https://www.linkedin.com/in/basit-tijani/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">linkedin.com/in/basit-tijani</a></p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}