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
import { useStaffProductQuestionsQuery } from "@dashboard/graphql";
import useNavigator from "@dashboard/hooks/useNavigator";
import { commonMessages } from "@dashboard/intl";
import { Box, Text } from "@saleor/macaw-ui-next";
import { defineMessages, useIntl } from "react-intl";

import { questionListUrl, type QuestionListUrlQueryParams, QuestionListUrlTab } from "../../urls";
import { getActiveQuestionTab, getQuestionListVariables } from "./variables";

const messages = defineMessages({
  title: {
    id: "KKfyg1",
    defaultMessage: "Questions",
    description: "questions list page heading",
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
  empty: {
    id: "WXQ1E8",
    defaultMessage: "No questions in this tab",
    description: "questions list empty state",
  },
});

const tabLabels = {
  [QuestionListUrlTab.waiting]: messages.tabWaiting,
  [QuestionListUrlTab.published]: messages.tabPublished,
  [QuestionListUrlTab.hidden]: messages.tabHidden,
  [QuestionListUrlTab.all]: messages.tabAll,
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

  const connection = data?.staffProductQuestions;
  const edges = connection?.edges ?? [];
  const pageInfo = connection?.pageInfo;

  const pageHref = (cursorParams: Partial<QuestionListUrlQueryParams>) =>
    questionListUrl({ tab: activeTab, ...cursorParams });

  return (
    <>
      <Text as="h1" size={8} fontWeight="bold" marginBottom={4}>
        {intl.formatMessage(messages.title)}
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
          </QuestionTab>
        ))}
      </TabContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>{intl.formatMessage(messages.columnProduct)}</TableCell>
            <TableCell>{intl.formatMessage(messages.columnAsked)}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {edges.map(({ node }) => (
            <TableRow key={node.id}>
              <TableCell>{node.product.name}</TableCell>
              <TableCell>
                {intl.formatDate(node.createdAt, { dateStyle: "medium", timeStyle: "short" })}
              </TableCell>
            </TableRow>
          ))}
          {!loading && edges.length === 0 && (
            <TableRow>
              <TableCell colSpan={2}>{intl.formatMessage(messages.empty)}</TableCell>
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
