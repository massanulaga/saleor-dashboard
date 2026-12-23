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
    id: "OGCfTl",
    defaultMessage: "{count} waiting",
    description: "product page card count of questions waiting for staff",
  },
  noAnswer: {
    id: "80ZPt5",
    defaultMessage: "No answer yet.",
    description: "product page question row when no answer was written",
  },
  empty: {
    id: "gL8Lgp",
    defaultMessage: "No questions yet.",
    description: "product page card empty state for shopper questions",
  },
  reviewWaiting: {
    id: "Cdsafb",
    defaultMessage: "Review waiting questions",
    description: "product page button opening the waiting questions list",
  },
});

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
        <Box display="flex" flexDirection="column" gap={2}>
          {questions.map(question => (
            <Box key={question.id} display="flex" flexDirection="column">
              <Button
                variant="tertiary"
                onClick={() => navigate(questionDetailUrl(question.id, productId))}
              >
                {question.text}
              </Button>
              <Text size={2} color="default2">
                {question.answer || intl.formatMessage(messages.noAnswer)}
              </Text>
            </Box>
          ))}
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
