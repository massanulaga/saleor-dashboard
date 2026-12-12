import { Route } from "@dashboard/components/Router";
import { WindowTitle } from "@dashboard/components/WindowTitle";
import { sectionNames } from "@dashboard/intl";
import { parseQs } from "@dashboard/url-utils";
import { useIntl } from "react-intl";
import { Switch } from "react-router-dom";

import { questionListPath, type QuestionListUrlQueryParams } from "./urls";
import { QuestionList } from "./views/QuestionList/QuestionList";

const QuestionListView = () => {
  const params = parseQs(location.search.substr(1)) as QuestionListUrlQueryParams;

  return <QuestionList params={params} />;
};

export const QuestionSection = () => {
  const intl = useIntl();

  return (
    <>
      <WindowTitle title={intl.formatMessage(sectionNames.questions)} />
      <Switch>
        <Route exact path={questionListPath} component={QuestionListView} />
      </Switch>
    </>
  );
};

export default QuestionSection;
