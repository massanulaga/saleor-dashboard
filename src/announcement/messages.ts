import { defineMessages } from "react-intl";

export const messages = defineMessages({
  title: {
    id: "dWEy5u",
    defaultMessage: "Announcement",
    description: "announcement settings page title",
  },
  description: {
    id: "I0y3vu",
    defaultMessage: "Shop-wide message shown at the top of every storefront page",
    description: "announcement settings page description",
  },
  sectionTitle: {
    id: "7I+zCF",
    defaultMessage: "Storefront announcement",
    description: "announcement settings section title",
  },
  sectionDescription: {
    id: "jFctzR",
    defaultMessage:
      "Shows a slim bar at the top of every storefront page. Shoppers can dismiss it, and it returns when the message changes.",
    description: "announcement settings section description",
  },
  showLabel: {
    id: "NBK1Vd",
    defaultMessage: "Show announcement on the storefront",
    description: "announcement settings show switch label",
  },
  messageLabel: {
    id: "6sYKAv",
    defaultMessage: "Message",
    description: "announcement settings message field label",
  },
  messageTooLong: {
    id: "X6lV68",
    defaultMessage: "Message must be 200 characters or fewer",
    description: "announcement settings message length validation",
  },
  previewLabel: {
    id: "3imAPM",
    defaultMessage: "Preview",
    description: "announcement settings preview label",
  },
  previewEmpty: {
    id: "LJkRVW",
    defaultMessage: "Bar hidden on the storefront.",
    description: "announcement settings preview when the bar is hidden",
  },
  updated: {
    id: "yl6xqd",
    defaultMessage: "Store settings updated",
    description: "success notification after saving the announcement",
  },
});
