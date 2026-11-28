import React, { useEffect } from "react";
import { MdHome, MdClose, MdAdd, MdDarkMode, MdLightMode, MdArrowBack } from "react-icons/md";
import { Link } from "react-router-dom";
import { useDarkThemeContext } from "../context/DarkTheme";

/* ------------------------------------------------------------------ */
/* Theme: the app stores isDark as the STRING "false" for dark theme.  */
/* ------------------------------------------------------------------ */
export const useTheme = () => {
  const { isDark, setDark } = useDarkThemeContext();
  const dark = isDark === "false";

  useEffect(() => {
    document.body.style.backgroundColor = dark ? "#000" : "#f9fafb";
  }, [dark]);

  const toggle = () => {
    const next = dark ? "true" : "false";
    setDark(next);
    localStorage.setItem("isDark", next);
  };

  const t = {
    page: dark ? "bg-black text-white" : "bg-gray-50 text-gray-900",
    card: dark ? "border-white/10 bg-neutral-900/70" : "border-black/10 bg-white shadow-sm",
    muted: dark ? "text-gray-400" : "text-gray-500",
    body: dark ? "text-gray-300" : "text-gray-700",
    hover: dark ? "hover:bg-white/10" : "hover:bg-black/5",
    input: dark
      ? "border-white/15 bg-white/5 text-white placeholder-gray-500 focus:border-blue-400"
      : "border-black/15 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500",
    sheet: dark ? "bg-neutral-900 text-white" : "bg-white text-gray-900",
    divider: dark ? "border-white/10" : "border-black/10",
    soft: dark ? "bg-white/5" : "bg-gray-100",
  };
  return { dark, t, toggle };
};

const headingFont = { fontFamily: '"News Cycle", sans-serif' };

