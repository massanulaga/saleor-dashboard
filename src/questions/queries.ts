import { gql } from "@apollo/client";

export const staffProductQuestions = gql`
  query StaffProductQuestions(
    $status: ProductQuestionStatus
    $first: Int
    $after: String
    $last: Int
    $before: String
  ) {
    staffProductQuestions(
      status: $status
      first: $first
      after: $after
      last: $last
      before: $before
    ) {
      edges {
        node {
          id
          createdAt
          product {
            id
            name
          }
        }
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`;
