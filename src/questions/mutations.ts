import { gql } from "@apollo/client";

export const questionAnswerMutation = gql`
  mutation QuestionAnswer($questionId: ID!, $answer: String!) {
    questionAnswer(questionId: $questionId, answer: $answer) {
      question {
        id
        answer
        status
      }
      errors {
        ...ProductError
      }
    }
  }
`;

export const questionPublishMutation = gql`
  mutation QuestionPublish($questionId: ID!) {
    questionPublish(questionId: $questionId) {
      question {
        id
        status
      }
      errors {
        ...ProductError
      }
    }
  }
`;

export const questionHideMutation = gql`
  mutation QuestionHide($questionId: ID!) {
    questionHide(questionId: $questionId) {
      question {
        id
        status
      }
      errors {
        ...ProductError
      }
    }
  }
`;

export const questionUnhideMutation = gql`
  mutation QuestionUnhide($questionId: ID!) {
    questionUnhide(questionId: $questionId) {
      question {
        id
        status
      }
      errors {
        ...ProductError
      }
    }
  }
`;
