import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { MdNewspaper, MdEvent, MdGroups, MdChat } from "react-icons/md";
import { useAuthContext } from "../context/authContext";
import { API, toastOpts, errMsg } from "../lib/api";
import { Card, Button, Field, TextInput, useTheme } from "../components/ui";

const rand = (n) =>
  Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, "0")).join("");

const perks = [
  [MdNewspaper, "College news"],
  [MdEvent, "Events"],
  [MdGroups, "Study rooms"],
  [MdChat, "Random chat"],
];

const Signup = () => {
  const { setauthUser } = useAuthContext();
  const { t } = useTheme();
  const [colleges, setColleges] = useState([]);
  const [loadingColleges, setLoadingColleges] = useState(true);
  const [college, setCollege] = useState("");
  const [custom, setCustom] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Account is anonymous by design: random credentials generated in the browser
  useEffect(() => {
    setUsername("User" + rand(4));
    setPassword(rand(16));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API}/api/admin/getClg`);
        setColleges([...res.data.colleges].sort((a, b) => a.name.localeCompare(b.name)));
      } catch {
        toast.error("Could not load colleges. Please refresh.", toastOpts);
      } finally {
        setLoadingColleges(false);
      }
    })();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!college) return toast.error("Please select your college", toastOpts);
    if (!username.trim()) return toast.error("Please enter a username", toastOpts);
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/api/auth/signup`, { username: username.trim(), password, college }, { withCredentials: true });
      localStorage.setItem("authUser", JSON.stringify(res.data.user));
      setauthUser(res.data.user);
      toast.success("Welcome aboard!", toastOpts);
    } catch (err) {
      toast.error(errMsg(err, "Signup failed"), toastOpts);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`flex min-h-screen items-center justify-center px-4 py-10 ${t.page}`}>
      <div className="w-full max-w-md">
        <div className="text-center">
          <h1 className="text-5xl font-bold tracking-tight" style={{ fontFamily: '"News Cycle", sans-serif' }}>
            matrics
          </h1>
          <p className={`mt-2 ${t.muted}`}>Connect with students across your university.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {perks.map(([Icon, label]) => (
              <span key={label} className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${t.soft}`}>
                <Icon /> {label}
              </span>
            ))}
          </div>
        </div>

        <Card className="mt-8 p-6">
          <form onSubmit={submit}>
            <Field label="Select your college">
              <select
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                disabled={loadingColleges}
                className={`w-full rounded-xl border px-4 py-3 outline-none transition ${t.input}`}
              >
                <option value="">{loadingColleges ? "Loading…" : "Choose…"}</option>
                {colleges.map((c) => (
                  <option key={c._id} value={c._id} className="text-black">
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>

            <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" checked={custom} onChange={(e) => setCustom(e.target.checked)} className="h-4 w-4 accent-blue-600" />
              Choose my own username
            </label>
            {custom && (
              <Field label="What can we call you?">
                <TextInput value={username} onChange={(e) => setUsername(e.target.value)} maxLength={15} placeholder="Username" />
              </Field>
            )}

            <Button type="submit" disabled={submitting || loadingColleges} className="mt-6 w-full !py-3 text-base">
              {submitting ? "Joining…" : "Join"}
            </Button>
          </form>
        </Card>
        <p className={`mt-4 text-center text-xs ${t.muted}`}>No email or phone number needed. Your account is anonymous.</p>
      </div>
    </div>
  );
};

export default Signup;
