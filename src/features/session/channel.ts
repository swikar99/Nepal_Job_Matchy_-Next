const NAME = "jobmatchy-session";

/** Tells this site's other open tabs that the session has ended. */
export function announceSignOut() {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(NAME);
  channel.postMessage("signed-out");
  channel.close();
}

export function onSignOut(listener: () => void) {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const channel = new BroadcastChannel(NAME);
  channel.onmessage = listener;
  return () => channel.close();
}
