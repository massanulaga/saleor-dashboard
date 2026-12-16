import { TopNavDestinationIcon } from "@dashboard/components/AppLayout/TopNav/destinationIcons";
import { topNavDestinationMessages } from "@dashboard/components/AppLayout/TopNav/destinationMessages";
import { type ConfirmButtonTransitionState } from "@dashboard/components/ConfirmButton/ConfirmButton";
import Form from "@dashboard/components/Form/Form";
import { Savebar } from "@dashboard/components/Savebar";
import { SettingsHubLayout } from "@dashboard/components/Settings/SettingsHubLayout";
import { SettingsPageContent } from "@dashboard/components/Settings/SettingsPageContent";
import { SettingsSection } from "@dashboard/components/Settings/SettingsSection";
import { SettingsToggleRow } from "@dashboard/components/Settings/SettingsToggleRow";
import { settingsHashes } from "@dashboard/configuration/settingsCatalog/hashes";
import { configurationMenuUrl } from "@dashboard/configuration/urls";
import { type SubmitPromise } from "@dashboard/hooks/useForm";
import useNavigator from "@dashboard/hooks/useNavigator";
import { Box, Text, Textarea } from "@saleor/macaw-ui-next";
import { useIntl } from "react-intl";

import { messages } from "../messages";
import { announcementMessageMaxLength } from "../urls";

export interface AnnouncementFormData {
  enabled: boolean;
  message: string;
}

interface AnnouncementPageProps {
  disabled: boolean;
  initial: AnnouncementFormData;
  saveButtonBarState: ConfirmButtonTransitionState;
  onSubmit: (data: AnnouncementFormData) => SubmitPromise;
}

export const AnnouncementPage = ({
  disabled,
  initial,
  saveButtonBarState,
  onSubmit,
}: AnnouncementPageProps): React.ReactNode => {
  const intl = useIntl();
  const navigate = useNavigator();

  return (
    <SettingsHubLayout
      backHref={configurationMenuUrl}
      backHrefIcon={<TopNavDestinationIcon.configuration />}
      backHrefTitle={intl.formatMessage(topNavDestinationMessages.configuration)}
      title={intl.formatMessage(messages.title)}
    >
      <Form initial={initial} onSubmit={onSubmit} confirmLeave disabled={disabled}>
        {({ change, data, isSaveDisabled, submit }) => {
          const tooLong = data.message.length > announcementMessageMaxLength;

          return (
            <>
              <SettingsPageContent description={intl.formatMessage(messages.description)}>
                <SettingsSection
                  id={settingsHashes.announcementBar}
                  data-test-id="announcement-settings"
                  title={intl.formatMessage(messages.sectionTitle)}
                  description={intl.formatMessage(messages.sectionDescription)}
                >
                  <SettingsToggleRow
                    name="enabled"
                    title={intl.formatMessage(messages.showLabel)}
                    checked={data.enabled}
                    control="switch"
                    disabled={disabled}
                    onCheckedChange={isEnabled =>
                      change({ target: { name: "enabled", value: isEnabled } })
                    }
                    data-test-id="announcement-enabled-switch"
                  />
                  <Box padding={6} display="flex" flexDirection="column" gap={5}>
                    <Textarea
                      data-test-id="announcement-message-input"
                      name="message"
                      label={intl.formatMessage(messages.messageLabel)}
                      rows={2}
                      value={data.message}
                      disabled={disabled}
                      error={tooLong}
                      helperText={tooLong ? intl.formatMessage(messages.messageTooLong) : undefined}
                      onChange={change}
                    />
                    <Box display="flex" flexDirection="column" gap={2}>
                      <Text size={2} color="default2">
                        {intl.formatMessage(messages.previewLabel)}
                      </Text>
                      <Box
                        data-test-id="announcement-preview"
                        padding={3}
                        borderRadius={2}
                        backgroundColor="default2"
                      >
                        <Text size={3}>
                          {data.enabled && data.message.trim()
                            ? data.message
                            : intl.formatMessage(messages.previewEmpty)}
                        </Text>
                      </Box>
                    </Box>
                  </Box>
                </SettingsSection>
              </SettingsPageContent>

              <Savebar>
                <Savebar.Spacer />
                <Savebar.CancelButton onClick={() => navigate(configurationMenuUrl)} />
                <Savebar.ConfirmButton
                  transitionState={saveButtonBarState}
                  onClick={submit}
                  disabled={!!isSaveDisabled || tooLong}
                />
              </Savebar>
            </>
          );
        }}
      </Form>
    </SettingsHubLayout>
  );
};
