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
          text
          status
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

export const productQuestions = gql`
  query ProductQuestions($productId: ID!) {
    productQuestions(productId: $productId) {
      id
      text
      answer
      status
      askerFirstName
      createdAt
      product {
        id
        name
      }
    }
  }
`;

export const staffProductQuestionCounts = gql`
  query StaffProductQuestionCounts {
    waiting: staffProductQuestions(status: WAITING, first: 1) {
      totalCount
    }
    published: staffProductQuestions(status: PUBLISHED, first: 1) {
      totalCount
    }
    hidden: staffProductQuestions(status: HIDDEN, first: 1) {
      totalCount
    }
    all: staffProductQuestions(first: 1) {
      totalCount
    }
  }
`;
