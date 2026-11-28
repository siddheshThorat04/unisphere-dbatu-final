import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { API, toastOpts, errMsg } from "../lib/api";
import { PageShell, Card, Button, Field, TextInput } from "../components/ui";

const Admin = () => {
  const [collegeName, setCollegeName] = useState("");
  const [meetName, setMeetName] = useState("");
  const [meetLink, setMeetLink] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn, okMsg, reset) => {
    setBusy(true);
    try {
      await fn();
      toast.success(okMsg, toastOpts);
      reset();
    } catch (e) {
      toast.error(errMsg(e, "Failed"), toastOpts);
    } finally {
      setBusy(false);
    }
  };

  const addCollege = (e) => {
    e.preventDefault();
    run(
      () => axios.post(`${API}/api/admin/addCollege`, { name: collegeName }, { withCredentials: true }),
      "College added",
      () => setCollegeName("")
    );
  };
  const addMeet = (e) => {
    e.preventDefault();
    run(
      () => axios.post(`${API}/api/admin/addMeet`, { name: meetName, link: meetLink }, { withCredentials: true }),
      "Study room added",
      () => {
        setMeetName("");
        setMeetLink("");
      }
    );
  };

  return (
    <PageShell title="Admin">
      <div className="space-y-4">
        <Card className="p-5">
          <form onSubmit={addCollege}>
            <h2 className="text-lg font-semibold">Add college</h2>
            <Field label="College name">
              <TextInput value={collegeName} onChange={(e) => setCollegeName(e.target.value)} placeholder="e.g. DBATU" />
            </Field>
            <Button type="submit" disabled={busy || !collegeName.trim()} className="mt-4 w-full">Add college</Button>
          </form>
        </Card>
        <Card className="p-5">
          <form onSubmit={addMeet}>
            <h2 className="text-lg font-semibold">Add study room</h2>
            <Field label="Room name">
              <TextInput value={meetName} onChange={(e) => setMeetName(e.target.value)} placeholder="e.g. Late-night DSA" />
            </Field>
            <Field label="Meeting link" hint="(must start with http:// or https://)">
              <TextInput value={meetLink} onChange={(e) => setMeetLink(e.target.value)} placeholder="https://meet.google.com/…" />
            </Field>
            <Button type="submit" disabled={busy || !meetName.trim() || !meetLink.trim()} className="mt-4 w-full">Add study room</Button>
          </form>
        </Card>
      </div>
    </PageShell>
  );
};

export default Admin;
