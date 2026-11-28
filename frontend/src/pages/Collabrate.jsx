import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { MdDelete, MdOpenInNew } from "react-icons/md";
import dp from "../assets/dp.png";
import { useAuthContext } from "../context/authContext";
import { API, toastOpts, errMsg, timeAgo } from "../lib/api";
import {
  PageShell, Card, Button, IconButton, Fab, SkeletonCard, EmptyState, ErrorState,
  Modal, Field, TextInput, TextArea, Avatar, useTheme,
} from "../components/ui";

const normalizeLink = (v) => {
  const s = v.trim();
  if (!s) return "";
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
};

const Collabrate = () => {
  const { authUser } = useAuthContext();
  const { t } = useTheme();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/api/user/getProjects`, { withCredentials: true });
      setProjects(res.data?.projects || []);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const close = () => {
    setIsAdding(false);
    setTitle("");
    setDescription("");
    setLink("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return toast.error("Please add a title", toastOpts);
    setSubmitting(true);
    try {
      await axios.post(
        `${API}/api/user/createProject`,
        { title: title.trim(), description: description.trim(), link: normalizeLink(link) },
        { withCredentials: true }
      );
      toast.success("Project is now open for collaboration", toastOpts);
      close();
      load();
    } catch (err) {
      toast.error(errMsg(err, "Could not publish"), toastOpts);
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await axios.post(`${API}/api/user/deleteProject/${id}`, {}, { withCredentials: true });
      setProjects((p) => p.filter((x) => x._id !== id));
      toast.success("Project deleted", toastOpts);
    } catch (err) {
      toast.error(errMsg(err, "Could not delete"), toastOpts);
    }
  };

  return (
    <PageShell title="Collaborate" fab={<Fab onClick={() => setIsAdding(true)} label="Publish project" />}>
      <div className="space-y-4">
        {loading && (
          <>
            <SkeletonCard image={false} />
            <SkeletonCard image={false} />
          </>
        )}
        {!loading && error && <ErrorState onRetry={() => { setLoading(true); load(); }} />}
        {!loading && !error && projects.length === 0 && (
          <EmptyState
            icon="🤝"
            title="No projects yet"
            text="Got an idea or a project that needs teammates? Publish it here."
            action={<Button onClick={() => setIsAdding(true)}>Publish project</Button>}
          />
        )}

        {projects.map((p) => (
          <Card key={p._id}>
            <div className="p-5">
              <h2 className="break-words font-semibold leading-snug" style={{ fontFamily: '"News Cycle", sans-serif', fontSize: "1.4rem" }}>
                {p.title}
              </h2>
              {p.description && <p className={`desc-scroll mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed ${t.body}`}>{p.description}</p>}
              {p.link && (
                <a
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex max-w-full items-center gap-2 rounded-xl bg-blue-600/10 px-3 py-2 text-sm font-medium text-blue-500 hover:bg-blue-600/20"
                >
                  <MdOpenInNew className="shrink-0" />
                  <span className="truncate">{p.link.replace(/^https?:\/\//i, "")}</span>
                </a>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 px-5 pb-4">
              {p.postedBy ? (
                <Link to={`/profile/${p.postedBy._id}`} className="flex min-w-0 items-center gap-2">
                  <Avatar src={dp} />
                  <span className="truncate text-sm font-medium">{p.postedBy.username}</span>
                  <span className={`text-xs ${t.muted}`}>· {timeAgo(p.createdAt)}</span>
                </Link>
              ) : (
                <span />
              )}
              {(authUser?.isAdmin || authUser?._id === p.postedBy?._id) && (
                <IconButton label="Delete project" className="text-red-500 hover:!bg-red-500/10" onClick={() => remove(p._id)}>
                  <MdDelete className="text-xl" />
                </IconButton>
              )}
            </div>
          </Card>
        ))}
      </div>

      {isAdding && (
        <Modal title="Publish new project" onClose={close} onSubmit={submit}>
          <Field label="Title">
            <TextInput value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} placeholder="Project name" />
          </Field>
          <Field label="Description">
            <TextArea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={3000} rows={4} placeholder="What are you building? Who do you need?" />
          </Field>
          <Field label="Link" hint="(GitHub, Drive, Figma… optional)">
            <TextInput value={link} onChange={(e) => setLink(e.target.value)} placeholder="github.com/you/project" />
          </Field>
          <Button type="submit" disabled={submitting} className="mt-5 w-full !py-3">
            {submitting ? "Publishing…" : "Publish"}
          </Button>
        </Modal>
      )}
    </PageShell>
  );
};

export default Collabrate;
