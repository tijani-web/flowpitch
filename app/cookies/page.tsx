import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Cookie Policy - FlowPitch',
  description: 'How FlowPitch uses cookies and similar technologies.',
}

export default function CookiePolicy() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-16 max-w-4xl">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Cookie Policy
          </h1>
          <p className="text-muted-foreground text-lg">
            Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        <div className="prose prose-lg dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. What Are Cookies?</h2>
            <p>
              Cookies are small text files that are placed on your device when you visit a website. They are widely used to make websites work more efficiently and provide information to website owners.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. How We Use Cookies</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold mb-2">Essential Cookies</h3>
                <p>
                  These are necessary for the website to function. They enable basic features like page navigation and access to secure areas.
                  <br />
                  <span className="text-muted-foreground">Example: Session cookies for keeping you logged in.</span>
                </p>
              </div>

              <div>
                <h3 className="text-xl font-semibold mb-2">Functional Cookies</h3>
                <p>
                  These remember your preferences and choices (like language or region) to provide enhanced, more personal features.
                  <br />
                  <span className="text-muted-foreground">Example: Remembering your theme preference (light/dark mode).</span>
                </p>
              </div>

              <div>
                <h3 className="text-xl font-semibold mb-2">Analytics Cookies</h3>
                <p>
                  These help us understand how visitors interact with our website by collecting and reporting information anonymously.
                  <br />
                  <span className="text-muted-foreground">Example: Tracking which features are most used.</span>
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. Cookies We Use</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="py-3 px-4 text-left">Cookie Name</th>
                    <th className="py-3 px-4 text-left">Purpose</th>
                    <th className="py-3 px-4 text-left">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4 font-mono text-sm">session_id</td>
                    <td className="py-3 px-4">Maintains your login session</td>
                    <td className="py-3 px-4">Session</td>
                  </tr>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4 font-mono text-sm">user_preferences</td>
                    <td className="py-3 px-4">Stores your UI preferences</td>
                    <td className="py-3 px-4">1 year</td>
                  </tr>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4 font-mono text-sm">_ga</td>
                    <td className="py-3 px-4">Google Analytics - distinguishes users</td>
                    <td className="py-3 px-4">2 years</td>
                  </tr>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4 font-mono text-sm">_gid</td>
                    <td className="py-3 px-4">Google Analytics - distinguishes users</td>
                    <td className="py-3 px-4">24 hours</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Third-Party Cookies</h2>
            <p>
              Some cookies are placed by third-party services that appear on our pages. For example:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-3">
              <li><strong>Google Analytics:</strong> Helps us understand how visitors use our site</li>
              <li><strong>Payment processors:</strong> If you upgrade to a paid plan</li>
              <li><strong>Social media:</strong> If you use social login features</li>
            </ul>
            <p className="mt-3">
              We do not control these third-party cookies. Please refer to their respective privacy policies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Managing Cookies</h2>
            <div className="space-y-3">
              <p><strong>Browser Settings:</strong> Most browsers allow you to refuse cookies. However, blocking essential cookies may affect website functionality.</p>
              
              <div>
                <p className="font-medium mb-2">To manage cookies in popular browsers:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google Chrome</a></li>
                  <li><a href="https://support.mozilla.org/en-US/kb/enhanced-tracking-protection-firefox-desktop" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Mozilla Firefox</a></li>
                  <li><a href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Safari</a></li>
                  <li><a href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Microsoft Edge</a></li>
                </ul>
              </div>

              <p><strong>Consent Banner:</strong> When you first visit FlowPitch, you can choose which cookies to accept.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Do Not Track</h2>
            <p>
              Some browsers have a "Do Not Track" feature that tells websites you do not want to be tracked. FlowPitch currently does not respond to Do Not Track signals.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Updates to This Policy</h2>
            <p>
              We may update this Cookie Policy from time to time. We will notify you of any material changes by posting the new policy on this page.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Contact Us</h2>
            <div className="space-y-1">
              <p>If you have questions about our use of cookies:</p>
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