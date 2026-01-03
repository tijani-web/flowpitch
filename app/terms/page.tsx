// app/terms-of-service/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms of Service - FlowPitch',
  description: 'Terms and conditions for using FlowPitch.',
}

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-16 max-w-4xl">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Terms of Service
          </h1>
          <p className="text-muted-foreground text-lg">
            Effective: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        <div className="prose prose-lg dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Agreement to Terms</h2>
            <p>
              By accessing or using FlowPitch ("Service"), you agree to be bound by these Terms of Service. 
              If you disagree with any part of these terms, you may not access the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Eligibility</h2>
            <p>You must be at least 13 years old to use this Service. By using FlowPitch, you represent that you are at least 13.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. User Accounts</h2>
            <div className="space-y-3">
              <p><strong>Account Creation:</strong> You must provide accurate and complete information when creating an account.</p>
              <p><strong>Account Security:</strong> You are responsible for maintaining the security of your account and password.</p>
              <p><strong>Account Responsibility:</strong> You are responsible for all activities that occur under your account.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Acceptable Use</h2>
            <p>You agree not to use the Service to:</p>
            <ul className="list-disc pl-6 space-y-2 mt-3">
              <li>Violate any laws or regulations</li>
              <li>Infringe on intellectual property rights</li>
              <li>Harass, abuse, or harm others</li>
              <li>Spread malware or viruses</li>
              <li>Spam or send unsolicited messages</li>
              <li>Attempt to gain unauthorized access to systems or data</li>
              <li>Impersonate others or provide false information</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. User Content</h2>
            <div className="space-y-3">
              <p><strong>Ownership:</strong> You retain ownership of any content you create on FlowPitch.</p>
              <p><strong>License to Us:</strong> By posting content, you grant us a worldwide license to use, display, and distribute that content solely to operate and improve the Service.</p>
              <p><strong>Public Content:</strong> Content marked as public may be visible to anyone and indexed by search engines.</p>
              <p><strong>Content Standards:</strong> You are responsible for ensuring your content complies with these Terms and applicable laws.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Intellectual Property</h2>
            <p>
              The FlowPitch platform, including its design, features, and functionality, is owned by FlowPitch and protected by intellectual property laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Service Availability</h2>
            <p>
              We strive to maintain Service availability but do not guarantee uninterrupted access. We may suspend or restrict access for maintenance, security, or other reasons.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Termination</h2>
            <p>
              We may terminate or suspend your account at our sole discretion if you violate these Terms. You may also delete your account at any time.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. Disclaimer of Warranties</h2>
            <p>
              The Service is provided "as is" without warranties of any kind, either express or implied. We do not warrant that the Service will be uninterrupted, secure, or error-free.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">10. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, FlowPitch shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">11. Changes to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. We will provide notice of material changes. Continued use of the Service after changes constitutes acceptance.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">12. Governing Law</h2>
            <p>
              These Terms shall be governed by the laws of [Your Country/State], without regard to its conflict of law provisions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">13. Contact Information</h2>
            <div className="space-y-1">
              <p>For questions about these Terms, contact:</p>
              <p>Email: <a href="mailto:legal@flowpitch.com" className="text-primary hover:underline">legal@flowpitch.com</a></p>
              <p>GitHub: <a href="https://github.com/tijani-web" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">github.com/tijani-web</a></p>
              <p>LinkedIn: <a href="https://www.linkedin.com/in/basit-tijani/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">linkedin.com/in/basit-tijani</a></p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}