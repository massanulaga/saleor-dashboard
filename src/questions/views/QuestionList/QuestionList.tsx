import { Tab } from "@dashboard/components/Tab/Tab";
import { TabContainer } from "@dashboard/components/Tab/TabContainer";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@dashboard/components/Table/Table";
import { TablePagination } from "@dashboard/components/TablePagination/TablePagination";
import {
  ProductQuestionStatus,
  useStaffProductQuestionCountsQuery,
  useStaffProductQuestionsQuery,
} from "@dashboard/graphql";
import useNavigator from "@dashboard/hooks/useNavigator";
import { commonMessages } from "@dashboard/intl";
import { Box, Text } from "@saleor/macaw-ui-next";
import { defineMessages, useIntl } from "react-intl";

import {
  questionDetailUrl,
  questionListUrl,
  type QuestionListUrlQueryParams,
  QuestionListUrlTab,
} from "../../urls";
import {
  getActiveQuestionTab,
  getQuestionListVariables,
  getQuestionProductName,
} from "./variables";

const messages = defineMessages({
  title: {
    id: "KKfyg1",
    defaultMessage: "Questions",
    description: "questions list page heading",
  },
  subtitle: {
    id: "zk8OC9",
    defaultMessage: "Questions shoppers asked on product pages, newest first.",
    description: "questions list page note on ordering",
  },
  tabWaiting: {
    id: "rNxluQ",
    defaultMessage: "Waiting",
    description: "questions tab with unanswered or unpublished questions",
  },
  tabPublished: {
    id: "dM79ct",
    defaultMessage: "Published",
    description: "questions tab with published questions",
  },
  tabHidden: {
    id: "keSOxl",
    defaultMessage: "Hidden",
    description: "questions tab with hidden questions",
  },
  tabAll: {
    id: "3gekmD",
    defaultMessage: "All",
    description: "questions tab with every question",
  },
  columnQuestion: {
    id: "QLjSHM",
    defaultMessage: "Question",
    description: "questions list question text column header",
  },
  columnProduct: {
    id: "krBjao",
    defaultMessage: "Product",
    description: "questions list product column header",
  },
  columnAsked: {
    id: "lx3MbM",
    defaultMessage: "Asked",
    description: "questions list ask time column header",
  },
  columnStatus: {
    id: "D+Motf",
    defaultMessage: "Status",
    description: "questions list status column header",
  },
  emptyAll: {
    id: "/Pe/yJ",
    defaultMessage: "No questions.",
    description: "questions list empty state for all tab",
  },
  emptyWaiting: {
    id: "y7C64D",
    defaultMessage: "No waiting questions.",
    description: "questions list empty state for waiting tab",
  },
  emptyPublished: {
    id: "y5K9Xh",
    defaultMessage: "No published questions.",
    description: "questions list empty state for published tab",
  },
  emptyHidden: {
    id: "wPG6Wr",
    defaultMessage: "No hidden questions.",
    description: "questions list empty state for hidden tab",
  },
});

const tabLabels = {
  [QuestionListUrlTab.waiting]: messages.tabWaiting,
  [QuestionListUrlTab.published]: messages.tabPublished,
  [QuestionListUrlTab.hidden]: messages.tabHidden,
  [QuestionListUrlTab.all]: messages.tabAll,
};

const emptyLabels = {
  [QuestionListUrlTab.waiting]: messages.emptyWaiting,
  [QuestionListUrlTab.published]: messages.emptyPublished,
  [QuestionListUrlTab.hidden]: messages.emptyHidden,
  [QuestionListUrlTab.all]: messages.emptyAll,
};

const statusLabels = {
  [ProductQuestionStatus.WAITING]: messages.tabWaiting,
  [ProductQuestionStatus.PUBLISHED]: messages.tabPublished,
  [ProductQuestionStatus.HIDDEN]: messages.tabHidden,
};

const QuestionTab = Tab<QuestionListUrlTab>(QuestionListUrlTab.waiting);

interface QuestionListProps {
  params: QuestionListUrlQueryParams;
}

export const QuestionList = ({ params }: QuestionListProps) => {
  const intl = useIntl();
  const navigate = useNavigator();
  const activeTab = getActiveQuestionTab(params.tab);

  const { data, loading } = useStaffProductQuestionsQuery({
    variables: getQuestionListVariables(params),
    fetchPolicy: "cache-and-network",
  });
  const { data: countData } = useStaffProductQuestionCountsQuery({
    fetchPolicy: "cache-and-network",
  });

  const counts: Record<QuestionListUrlTab, number | undefined> = {
    [QuestionListUrlTab.waiting]: countData?.waiting?.totalCount,
    [QuestionListUrlTab.published]: countData?.published?.totalCount,
    [QuestionListUrlTab.hidden]: countData?.hidden?.totalCount,
    [QuestionListUrlTab.all]: countData?.all?.totalCount,
  };

  const connection = data?.staffProductQuestions;
  const edges = connection?.edges ?? [];
  const pageInfo = connection?.pageInfo;

  const pageHref = (cursorParams: Partial<QuestionListUrlQueryParams>) =>
    questionListUrl({ tab: activeTab, ...cursorParams });

  return (
    <>
      <Text as="h1" size={8} fontWeight="bold" marginBottom={1}>
        {intl.formatMessage(messages.title)}
      </Text>
      <Text as="p" size={3} color="default2" marginBottom={4}>
        {intl.formatMessage(messages.subtitle)}
      </Text>
      <TabContainer>
        {Object.values(QuestionListUrlTab).map(tab => (
          <QuestionTab
            key={tab}
            testId={`question-tab-${tab}`}
            isActive={activeTab === tab}
            changeTab={() => navigate(questionListUrl({ tab }))}
          >
            {intl.formatMessage(tabLabels[tab])}
            {counts[tab] !== undefined && ` (${counts[tab]})`}
          </QuestionTab>
        ))}
      </TabContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>{intl.formatMessage(messages.columnQuestion)}</TableCell>
            <TableCell>{intl.formatMessage(messages.columnProduct)}</TableCell>
            <TableCell>{intl.formatMessage(messages.columnAsked)}</TableCell>
            <TableCell>{intl.formatMessage(messages.columnStatus)}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {edges.map(({ node }) => (
            <TableRow
              key={node.id}
              onClick={
                node.product
                  ? () => navigate(questionDetailUrl(node.id, node.product.id))
                  : undefined
              }
            >
              <TableCell>{node.text}</TableCell>
              <TableCell>{getQuestionProductName(node.product)}</TableCell>
              <TableCell>
                {intl.formatDate(node.createdAt, { dateStyle: "medium", timeStyle: "short" })}
              </TableCell>
              <TableCell>{intl.formatMessage(statusLabels[node.status])}</TableCell>
            </TableRow>
          ))}
          {!loading && edges.length === 0 && (
            <TableRow>
              <TableCell colSpan={4}>{intl.formatMessage(emptyLabels[activeTab])}</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <Box display="flex" justifyContent="flex-end" marginTop={4}>
        <TablePagination
          disabled={loading}
          hasPreviousPage={pageInfo?.hasPreviousPage ?? false}
          hasNextPage={pageInfo?.hasNextPage ?? false}
          prevHref={pageInfo?.startCursor ? pageHref({ before: pageInfo.startCursor }) : undefined}
          nextHref={pageInfo?.endCursor ? pageHref({ after: pageInfo.endCursor }) : undefined}
          labels={{ noOfRows: intl.formatMessage(commonMessages.noOfRows) }}
        />
      </Box>
    </>
  );
};
