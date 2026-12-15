import { gql } from "@apollo/client";

export const announcementSettingsUpdate = gql`
  mutation AnnouncementSettingsUpdate($shopSettingsInput: ShopSettingsInput!) {
    shopSettingsUpdate(input: $shopSettingsInput) {
      errors {
        ...ShopError
      }
      shop {
        ...Shop
      }
    }
  }
`;
