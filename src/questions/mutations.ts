import { gql } from "@apollo/client";

export const questionAnswerMutation = gql`
  mutation QuestionAnswer($questionId: ID!, $answer: String!) @lockSchema(schema: "main") {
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
  mutation QuestionPublish($questionId: ID!) @lockSchema(schema: "main") {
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
  mutation QuestionHide($questionId: ID!) @lockSchema(schema: "main") {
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
  mutation QuestionUnhide($questionId: ID!) @lockSchema(schema: "main") {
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
