import { Studio } from "sanity";

import config from "../../sanity.config";

import { Link, useLocation } from "react-router";
import { VisualEditing } from "@sanity/visual-editing/react-router";
import type { PropsWithChildren } from "react";
import { useEffect, useState } from "react";

let isHydrating = true;

export function SanityStudio() {
  return <Studio config={config} />;
}

export function Hydrated(props: PropsWithChildren) {
  const [isHydrated, setIsHydrated] = useState(!isHydrating);

  useEffect(() => {
    isHydrating = false;
    setIsHydrated(true);
  }, []);

  return isHydrated && props.children ? props.children : null;
}

function DisablePreviewMode() {
  const [show, setShow] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const showParentValue =
      window === window.parent &&
      !window.opener &&
      process.env.NODE_ENV === "development" &&
      location.pathname !== "/studio";
    setShow(showParentValue);
  }, [location]);

  return (
    show && (
      <Link
        to="/api/preview-mode/disable"
        className="p-4 bg-secondary text-white font-bold flex items-center justify-center"
      >
        Disable Preview Mode
      </Link>
    )
  );
}

export function SanityVisualEditing() {
  return (
    <div className="fixed bottom-0 right-0">
      <VisualEditing />
      <DisablePreviewMode />
    </div>
  );
}
