import { Route } from "@dashboard/components/Router";
import { WindowTitle } from "@dashboard/components/WindowTitle";
import { isMainSchema } from "@dashboard/graphql/schemaVersion";
import { sectionNames } from "@dashboard/intl";
import { parseQs } from "@dashboard/url-utils";
import { useIntl } from "react-intl";
import type { RouteComponentProps } from "react-router-dom";
import { Switch } from "react-router-dom";

import { questionDetailRoutePath, questionListPath, type QuestionListUrlQueryParams } from "./urls";
import { QuestionDetail } from "./views/QuestionDetail/QuestionDetail";
import { QuestionList } from "./views/QuestionList/QuestionList";

const QuestionListView = () => {
  const params = parseQs(location.search.substr(1)) as QuestionListUrlQueryParams;

  return <QuestionList params={params} />;
};

const QuestionDetailView = ({ match }: RouteComponentProps<{ id: string }>) => {
  const { product } = parseQs(location.search.substr(1));

  return (
    <QuestionDetail
      questionId={decodeURIComponent(match.params.id)}
      productId={typeof product === "string" ? product : null}
    />
  );
};

export const QuestionSection = () => {
  const intl = useIntl();

  if (!isMainSchema()) {
    return null;
  }

  return (
    <>
      <WindowTitle title={intl.formatMessage(sectionNames.questions)} />
      <Switch>
        <Route exact path={questionDetailRoutePath} component={QuestionDetailView} />
        <Route exact path={questionListPath} component={QuestionListView} />
      </Switch>
    </>
  );
};

export default QuestionSection;
