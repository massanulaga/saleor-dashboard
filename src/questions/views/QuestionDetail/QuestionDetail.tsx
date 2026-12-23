import { DashboardCard } from "@dashboard/components/Card";
import {
  type ProductErrorFragment,
  ProductQuestionStatus,
  useProductQuestionsQuery,
  useQuestionAnswerMutation,
  useQuestionHideMutation,
  useQuestionPublishMutation,
  useQuestionUnhideMutation,
} from "@dashboard/graphql";
import useNavigator from "@dashboard/hooks/useNavigator";
import { useNotifier } from "@dashboard/hooks/useNotifier/useNotifier";
import { getProductErrorMessage } from "@dashboard/utils/errors";
import { Box, Button, Text, Textarea } from "@saleor/macaw-ui-next";
import { useState } from "react";
import { defineMessages, useIntl } from "react-intl";

import { questionListUrl } from "../../urls";

const messages = defineMessages({
  title: {
    id: "OXPieT",
    defaultMessage: "Answer a question",
    description: "question detail page heading",
  },
  subtitle: {
    id: "ybfRiM",
    defaultMessage: "Only staff who can manage products can publish or hide questions.",
    description: "question detail page note about who can publish or hide",
  },
  questionSection: {
    id: "kz/z8x",
    defaultMessage: "Question",
    description: "question detail section heading for the shopper's question",
  },
  askedBy: {
    id: "bzzfW2",
    defaultMessage: "Asked by {name}",
    description: "question detail line naming the shopper's first name",
  },
  answerSection: {
    id: "APBu20",
    defaultMessage: "Answer",
    description: "question detail section heading for the answer",
  },
  answerPlaceholder: {
    id: "z2W9tN",
    defaultMessage: "Write the answer shoppers will see",
    description: "question detail answer field label",
  },
  saveAnswer: {
    id: "Qb6cIM",
    defaultMessage: "Save answer",
    description: "question detail button saving the answer text",
  },
  publish: {
    id: "M4teaX",
    defaultMessage: "Publish",
    description: "question detail button publishing a question",
  },
  hideWaiting: {
    id: "r/+ffo",
    defaultMessage: "Hide (spam, rude)",
    description: "question detail button hiding a waiting question",
  },
  hidePublished: {
    id: "GyNsOa",
    defaultMessage: "Hide",
    description: "question detail button hiding a published question",
  },
  moveBackToWaiting: {
    id: "POnIE8",
    defaultMessage: "Move back to waiting",
    description: "question detail button restoring a hidden question",
  },
  statusWaiting: {
    id: "oL/z2c",
    defaultMessage: "Waiting",
    description: "question detail status for a waiting question",
  },
  statusPublished: {
    id: "vJhp48",
    defaultMessage: "Published",
    description: "question detail status for a published question",
  },
  statusHidden: {
    id: "sa1pAE",
    defaultMessage: "Hidden",
    description: "question detail status for a hidden question",
  },
  shownOnProductPage: {
    id: "tZWbmV",
    defaultMessage: "Shown on the product page.",
    description: "question detail note for a published question",
  },
  emptyAnswer: {
    id: "tfgx8P",
    defaultMessage: "Write an answer before publishing.",
    description: "question detail error when publishing without an answer",
  },
  notFound: {
    id: "NdZphL",
    defaultMessage: "This question could not be found.",
    description: "question detail page when the question is missing",
  },
  backToQuestions: {
    id: "hUeNxg",
    defaultMessage: "Back to questions",
    description: "question detail link back to the questions list",
  },
  answerSaved: {
    id: "ynl9Yr",
    defaultMessage: "Answer saved",
    description: "question detail notification after saving the answer",
  },
  published: {
    id: "oBQOgr",
    defaultMessage: "Question published",
    description: "question detail notification after publishing",
  },
  hidden: {
    id: "P8WDwo",
    defaultMessage: "Question hidden",
    description: "question detail notification after hiding",
  },
  restored: {
    id: "NFn+0T",
    defaultMessage: "Question moved back to waiting",
    description: "question detail notification after restoring a hidden question",
  },
});

const statusLabels = {
  [ProductQuestionStatus.WAITING]: messages.statusWaiting,
  [ProductQuestionStatus.PUBLISHED]: messages.statusPublished,
  [ProductQuestionStatus.HIDDEN]: messages.statusHidden,
};

const refetchQueries = ["ProductQuestions", "StaffProductQuestions", "StaffProductQuestionCounts"];

interface QuestionDetailProps {
  questionId: string;
  productId: string | null;
}

