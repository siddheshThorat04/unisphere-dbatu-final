import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { MdDelete, MdGroups } from "react-icons/md";
import { FaInstagram } from "react-icons/fa";
import { useAuthContext } from "../context/authContext";
import { API, toastOpts, errMsg } from "../lib/api";
import { PageShell, Card, IconButton, SkeletonCard, EmptyState, ErrorState, useTheme } from "../components/ui";

const StudyZone = () => {
  const { authUser } = useAuthContext();
  const { t } = useTheme();
  const [meets, setMeets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/api/user/getMeet`, { withCredentials: true });
      setMeets(res.data?.meet || []);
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

  const remove = async (id) => {
    if (!window.confirm("Delete this meeting?")) return;
    try {
      await axios.post(`${API}/api/admin/deleteMeet/${id}`, {}, { withCredentials: true });
      setMeets((m) => m.filter((x) => x._id !== id));
      toast.success("Meeting deleted", toastOpts);
    } catch (e) {
      toast.error(errMsg(e, "Could not delete"), toastOpts);
    }
  };

  return (
    <PageShell title="Study Zone">
      <p className={`mb-4 text-sm ${t.muted}`}>Join a room, switch your mic off and study together. 🤫</p>
      <div className="space-y-3">
        {loading && (
          <>
            <SkeletonCard image={false} />
            <SkeletonCard image={false} />
          </>
        )}
        {!loading && error && <ErrorState onRetry={() => { setLoading(true); load(); }} />}
        {!loading && !error && meets.length === 0 && (
          <EmptyState
            icon="📚"
            title="No study rooms right now"
            text="New meetings are added by the admin. Want one? Remind us on Instagram."
            action={
              <a
                href="https://www.instagram.com/sid__.4216/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-pink-500/10 px-4 py-2.5 text-sm font-semibold text-pink-500 hover:bg-pink-500/20"
              >
                <FaInstagram /> Remind us
              </a>
            }
          />
        )}

        {meets.map((m) => (
          <Card key={m._id} className="flex items-center gap-4 p-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-600/15 text-blue-500">
              <MdGroups className="text-3xl" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-lg font-semibold">{m.name}</h2>
            </div>
            <a
              href={m.link}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Join
            </a>
            {authUser?.isAdmin && (
              <IconButton label="Delete meeting" className="text-red-500 hover:!bg-red-500/10" onClick={() => remove(m._id)}>
                <MdDelete className="text-xl" />
              </IconButton>
            )}
          </Card>
        ))}
      </div>
    </PageShell>
  );
};

export default StudyZone;
