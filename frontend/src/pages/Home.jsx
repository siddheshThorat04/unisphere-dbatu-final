import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { MdNewspaper, MdEvent, MdGroups, MdChat, MdHandshake, MdMenu, MdClose, MdPerson, MdEmojiEvents, MdInfo, MdMail, MdPrivacyTip, MdLogout, MdAdminPanelSettings, MdDarkMode, MdLightMode } from "react-icons/md";
import { useAuthContext } from "../context/authContext";
import { API } from "../lib/api";
import { useTheme, IconButton } from "../components/ui";

const tiles = [
  { to: "/news", label: "Insights", sub: "College news & updates", icon: MdNewspaper, grad: "from-blue-500 to-indigo-600" },
  { to: "/events", label: "Events", sub: "What's happening soon", icon: MdEvent, grad: "from-pink-500 to-rose-600" },
  { to: "/study-zone", label: "Study Together", sub: "Join a study room", icon: MdGroups, grad: "from-emerald-500 to-teal-600" },
  { to: "/chat", label: "Chat", sub: "Meet someone random", icon: MdChat, grad: "from-purple-500 to-fuchsia-600" },
  { to: "/collabrate", label: "Collaborate", sub: "Find project teammates", icon: MdHandshake, grad: "from-amber-500 to-orange-600" },
];

const Home = () => {
  const { authUser, setauthUser } = useAuthContext();
  const { dark, t, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  // Refresh the session cookie every 10 days
  useEffect(() => {
    const last = parseInt(localStorage.getItem("lastTokenRefresh") || "0", 10);
    if (Date.now() - last >= 10 * 24 * 60 * 60 * 1000) {
      axios
        .post(`${API}/api/auth/refreshToken`, {}, { withCredentials: true })
        .then(() => localStorage.setItem("lastTokenRefresh", Date.now()))
        .catch(() => {});
    }
  }, []);

  const logout = async () => {
    try {
      await axios.post(`${API}/api/auth/logout`, {}, { withCredentials: true });
    } catch {}
    localStorage.removeItem("authUser");
    setauthUser(null);
    window.location.href = "/";
  };

  const menu = [
    { to: `/profile/${authUser?._id}`, label: "Profile", icon: MdPerson },
    { to: "/Leadboard", label: "Leaderboard", icon: MdEmojiEvents },
    ...(authUser?.isAdmin ? [{ to: "/OnlyForAdmin", label: "Admin", icon: MdAdminPanelSettings }] : []),
    { to: "/about-us", label: "About us", icon: MdInfo },
    { to: "/contact-us", label: "Contact us", icon: MdMail },
    { to: "/privacy-policy", label: "Privacy policy", icon: MdPrivacyTip },
  ];

  return (
    <div className={`min-h-screen ${t.page}`}>
      <header className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
        <IconButton label="Menu" onClick={() => setOpen(true)} className="!h-11 !w-11">
          <MdMenu className="text-2xl" />
        </IconButton>
        <span className="text-xl font-semibold tracking-tight" style={{ fontFamily: '"News Cycle", sans-serif' }}>matrics</span>
        <IconButton label="Toggle theme" onClick={toggle} className="!h-11 !w-11">
          {dark ? <MdLightMode className="text-xl" /> : <MdDarkMode className="text-xl" />}
        </IconButton>
      </header>

      <main className="mx-auto max-w-2xl px-4 pb-10">
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          Hey <span className="text-purple-500">{authUser?.username || "stranger"}</span> 👋
        </h1>
        <p className={`mt-1 ${t.muted}`}>What would you like to do today?</p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
          {tiles.map(({ to, label, sub, icon: Icon, grad }, i) => (
            <Link
              key={to}
              to={to}
              className={`group relative overflow-hidden rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-lg ${t.card} ${i === 0 ? "col-span-2" : ""}`}
            >
              <div className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br ${grad} text-white shadow-md`}>
                <Icon className="text-2xl" />
              </div>
              <h2 className="mt-4 text-lg font-semibold">{label}</h2>
              <p className={`text-sm ${t.muted}`}>{sub}</p>
            </Link>
          ))}
        </div>
      </main>

      {/* Drawer */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/60" onClick={() => setOpen(false)}>
          <aside className={`h-full w-72 max-w-[80vw] p-5 shadow-xl ${t.sheet}`} onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xl font-semibold" style={{ fontFamily: '"News Cycle", sans-serif' }}>matrics</span>
              <IconButton label="Close menu" onClick={() => setOpen(false)}><MdClose className="text-xl" /></IconButton>
            </div>
            <nav className="space-y-1">
              {menu.map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium ${t.hover}`}>
                  <Icon className="text-xl" /> {label}
                </Link>
              ))}
              <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-red-500 hover:bg-red-500/10">
                <MdLogout className="text-xl" /> Log out
              </button>
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
};

export default Home;
