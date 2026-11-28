import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { FaUniversity } from "react-icons/fa";
import { MdLogout, MdBlock, MdEdit } from "react-icons/md";
import dp from "../assets/dp.png";
import { useAuthContext } from "../context/authContext";
import { API, toastOpts, errMsg } from "../lib/api";
import { PageShell, Card, Button, TextInput, SkeletonCard, ErrorState, Pill, useTheme } from "../components/ui";

const ProfilePage = () => {
  const { id: userId } = useParams();
  const { authUser, setauthUser } = useAuthContext();
  const { t } = useTheme();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [username, setUsername] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/user/getProfile/${userId}`, { withCredentials: true });
      setUser(res.data.user);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [userId]);
  useEffect(() => {
    load();
  }, [load]);

  const isSelf = user && authUser && user._id === authUser._id;

  const logout = async () => {
    try {
      await axios.post(`${API}/api/auth/logout`, {}, { withCredentials: true });
    } catch {}
    localStorage.removeItem("authUser");
    setauthUser(null);
    window.location.replace("/");
  };

  const blockUser = async () => {
    if (!window.confirm(`Block ${user.username}?`)) return;
    try {
      const res = await axios.post(`${API}/api/admin/block-user/${userId}`, {}, { withCredentials: true });
      toast.success(res.data.message || "User blocked", toastOpts);
      load();
    } catch (e) {
      toast.error(errMsg(e, "Could not block user"), toastOpts);
    }
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    const next = username.trim();
    if (!next) return toast.error("Username cannot be empty", toastOpts);
    setSaving(true);
    try {
      const res = await axios.post(`${API}/api/user/updateProfile`, { username: next }, { withCredentials: true });
      localStorage.setItem("authUser", JSON.stringify(res.data.user));
      setauthUser(res.data.user);
      setUser((u) => ({ ...u, username: res.data.user.username }));
      setUsername("");
      toast.success("Profile updated", toastOpts);
    } catch (err) {
      toast.error(errMsg(err, "Could not update"), toastOpts);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageShell title="Profile">
      {loading && <SkeletonCard image={false} />}
      {!loading && error && <ErrorState text="Couldn't load this profile" onRetry={load} />}
      {!loading && user && (
        <div className="space-y-4">
          <Card className="p-6 text-center">
            <img src={dp} alt="" className="mx-auto h-24 w-24 rounded-full object-cover" />
            <h2 className="mt-4 break-words text-2xl font-semibold" style={{ fontFamily: '"News Cycle", sans-serif' }}>{user.username}</h2>
            <p className={`mt-1 flex items-center justify-center gap-2 text-sm ${t.muted}`}>
              <FaUniversity /> {user.college?.name || "—"}
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <Pill tone="green">{user.contributions ?? 0} contributions</Pill>
              {user.isBlocked && <Pill tone="amber">Blocked</Pill>}
            </div>
          </Card>

          {isSelf && (
            <Card className="p-5">
              <form onSubmit={updateProfile}>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <MdEdit /> Change username
                </label>
                <div className="mt-2 flex gap-2">
                  <TextInput value={username} onChange={(e) => setUsername(e.target.value)} maxLength={15} placeholder={user.username} />
                  <Button type="submit" disabled={saving || !username.trim()}>{saving ? "…" : "Save"}</Button>
                </div>
              </form>
            </Card>
          )}

          {isSelf && (
            <Button variant="ghost" className="w-full !py-3" onClick={logout}>
              <MdLogout className="text-lg" /> Log out
            </Button>
          )}
          {authUser?.isAdmin && !isSelf && !user.isBlocked && (
            <Button variant="danger" className="w-full !py-3" onClick={blockUser}>
              <MdBlock className="text-lg" /> Block user
            </Button>
          )}
        </div>
      )}
    </PageShell>
  );
};

export default ProfilePage;
