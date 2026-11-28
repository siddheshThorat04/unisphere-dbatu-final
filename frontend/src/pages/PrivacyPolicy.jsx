import React from "react";
import { PageShell, Card, useTheme } from "../components/ui";

const PrivacyPolicy = () => {
  const { t } = useTheme();
  return (
    <PageShell title="Privacy Policy">
      <Card className="space-y-4 p-6">
        <p className={`leading-relaxed ${t.body}`}>
          At <strong>Matrics</strong>, your privacy and trust are our top priorities. We are committed to protecting your personal information and providing a secure platform for all our users.
        </p>
        <p className={`leading-relaxed ${t.body}`}>
          🔒 <strong>No Chat Logs Saved:</strong> Chat messages are delivered in real time and <strong>are not stored on any server</strong>. Once the session ends, the data is gone. We respect your conversations and believe privacy is a right, not a feature.
        </p>
        <p className={`leading-relaxed ${t.body}`}>
          🛠️ We only collect limited non-personal data like browser type and session duration to improve user experience — never your private conversations.
        </p>
        <p className={`leading-relaxed ${t.body}`}>
          🙌 Our platform is built by students, for students. We aim to create a safe, respectful, and transparent environment for everyone across 70+ colleges.
        </p>
        <p className={`text-sm ${t.muted}`}>
          By using Matrics, you agree to this privacy-first approach. For any concerns, contact us through the Contact Us page.
        </p>
      </Card>
    </PageShell>
  );
};

export default PrivacyPolicy;
