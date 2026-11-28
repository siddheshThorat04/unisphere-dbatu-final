import React from "react";
import { FaInstagram, FaLinkedin } from "react-icons/fa";
import { PageShell, Card, useTheme } from "../components/ui";

const links = [
  { icon: FaInstagram, color: "text-pink-500", label: "Developer", text: "@sid__.4216", href: "https://www.instagram.com/sid__.4216" },
  { icon: FaLinkedin, color: "text-blue-500", label: "Developer", text: "Siddhesh Thorat on LinkedIn", href: "https://www.linkedin.com/in/siddhesh-thorat-379224295/" },
  { icon: FaInstagram, color: "text-pink-500", label: "Official page", text: "@matrics_updates", href: "https://www.instagram.com/matrics.online" },
];

const ContactUs = () => {
  const { t } = useTheme();
  return (
    <PageShell title="Contact Us">
      <p className={`mb-4 ${t.muted}`}>We'd love to hear from you! Reach out on any of our platforms below.</p>
      <div className="space-y-3">
        {links.map(({ icon: Icon, color, label, text, href }) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="block">
            <Card className="flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-md">
              <Icon className={`text-3xl ${color}`} />
              <div className="min-w-0">
                <div className={`text-xs ${t.muted}`}>{label}</div>
                <div className="truncate font-medium">{text}</div>
              </div>
            </Card>
          </a>
        ))}
      </div>
    </PageShell>
  );
};

export default ContactUs;
