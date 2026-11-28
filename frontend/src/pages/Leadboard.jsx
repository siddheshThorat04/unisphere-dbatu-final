import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { FaUniversity } from "react-icons/fa";
import dp from "../assets/dp.png";
import { API } from "../lib/api";
import { PageShell, Card, SkeletonCard, EmptyState, ErrorState, Avatar, useTheme } from "../components/ui";

const medals = ["🥇", "🥈", "🥉"];

const Leadboard = () => {
  const { t } = useTheme();
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/api/admin/getLeadboard`);
      setBoard(Array.isArray(res.data) ? res.data : []);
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

  return (
    <PageShell title="Board of Appreciation">
      <div className="space-y-3">
        {loading && (
          <>
            <SkeletonCard image={false} />
            <SkeletonCard image={false} />
          </>
        )}
        {!loading && error && <ErrorState onRetry={() => { setLoading(true); load(); }} />}
        {!loading && !error && board.length === 0 && (
          <EmptyState icon="🏆" title="No contributors yet" text="Post news, events or projects to get on the board." />
        )}
        {board.map((u, i) => (
          <Card key={u._id} className={`flex items-center gap-4 p-4 ${i === 0 ? "ring-2 ring-amber-400/60" : ""}`}>
            <div className="w-10 text-center text-3xl">{medals[i] || i + 1}</div>
            <Avatar src={dp} size="h-12 w-12" />
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-lg font-semibold">{u.username}</h2>
              <p className={`flex items-center gap-1 truncate text-sm ${t.muted}`}>
                <FaUniversity /> {u.college?.name || "—"}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{u.contributions}</div>
              <div className={`text-xs ${t.muted}`}>posts</div>
            </div>
          </Card>
        ))}
      </div>
      <p className={`mt-6 text-center text-xs ${t.muted}`}>1 contribution = 1 post (an insight, an event or a project)</p>
    </PageShell>
  );
};

export default Leadboard;