/* ------------------------------ Layout ------------------------------ */
export const PageShell = ({ title, children, back = "/", hideHome = false, action, maxW = "max-w-2xl", fab }) => {
  const { dark, t, toggle } = useTheme();
  return (
    <div className={`min-h-screen ${t.page}`}>
      <header className={`sticky top-0 z-20 border-b backdrop-blur ${dark ? "border-white/10 bg-black/70" : "border-black/10 bg-gray-50/80"}`}>
        <div className={`mx-auto flex ${maxW} items-center justify-between gap-2 px-4 py-3`}>
          <div className="flex min-w-0 items-center gap-2">
            {!hideHome && back !== "/" && (
              <Link to={back} aria-label="Back" className={`grid h-9 w-9 place-items-center rounded-full ${t.hover}`}>
                <MdArrowBack className="text-xl" />
              </Link>
            )}
            <h1 className="truncate text-2xl font-semibold tracking-tight" style={headingFont}>{title}</h1>
          </div>
          <div className="flex items-center gap-1">
            {action}
            <button onClick={toggle} aria-label="Toggle theme" className={`grid h-10 w-10 place-items-center rounded-full ${t.hover}`}>
              {dark ? <MdLightMode className="text-xl" /> : <MdDarkMode className="text-xl" />}
            </button>
            {!hideHome && (
              <Link to="/" aria-label="Home" className={`grid h-10 w-10 place-items-center rounded-full ${t.hover}`}>
                <MdHome className="text-2xl" />
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className={`mx-auto ${maxW} px-4 pb-28 pt-5`}>{children}</main>
      {fab}
    </div>
  );
};

/* ------------------------------ Pieces ------------------------------ */
export const Card = ({ className = "", children, ...rest }) => {
  const { t } = useTheme();
  return <div className={`overflow-hidden rounded-2xl border ${t.card} ${className}`} {...rest}>{children}</div>;
};

export const Pill = ({ tone = "blue", children, className = "" }) => {
  const { dark } = useTheme();
  const tones = {
    blue: dark ? "bg-blue-500/20 text-blue-300" : "bg-blue-100 text-blue-700",
    purple: dark ? "bg-purple-500/20 text-purple-300" : "bg-purple-100 text-purple-700",
    amber: "bg-amber-500/15 text-amber-500",
    green: dark ? "bg-green-500/20 text-green-300" : "bg-green-100 text-green-700",
  };
  return <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${tones[tone]} ${className}`}>{children}</span>;
};

export const Button = ({ variant = "primary", className = "", children, ...rest }) => {
  const { t } = useTheme();
  const styles = {
    primary: "bg-blue-600 text-white hover:bg-blue-500",
    success: "bg-green-600 text-white hover:bg-green-500",
    danger: "bg-red-600 text-white hover:bg-red-500",
    ghost: `${t.soft} ${t.hover}`,
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export const IconButton = ({ label, className = "", children, ...rest }) => {
  const { t } = useTheme();
  return (
    <button aria-label={label} title={label} className={`grid h-9 w-9 place-items-center rounded-full transition ${t.hover} ${className}`} {...rest}>
      {children}
    </button>
  );
};

export const Fab = ({ onClick, label = "Add" }) => (
  <button
    onClick={onClick}
    aria-label={label}
    className="fixed bottom-6 right-6 z-30 grid h-14 w-14 place-items-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 transition hover:scale-105 hover:bg-blue-500 active:scale-95"
  >
    <MdAdd className="text-3xl" />
  </button>
);

export const SkeletonCard = ({ image = true }) => {
  const { dark } = useTheme();
  const bar = dark ? "bg-white/10" : "bg-black/10";
  return (
    <div className={`animate-pulse rounded-2xl border p-5 ${dark ? "border-white/10 bg-white/5" : "border-black/10 bg-gray-50"}`}>
      <div className={`h-5 w-2/3 rounded ${bar}`} />
      <div className={`mt-4 h-3 w-full rounded ${bar}`} />
      <div className={`mt-2 h-3 w-5/6 rounded ${bar}`} />
      {image && <div className={`mt-4 h-40 w-full rounded-xl ${bar}`} />}
    </div>
  );
};

export const EmptyState = ({ icon = "📭", title, text, action }) => {
  const { t } = useTheme();
  return (
    <Card className="p-10 text-center">
      <div className="text-4xl">{icon}</div>
      <p className="mt-3 text-lg font-medium">{title}</p>
      {text && <p className={`mt-1 text-sm ${t.muted}`}>{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
};

export const ErrorState = ({ onRetry, text = "Couldn't load this page" }) => (
  <EmptyState icon="⚠️" title={text} action={onRetry && <Button onClick={onRetry}>Try again</Button>} />
);

export const Avatar = ({ src, size = "h-8 w-8" }) => <img src={src} alt="" className={`${size} rounded-full object-cover`} />;

/* ------------------------------ Overlays ------------------------------ */
const useEscape = (fn) =>
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && fn();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fn]);

export const Lightbox = ({ src, onClose }) => {
  useEscape(onClose);
  if (!src) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={onClose}>
      <button className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20" aria-label="Close">
        <MdClose />
      </button>
      <img src={src} alt="" className="max-h-full max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
    </div>
  );
};

export const Modal = ({ title, onClose, onSubmit, children }) => {
  const { t } = useTheme();
  useEscape(onClose);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 sm:items-center sm:p-4" onClick={onClose}>
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className={`max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-6 sm:rounded-3xl ${t.sheet}`}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{title}</h2>
          <IconButton label="Close" type="button" onClick={onClose}><MdClose className="text-xl" /></IconButton>
        </div>
        {children}
      </form>
    </div>
  );
};

/* ------------------------------ Form bits ------------------------------ */
export const Field = ({ label, hint, children }) => {
  const { t } = useTheme();
  return (
    <label className="mt-4 block first:mt-0">
      <span className="text-sm font-medium">
        {label} {hint && <span className={`font-normal ${t.muted}`}>{hint}</span>}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
};

export const TextInput = (props) => {
  const { t } = useTheme();
  return <input className={`w-full rounded-xl border px-4 py-3 outline-none transition ${t.input}`} {...props} />;
};

export const TextArea = (props) => {
  const { t } = useTheme();
  return <textarea className={`w-full resize-none rounded-xl border px-4 py-3 outline-none transition ${t.input}`} {...props} />;
};

export const Segmented = ({ value, onChange, options }) => {
  const { t } = useTheme();
  return (
    <div className={`grid gap-1 rounded-xl p-1 ${t.soft}`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map(([val, label]) => (
        <button
          type="button"
          key={label}
          onClick={() => onChange(val)}
          className={`rounded-lg py-2 text-sm font-medium transition ${value === val ? "bg-blue-600 text-white shadow" : `${t.muted} ${t.hover}`}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};
