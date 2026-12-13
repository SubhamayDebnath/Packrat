"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useUi } from "@/stores/ui";

// Dialogs are not part of the first download. Each loads the first time it is opened.
const loadAddLink = () => import("@/components/dialogs/add-link-dialog");
const AddLinkDialog = dynamic(() => loadAddLink().then((m) => m.AddLinkDialog));
const ConfirmHost = dynamic(() =>
  import("@/components/dialogs/confirm-host").then((m) => m.ConfirmHost),
);
const GroupDialog = dynamic(() =>
  import("@/components/dialogs/group-dialog").then((m) => m.GroupDialog),
);
const SettingsDialog = dynamic(() =>
  import("@/components/settings/settings-dialog").then((m) => m.SettingsDialog),
);
const ShortcutsDialog = dynamic(() =>
  import("@/components/dialogs/shortcuts-dialog").then((m) => m.ShortcutsDialog),
);

/** True from the first time `open` is true, so the close animation can still play. */
function useOpenedOnce(open: boolean) {
  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  return opened;
}

export function LazyDialogs() {
  const addLink = useOpenedOnce(useUi((s) => s.addLink.open));
  const confirm = useOpenedOnce(useUi((s) => !!s.confirm));
  const group = useOpenedOnce(useUi((s) => s.groupDialog.open));
  const settings = useOpenedOnce(useUi((s) => s.settings.open));
  const shortcuts = useOpenedOnce(useUi((s) => s.shortcutsOpen));

  // Adding a link is the most common action, so fetch it once the page is idle.
  useEffect(() => {
    const timer = setTimeout(() => void loadAddLink(), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {addLink && <AddLinkDialog />}
      {group && <GroupDialog />}
      {settings && <SettingsDialog />}
      {shortcuts && <ShortcutsDialog />}
      {confirm && <ConfirmHost />}
    </>
  );
}
