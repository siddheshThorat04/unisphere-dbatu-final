import React from "react";
import { PageShell, Card, useTheme } from "../components/ui";

const AboutUs = () => {
  const { t } = useTheme();
  return (
    <PageShell title="About Us">
      <Card className="space-y-4 p-6">
        <p className="text-lg font-medium">Hello Homie 🙋‍♂️</p>
        <p className={`leading-relaxed ${t.body}`}>
          Welcome to <strong>matrics</strong> — a digital space built to connect students from across the university. Whether you're looking to collaborate on projects, join events, or simply meet new people, matrics brings it all together in one seamless platform.
        </p>
        <p className={`leading-relaxed ${t.body}`}>
          With real-time chatting, event sharing, news updates, and academic project support, matrics is designed to empower over 70+ colleges with smarter student interactions and better campus networking.
        </p>
        <p className={`leading-relaxed ${t.body}`}>
          We’re on a mission to build a vibrant, inclusive, and tech-savvy student community. Join matrics — where your university journey meets innovation.
        </p>
      </Card>
    </PageShell>
  );
};

export default AboutUs;
