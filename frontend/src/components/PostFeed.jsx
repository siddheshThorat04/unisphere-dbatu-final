import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { MdDelete, MdCheckCircle, MdOutlineImage, MdClose, MdHourglassTop } from "react-icons/md";
import dp from "../assets/dp.png";
import { useAuthContext } from "../context/authContext";
import { API, toastOpts, errMsg, timeAgo } from "../lib/api";
import {
  PageShell, Card, Pill, Button, IconButton, Fab, SkeletonCard, EmptyState, ErrorState,
  Lightbox, Modal, Field, TextInput, TextArea, Segmented, Avatar, useTheme,
} from "./ui";

const MAX_IMAGE_MB = 5;

/**
 * Shared feed used by News and Events (same behaviour, different endpoints/fields).
 */
const PostFeed = ({ title, noun, icon, listPath, listKey, titleField, addPath, deletePath, verifyPath, formTitle, emptyText }) => {
  const { authUser } = useAuthContext();
  const { dark, t } = useTheme();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const [isAdding, setIsAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isForAll, setIsForAll] = useState(false);
  const [file, setFile] = useState(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`${API}${listPath}`, { withCredentials: true });
      setItems([...(res.data?.[listKey] || [])].reverse());
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [listPath, listKey]);

  useEffect(() => {
    load();
  }, [load]);

  const verify = async (id) => {
    try {
      await axios.post(`${API}${verifyPath}/${id}`, {}, { withCredentials: true });
      toast.success(`${noun} verified`, toastOpts);
      load();
    } catch (e) {
      toast.error(errMsg(e, "Could not verify"), toastOpts);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await axios.post(`${API}${deletePath}/${id}`, {}, { withCredentials: true });
      setItems((prev) => prev.filter((n) => n._id !== id));
      toast.success(`${noun} deleted`, toastOpts);
    } catch (e) {
      toast.error(errMsg(e, "Could not delete"), toastOpts);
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
    setName("");
    setDescription("");
    setIsForAll(false);
    setFile(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Please add a title", toastOpts);
    const formData = new FormData();
    if (file) formData.append("image", file);
    formData.append(titleField, name.trim());
    formData.append("description", description.trim());
    formData.append("isForAll", isForAll);
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}${addPath}`, formData, { withCredentials: true });
      toast.success(res.data.message || "Sent to verification", toastOpts);
      closeForm();
      window.scrollTo({ top: 0, behavior: "smooth" });
      load();
    } catch (err) {
      toast.error(errMsg(err, "Could not post. Try again."), toastOpts);
    } finally {
      setSubmitting(false);
    }
  };

  const canManage = (item) => authUser?.isAdmin || authUser?._id === item.postedBy?._id;

  return (
    <PageShell title={title} fab={<Fab onClick={() => setIsAdding(true)} label={`Post ${noun}`} />}>
      <div className="space-y-4">
        {loading && (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        )}

        {!loading && error && <ErrorState onRetry={() => { setLoading(true); load(); }} />}

        {!loading && !error && items.length === 0 && (
          <EmptyState
            icon={icon}
            title="Nothing here yet"
            text={emptyText}
            action={<Button onClick={() => setIsAdding(true)}>Post {noun}</Button>}
          />
        )}

        {items.map((item) => (
          <Card key={item._id}>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="break-words font-semibold leading-snug" style={{ fontFamily: '"News Cycle", sans-serif', fontSize: "1.4rem" }}>
                  {item[titleField]}
                </h2>
                <Pill tone={item.isForAll ? "purple" : "blue"}>{item.isForAll ? "All colleges" : item.college?.name || "College"}</Pill>
              </div>
              {item.description && (
                <p className={`desc-scroll mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed ${t.body}`}>{item.description}</p>
              )}
            </div>

            {item.image && (
              <button type="button" onClick={() => setLightbox(item.image)} className="block w-full cursor-zoom-in">
                <img src={item.image} alt="" loading="lazy" className={`max-h-96 w-full object-contain ${dark ? "bg-black" : "bg-gray-100"}`} />
              </button>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <Link to={`/profile/${item.postedBy?._id}`} className="flex min-w-0 items-center gap-2">
                <Avatar src={dp} />
                <span className="truncate text-sm font-medium">{item.postedBy?.username || "Unknown"}</span>
                <span className={`text-xs ${t.muted}`}>· {timeAgo(item.createdAt)}</span>
              </Link>
              <div className="flex items-center gap-2">
                {!item.isVerified && (
                  <Pill tone="amber"><MdHourglassTop /> Pending</Pill>
                )}
                {authUser?.isAdmin && !item.isVerified && (
                  <Button variant="success" className="!px-3 !py-1.5 text-xs" onClick={() => verify(item._id)}>
                    <MdCheckCircle className="text-base" /> Verify
                  </Button>
                )}
                {canManage(item) && (
                  <IconButton label="Delete post" className="text-red-500 hover:!bg-red-500/10" onClick={() => remove(item._id)}>
                    <MdDelete className="text-xl" />
                  </IconButton>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Lightbox src={lightbox} onClose={() => setLightbox(null)} />

      {isAdding && (
        <Modal title={formTitle} onClose={closeForm} onSubmit={submit}>
          <Field label="Title">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} maxLength={200} placeholder="What's the headline?" />
          </Field>
          <Field label="Description">
            <TextArea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={5000} rows={4} placeholder="Add some details (optional)" />
          </Field>
          <Field label="Who should see it?">
            <Segmented value={isForAll} onChange={setIsForAll} options={[[false, "My college"], [true, "All colleges"]]} />
          </Field>
          <Field label="Image" hint={`(optional, max ${MAX_IMAGE_MB} MB)`}>
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="max-h-48 w-full rounded-xl object-cover" />
                <button type="button" onClick={() => setFile(null)} aria-label="Remove image" className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white hover:bg-black">
                  <MdClose />
                </button>
              </div>
            ) : (
              <span className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed py-6 text-sm transition ${dark ? "border-white/20 text-gray-400 hover:border-white/40" : "border-black/20 text-gray-500 hover:border-black/40"}`}>
                <MdOutlineImage className="text-3xl" />
                Tap to add an image
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={pickFile} className="hidden" />
              </span>
            )}
          </Field>
          <p className={`mt-4 text-center text-xs ${t.muted}`}>Your post will appear once an admin verifies it.</p>
          <Button type="submit" disabled={submitting} className="mt-4 w-full !py-3">
            {submitting ? "Posting…" : "Submit for verification"}
          </Button>
        </Modal>
      )}
    </PageShell>
  );
};

export default PostFeed;
