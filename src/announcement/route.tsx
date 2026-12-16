import { Route } from "@dashboard/components/Router";

import { announcementSettingsPath } from "./urls";
import AnnouncementSettings from "./views";

export const AnnouncementSettingsRoute = (): React.ReactNode => (
  <Route exact path={announcementSettingsPath} component={AnnouncementSettings} />
);
