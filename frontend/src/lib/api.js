export const API =
  import.meta.env.VITE_MODE === "DEVELOPMENT"
    ? import.meta.env.VITE_API_DEV
    : import.meta.env.VITE_API_PRODUCTION;

export const toastOpts = { position: "top-center", autoClose: 800, className: "custom-toast" };

export const errMsg = (e, fallback = "Something went wrong") => e?.response?.data?.error || fallback;

export const timeAgo = (date) => {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (Number.isNaN(s) || s < 0) return "";
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};