export const QuestionDetail = ({ questionId, productId }: QuestionDetailProps) => {
  const intl = useIntl();
  const notify = useNotifier();
  const navigate = useNavigator();
  const [draft, setDraft] = useState<string | null>(null);
  const [showEmptyError, setShowEmptyError] = useState(false);

  const { data, loading } = useProductQuestionsQuery({
    variables: { productId: productId ?? "" },
    skip: !productId,
    fetchPolicy: "cache-and-network",
  });

  const [answerQuestion, answerState] = useQuestionAnswerMutation({ refetchQueries });
  const [publishQuestion, publishState] = useQuestionPublishMutation({ refetchQueries });
  const [hideQuestion, hideState] = useQuestionHideMutation({ refetchQueries });
  const [unhideQuestion, unhideState] = useQuestionUnhideMutation({ refetchQueries });

  const question = data?.productQuestions?.find(node => node.id === questionId);
  const answerText = draft ?? question?.answer ?? "";
  const isBusy =
    answerState.loading || publishState.loading || hideState.loading || unhideState.loading;

  const notifyError = (errors: ProductErrorFragment[]) => {
    const [first] = errors;

    if (first) {
      notify({ status: "error", text: getProductErrorMessage(first, intl) });

      return true;
    }

    return false;
  };

  const saveAnswer = async (): Promise<boolean> => {
    const result = await answerQuestion({ variables: { questionId, answer: answerText } });

    if (notifyError(result.data?.questionAnswer?.errors ?? [])) {
      return false;
    }

    setDraft(null);
    notify({ status: "success", text: intl.formatMessage(messages.answerSaved) });

    return true;
  };

  const handleSave = () => {
    void saveAnswer();
  };

  const handlePublish = async () => {
    if (answerText.trim() === "") {
      setShowEmptyError(true);

      return;
    }

    setShowEmptyError(false);

    if (question && answerText !== question.answer && !(await saveAnswer())) {
      return;
    }

    const result = await publishQuestion({ variables: { questionId } });

    if (!notifyError(result.data?.questionPublish?.errors ?? [])) {
      notify({ status: "success", text: intl.formatMessage(messages.published) });
    }
  };

  const handleHide = async () => {
    const result = await hideQuestion({ variables: { questionId } });

    if (!notifyError(result.data?.questionHide?.errors ?? [])) {
      notify({ status: "success", text: intl.formatMessage(messages.hidden) });
    }
  };

  const handleUnhide = async () => {
    const result = await unhideQuestion({ variables: { questionId } });

    if (!notifyError(result.data?.questionUnhide?.errors ?? [])) {
      notify({ status: "success", text: intl.formatMessage(messages.restored) });
    }
  };

  const backButton = (
    <Button variant="secondary" onClick={() => navigate(questionListUrl())}>
      {intl.formatMessage(messages.backToQuestions)}
    </Button>
  );

  if (!loading && !question) {
    return (
      <Box display="flex" flexDirection="column" gap={4}>
        <Text>{intl.formatMessage(messages.notFound)}</Text>
        {backButton}
      </Box>
    );
  }

  if (!question) {
    return null;
  }

  const isWaiting = question.status === ProductQuestionStatus.WAITING;
  const isPublished = question.status === ProductQuestionStatus.PUBLISHED;
  const isHidden = question.status === ProductQuestionStatus.HIDDEN;

  return (
    <Box display="flex" flexDirection="column" gap={4}>
      <Box>
        <Text as="h1" size={8} fontWeight="bold">
          {intl.formatMessage(messages.title)}
        </Text>
        <Text as="p" size={3} color="default2">
          {intl.formatMessage(messages.subtitle)}
        </Text>
      </Box>

      <DashboardCard>
        <DashboardCard.Header>
          <DashboardCard.Title>{intl.formatMessage(messages.questionSection)}</DashboardCard.Title>
          <DashboardCard.Toolbar>
            <Text size={2}>{intl.formatMessage(statusLabels[question.status])}</Text>
          </DashboardCard.Toolbar>
        </DashboardCard.Header>
        <DashboardCard.Content>
          <Text as="p" size={4}>
            {question.text}
          </Text>
          {question.askerFirstName && (
            <Text as="p" size={2} color="default2">
              {intl.formatMessage(messages.askedBy, { name: question.askerFirstName })}
            </Text>
          )}
          {isPublished && (
            <Text as="p" size={2} color="default2">
              {intl.formatMessage(messages.shownOnProductPage)}
            </Text>
          )}
        </DashboardCard.Content>
      </DashboardCard>

      {!isHidden && (
        <DashboardCard>
          <DashboardCard.Header>
            <DashboardCard.Title>{intl.formatMessage(messages.answerSection)}</DashboardCard.Title>
          </DashboardCard.Header>
          <DashboardCard.Content>
            <Textarea
              name="answer"
              label={intl.formatMessage(messages.answerPlaceholder)}
              value={answerText}
              disabled={isBusy}
              onChange={event => {
                setDraft(event.target.value);
                setShowEmptyError(false);
              }}
              error={showEmptyError}
              helperText={showEmptyError ? intl.formatMessage(messages.emptyAnswer) : undefined}
            />
          </DashboardCard.Content>
        </DashboardCard>
      )}

      <Box display="flex" gap={2} justifyContent="space-between" flexWrap="wrap">
        <Box display="flex" gap={2}>
          {!isHidden && (
            <>
              <Button variant="secondary" disabled={isBusy || draft === null} onClick={handleSave}>
                {intl.formatMessage(messages.saveAnswer)}
              </Button>
              <Button disabled={isBusy} onClick={() => void handlePublish()}>
                {intl.formatMessage(messages.publish)}
              </Button>
            </>
          )}
          {isWaiting && (
            <Button variant="secondary" disabled={isBusy} onClick={() => void handleHide()}>
              {intl.formatMessage(messages.hideWaiting)}
            </Button>
          )}
          {isPublished && (
            <Button variant="secondary" disabled={isBusy} onClick={() => void handleHide()}>
              {intl.formatMessage(messages.hidePublished)}
            </Button>
          )}
          {isHidden && (
            <Button disabled={isBusy} onClick={() => void handleUnhide()}>
              {intl.formatMessage(messages.moveBackToWaiting)}
            </Button>
          )}
        </Box>
        {backButton}
      </Box>
    </Box>
  );
};
