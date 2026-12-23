import { DashboardCard } from "@dashboard/components/Card";
import { ProductQuestionStatus, useProductQuestionsQuery } from "@dashboard/graphql";
import useNavigator from "@dashboard/hooks/useNavigator";
import { questionDetailUrl, questionListUrl, QuestionListUrlTab } from "@dashboard/questions/urls";
import { Box, Button, Text } from "@saleor/macaw-ui-next";
import { defineMessages, useIntl } from "react-intl";

const messages = defineMessages({
  title: {
    id: "JjPsdk",
    defaultMessage: "Questions and answers",
    description: "product page card heading for shopper questions",
  },
  waitingCount: {
    id: "fC/opV",
    defaultMessage:
      "{count, plural, one {# question waiting for an answer} other {# questions waiting for an answer}}",
    description: "product page card count of questions waiting for staff",
  },
  summary: {
    id: "DZfokV",
    defaultMessage:
      "{count, plural, one {# question for this product, newest first.} other {# questions for this product, newest first.}}",
    description: "product page card summary line above the question list",
  },
  noAnswer: {
    id: "80ZPt5",
    defaultMessage: "No answer yet.",
    description: "product page question row when no answer was written",
  },
  hiddenNote: {
    id: "gEE8jv",
    defaultMessage: "Hidden from shoppers.",
    description: "product page question row for a hidden question",
  },
  empty: {
    id: "gL8Lgp",
    defaultMessage: "No questions yet.",
    description: "product page card empty state for shopper questions",
  },
  answerAction: {
    id: "fZEmpf",
    defaultMessage: "Answer",
    description: "product page question row button opening a waiting question",
  },
  openAction: {
    id: "D7/nHo",
    defaultMessage: "Open",
    description: "product page question row button opening a published or hidden question",
  },
  statusWaiting: {
    id: "ejbRmk",
    defaultMessage: "Waiting",
    description: "product page question row status label for a waiting question",
  },
  statusPublished: {
    id: "ylpV81",
    defaultMessage: "Published",
    description: "product page question row status label for a published question",
  },
  statusHidden: {
    id: "rGroQV",
    defaultMessage: "Hidden",
    description: "product page question row status label for a hidden question",
  },
  reviewWaiting: {
    id: "Cdsafb",
    defaultMessage: "Review waiting questions",
    description: "product page button opening the waiting questions list",
  },
});

const statusLabels = {
  [ProductQuestionStatus.WAITING]: messages.statusWaiting,
  [ProductQuestionStatus.PUBLISHED]: messages.statusPublished,
  [ProductQuestionStatus.HIDDEN]: messages.statusHidden,
};

interface ProductQuestionsCardProps {
  productId: string;
}

export const ProductQuestionsCard = ({ productId }: ProductQuestionsCardProps) => {
  const intl = useIntl();
  const navigate = useNavigator();

  const { data } = useProductQuestionsQuery({
    variables: { productId },
    fetchPolicy: "cache-and-network",
  });

  const questions = data?.productQuestions ?? [];
  const waitingCount = questions.filter(
    question => question.status === ProductQuestionStatus.WAITING,
  ).length;

  return (
    <DashboardCard>
      <DashboardCard.Header>
        <DashboardCard.Title>{intl.formatMessage(messages.title)}</DashboardCard.Title>
        <DashboardCard.Toolbar>
          <Text size={2}>{intl.formatMessage(messages.waitingCount, { count: waitingCount })}</Text>
        </DashboardCard.Toolbar>
      </DashboardCard.Header>
      <DashboardCard.Content>
        {questions.length === 0 && (
          <Text size={2} color="default2">
            {intl.formatMessage(messages.empty)}
          </Text>
        )}
        {questions.length > 0 && (
          <Text size={2} color="default2">
            {intl.formatMessage(messages.summary, { count: questions.length })}
          </Text>
        )}
        <Box display="flex" flexDirection="column" gap={3} marginTop={2}>
          {questions.map(question => {
            const isWaiting = question.status === ProductQuestionStatus.WAITING;
            const isHidden = question.status === ProductQuestionStatus.HIDDEN;

            return (
              <Box key={question.id} display="flex" flexDirection="column" gap={1}>
                <Box display="flex" gap={2} alignItems="center">
                  <Text size={2} color="default2">
                    {intl.formatMessage(statusLabels[question.status])}
                  </Text>
                  {question.askerFirstName && (
                    <Text size={2} color="default2">
                      {question.askerFirstName}
                    </Text>
                  )}
                </Box>
                <Text size={3}>{question.text}</Text>
                <Text size={2} color="default2">
                  {isHidden
                    ? intl.formatMessage(messages.hiddenNote)
                    : question.answer || intl.formatMessage(messages.noAnswer)}
                </Text>
                <Box>
                  <Button
                    variant="secondary"
                    onClick={() => navigate(questionDetailUrl(question.id, productId))}
                  >
                    {intl.formatMessage(isWaiting ? messages.answerAction : messages.openAction)}
                  </Button>
                </Box>
              </Box>
            );
          })}
        </Box>
        <Box marginTop={4}>
          <Button
            variant="secondary"
            onClick={() => navigate(questionListUrl({ tab: QuestionListUrlTab.waiting }))}
          >
            {intl.formatMessage(messages.reviewWaiting)}
          </Button>
        </Box>
      </DashboardCard.Content>
    </DashboardCard>
  );
};
