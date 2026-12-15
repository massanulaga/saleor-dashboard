import { WindowTitle } from "@dashboard/components/WindowTitle";
import {
  type AnnouncementSettingsUpdateMutationVariables,
  useAnnouncementSettingsUpdateMutation,
  useSiteSettingsQuery,
} from "@dashboard/graphql";
import { useNotifier } from "@dashboard/hooks/useNotifier/useNotifier";
import { useIntl } from "react-intl";

import { extractMutationErrors } from "../../misc";
import { type AnnouncementFormData, AnnouncementPage } from "../components/AnnouncementPage";
import { messages } from "../messages";

const AnnouncementSettings = (): React.ReactNode => {
  const intl = useIntl();
  const notify = useNotifier();
  const siteSettings = useSiteSettingsQuery({ displayLoader: true });
  const [updateAnnouncement, updateOpts] = useAnnouncementSettingsUpdateMutation({
    onCompleted: data => {
      if (data.shopSettingsUpdate?.errors.length === 0) {
        notify({ status: "success", text: intl.formatMessage(messages.updated) });
      }
    },
  });

  const shop = siteSettings.data?.shop;

  if (!shop) {
    return null;
  }

  const handleSubmit = (data: AnnouncementFormData) => {
    const variables: AnnouncementSettingsUpdateMutationVariables = {
      shopSettingsInput: {
        announcementBarEnabled: data.enabled,
        announcementBarMessage: data.message,
      },
    };

    return extractMutationErrors(updateAnnouncement({ variables }));
  };

  return (
    <>
      <WindowTitle title={intl.formatMessage(messages.title)} />
      <AnnouncementPage
        disabled={siteSettings.loading || updateOpts.loading}
        initial={{
          enabled: shop.announcementBarEnabled,
          message: shop.announcementBarMessage,
        }}
        saveButtonBarState={updateOpts.status}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default AnnouncementSettings;
