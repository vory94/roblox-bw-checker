import { useState, useEffect } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

export default function RobloxChecker() {
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState(null);
  const [displayName, setDisplayName] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchUserData(name) {
    const res = await fetch(`https://users.roblox.com/v1/usernames/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernames: [name] }),
    });
    const data = await res.json();
    if (data.data?.[0]) {
      const id = data.data[0].id;
      setUserId(id);
      setDisplayName(data.data[0].displayName);
      const avatar = await fetchAvatar(id);
      setAvatarUrl(avatar);
    } else {
      setUserId(null);
      setDisplayName(null);
      setAvatarUrl(null);
    }
  }

  async function fetchAvatar(id) {
    const res = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${id}&size=150x150&format=Png&isCircular=true`
    );
    const data = await res.json();
    return data.data?.[0]?.imageUrl || null;
  }

  async function fetchPresence(id) {
    const res = await fetch("https://presence.roblox.com/v1/presence/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userIds: [id] }),
    });
    const data = await res.json();
    return data.userPresences?.[0]?.userPresenceType ?? 0;
  }

  async function checkStatus() {
    if (!userId) return;
    setLoading(true);
    const presence = await fetchPresence(userId);
    let presenceText = "Offline";
    switch (presence) {
      case 0: presenceText = "Offline"; break;
      case 1: presenceText = "Online"; break;
      case 2: presenceText = "In Game"; break;
      case 3: presenceText = "In Studio"; break;
    }
    setStatus(presenceText);
    setLoading(false);
  }

  useEffect(() => {
    if (!userId) return;
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, [userId]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-900 via-purple-900 to-black flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 text-center">
        Roblox BedWars Checker - By Vory
      </h1>
      <Card className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 shadow-xl rounded-2xl">
        <CardContent className="p-6">
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="Enter Roblox Username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (e.target.value) fetchUserData(e.target.value);
              }}
              className="bg-white/20 text-white placeholder-white/60"
            />
            <Button onClick={checkStatus} disabled={loading || !userId}>
              {loading ? "Checking..." : "Check"}
            </Button>
          </div>
          {(avatarUrl || displayName) && (
            <div className="flex flex-col items-center text-white">
              {avatarUrl && (
                <img src={avatarUrl} alt="avatar" className="rounded-full w-24 h-24 mb-3 border-2 border-yellow-400 shadow-lg" />
              )}
              <h2 className="text-xl font-semibold mb-2">
                {displayName || username}
              </h2>
            </div>
          )}
          {status && (
            <div className="text-center text-lg font-semibold text-white">
              Status: <span className="text-yellow-300">{status}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}