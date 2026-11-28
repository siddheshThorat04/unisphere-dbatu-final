import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { MdDelete, MdCheckCircle, MdAdd, MdClose, MdHome, MdOutlineImage, MdHourglassTop } from "react-icons/md";
import dp from "../assets/dp.png";
import { useAuthContext } from "../context/authContext";
import { useDarkThemeContext } from "../context/DarkTheme";

const API =
  import.meta.env.VITE_MODE === "DEVELOPMENT"
    ? import.meta.env.VITE_API_DEV
    : import.meta.env.VITE_API_PRODUCTION;

const MAX_IMAGE_MB = 5;
const toastOpts = { position: "top-center", autoClose: 800, className: "custom-toast" };

const timeAgo = (date) => {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (Number.isNaN(s)) return "";
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

const SkeletonCard = ({ dark }) => (
  <div className={`animate-pulse rounded-2xl border p-5 ${dark ? "border-white/10 bg-white/5" : "border-black/10 bg-gray-50"}`}>
    <div className={`h-5 w-2/3 rounded ${dark ? "bg-white/10" : "bg-black/10"}`} />
    <div className={`mt-4 h-3 w-full rounded ${dark ? "bg-white/10" : "bg-black/10"}`} />
    <div className={`mt-2 h-3 w-5/6 rounded ${dark ? "bg-white/10" : "bg-black/10"}`} />
    <div className={`mt-4 h-40 w-full rounded-xl ${dark ? "bg-white/10" : "bg-black/10"}`} />
  </div>
);

const News = () => {
  const { authUser } = useAuthContext();
  const { isDark } = useDarkThemeContext();
  const dark = isDark === "false"; // existing convention: "false" = dark theme

  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const [isAdding, setIsAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isForAll, setIsForAll] = useState(false);
  const [file, setFile] = useState(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const loadNews = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/api/user/getNews`, { withCredentials: true });
      setNews([...(res.data?.news || [])].reverse());
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  // Close lightbox / modal with Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setLightbox(null);
        setIsAdding(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const verifyNews = async (id) => {
    try {
      await axios.post(`${API}/api/admin/verifyNews/${id}`, {}, { withCredentials: true });
      toast.success("News verified", toastOpts);
      loadNews();
    } catch (e) {
      toast.error(e.response?.data?.error || "Could not verify", toastOpts);
    }
  };

  const deleteNews = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await axios.post(`${API}/api/user/deleteNews/${id}`, {}, { withCredentials: true });
      setNews((prev) => prev.filter((n) => n._id !== id));
      toast.success("News deleted", toastOpts);
    } catch (e) {
      toast.error(e.response?.data?.error || "Could not delete", toastOpts);
    }
  };

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_IMAGE_MB * 1024 * 1024) {
      toast.error(`Image must be under ${MAX_IMAGE_MB} MB`, toastOpts);
      e.target.value = "";
      return;
    }
    setFile(f);
  };

  const closeForm = () => {
    setIsAdding(false);
    setTitle("");
    setDescription("");
    setIsForAll(false);
    setFile(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return toast.error("Please add a title", toastOpts);
    const formData = new FormData();
    if (file) formData.append("image", file);
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("isForAll", isForAll);
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/api/user/addNews`, formData, { withCredentials: true });
      toast.success(res.data.message || "Sent to verification", toastOpts);
      closeForm();
      window.scrollTo({ top: 0, behavior: "smooth" });
      loadNews();
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not post. Try again.", toastOpts);
    } finally {
      setSubmitting(false);
    }
  };

  // ---- theme tokens ----
  const page = dark ? "bg-black text-white" : "bg-gray-50 text-gray-900";
  const card = dark ? "border-white/10 bg-neutral-900/70" : "border-black/10 bg-white shadow-sm";
  const muted = dark ? "text-gray-400" : "text-gray-500";
  const input = dark
    ? "border-white/15 bg-white/5 text-white placeholder-gray-500 focus:border-blue-400"
    : "border-black/15 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500";

  const canManage = (item) => authUser?.isAdmin || authUser?._id === item.postedBy?._id;

  return (
    <div className={`min-h-screen ${page}`}>
      {/* Header */}
      <header className={`sticky top-0 z-20 border-b backdrop-blur ${dark ? "border-white/10 bg-black/70" : "border-black/10 bg-gray-50/80"}`}>
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <h1 className="text-2xl font-semibold tracking-tight" style={{ fontFamily: '"News Cycle", sans-serif' }}>
            Latest News
          </h1>
          <a
            href="/"
            aria-label="Home"
            className={`grid h-10 w-10 place-items-center rounded-full transition ${dark ? "hover:bg-white/10" : "hover:bg-black/5"}`}
          >
            <MdHome className="text-2xl" />
          </a>
        </div>
      </header>

      {/* Feed */}
      <main className="mx-auto max-w-2xl space-y-4 px-4 pb-28 pt-5">
        {loading && (
          <>
            <SkeletonCard dark={dark} />
            <SkeletonCard dark={dark} />
          </>
        )}

        {!loading && error && (
          <div className={`rounded-2xl border p-8 text-center ${card}`}>
            <p className="text-lg font-medium">Couldn't load the news</p>
            <button
              onClick={() => {
                setLoading(true);
                loadNews();
              }}
              className="mt-4 rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && news.length === 0 && (
          <div className={`rounded-2xl border p-10 text-center ${card}`}>
            <div className="text-4xl">📰</div>
            <p className="mt-3 text-lg font-medium">Nothing here yet</p>
            <p className={`mt-1 text-sm ${muted}`}>What's happening in your college? Be the first to share it.</p>
            <button
              onClick={() => setIsAdding(true)}
              className="mt-5 rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              Post news
            </button>
          </div>
        )}

        {news.map((item) => (
          <article key={item._id} className={`overflow-hidden rounded-2xl border ${card}`}>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="break-words text-xl font-semibold leading-snug" style={{ fontFamily: '"News Cycle", sans-serif', fontSize: "1.4rem" }}>
                  {item.title}
                </h2>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                    item.isForAll
                      ? dark
                        ? "bg-purple-500/20 text-purple-300"
                        : "bg-purple-100 text-purple-700"
                      : dark
                      ? "bg-blue-500/20 text-blue-300"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {item.isForAll ? "All colleges" : item.college?.name || "College"}
                </span>
              </div>

              {item.description && (
                <p className={`mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed ${dark ? "text-gray-300" : "text-gray-700"}`}>
                  {item.description}
                </p>
              )}
            </div>

            {item.image && (
              <button type="button" onClick={() => setLightbox(item.image)} className="block w-full cursor-zoom-in">
                <img src={item.image} alt="" loading="lazy" className="max-h-96 w-full object-cover" />
              </button>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <a href={`/profile/${item.postedBy?._id}`} className="flex min-w-0 items-center gap-2">
                <img src={dp} alt="" className="h-8 w-8 rounded-full object-cover" />
                <span className="truncate text-sm font-medium">{item.postedBy?.username || "Unknown"}</span>
                <span className={`text-xs ${muted}`}>· {timeAgo(item.createdAt)}</span>
              </a>

              <div className="flex items-center gap-2">
                {!item.isVerified && (
                  <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-500">
                    <MdHourglassTop /> Pending
                  </span>
                )}
                {authUser?.isAdmin && !item.isVerified && (
                  <button
                    onClick={() => verifyNews(item._id)}
                    className="flex items-center gap-1 rounded-full bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-500"
                  >
                    <MdCheckCircle className="text-base" /> Verify
                  </button>
                )}
                {canManage(item) && (
                  <button
                    onClick={() => deleteNews(item._id)}
                    aria-label="Delete post"
                    className="grid h-8 w-8 place-items-center rounded-full text-red-500 transition hover:bg-red-500/10"
                  >
                    <MdDelete className="text-xl" />
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </main>

      {/* Add button */}
      <button
        onClick={() => setIsAdding(true)}
        aria-label="Post news"
        className="fixed bottom-6 right-6 z-30 grid h-14 w-14 place-items-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 transition hover:scale-105 hover:bg-blue-500 active:scale-95"
      >
        <MdAdd className="text-3xl" />
      </button>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          <button className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20" aria-label="Close">
            <MdClose />
          </button>
          <img src={lightbox} alt="" className="max-h-full max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      {/* Add-news modal */}
      {isAdding && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" onClick={closeForm}>
          <form
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-6 sm:rounded-3xl ${dark ? "bg-neutral-900 text-white" : "bg-white text-gray-900"}`}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Post latest happening</h2>
              <button type="button" onClick={closeForm} aria-label="Close" className={`grid h-9 w-9 place-items-center rounded-full ${dark ? "hover:bg-white/10" : "hover:bg-black/5"}`}>
                <MdClose className="text-xl" />
              </button>
            </div>

            <label className="block text-sm font-medium">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              placeholder="What's the headline?"
              className={`mt-1 w-full rounded-xl border px-4 py-3 outline-none transition ${input}`}
            />

            <label className="mt-4 block text-sm font-medium">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={5000}
              rows={4}
              placeholder="Add some details (optional)"
              className={`mt-1 w-full resize-none rounded-xl border px-4 py-3 outline-none transition ${input}`}
            />

            <label className="mt-4 block text-sm font-medium">Who should see it?</label>
            <div className={`mt-1 grid grid-cols-2 gap-1 rounded-xl p-1 ${dark ? "bg-white/5" : "bg-gray-100"}`}>
              {[
                [false, "My college"],
                [true, "All colleges"],
              ].map(([val, label]) => (
                <button
                  type="button"
                  key={label}
                  onClick={() => setIsForAll(val)}
                  className={`rounded-lg py-2 text-sm font-medium transition ${
                    isForAll === val ? "bg-blue-600 text-white shadow" : dark ? "text-gray-300 hover:bg-white/10" : "text-gray-600 hover:bg-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label className="mt-4 block text-sm font-medium">Image <span className={`font-normal ${muted}`}>(optional, max {MAX_IMAGE_MB} MB)</span></label>
            {preview ? (
              <div className="relative mt-1">
                <img src={preview} alt="Preview" className="max-h-48 w-full rounded-xl object-cover" />
                <button type="button" onClick={() => setFile(null)} aria-label="Remove image" className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white hover:bg-black">
                  <MdClose />
                </button>
              </div>
            ) : (
              <label className={`mt-1 flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed py-6 text-sm transition ${dark ? "border-white/20 text-gray-400 hover:border-white/40" : "border-black/20 text-gray-500 hover:border-black/40"}`}>
                <MdOutlineImage className="text-3xl" />
                Tap to add an image
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={pickFile} className="hidden" />
              </label>
            )}

            <p className={`mt-4 text-center text-xs ${muted}`}>Your post will appear once an admin verifies it.</p>

            <button
              type="submit"
              disabled={submitting}
              className="mt-4 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Posting…" : "Submit for verification"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default News;
