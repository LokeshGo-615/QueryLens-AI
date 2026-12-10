
import PageHeader from
  "../../components/workspace/PageHeader";

import SchemaExplorer from
  "../../components/playground/SchemaExplorer";

import { useDatasetSchema } from
  "../../hooks/useDatasetSchema";

import "../../styles/playground.css";

export default function SchemaPage() {
  const schema = useDatasetSchema();

  return (
    <div className="ql-v2-page">
      <PageHeader
        title="Schema Explorer"
        description="Explore database tables, columns, relationships and indexes."
      />

      <SchemaExplorer
        tables={schema.data?.tables ?? []}
        loading={schema.isPending}
        error={
          schema.isError
            ? "Unable to load database schema."
            : undefined
        }
      />
    </div>
  );
}
