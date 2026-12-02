
import {
  flattenExecutionPlan,
} from "../analysis/analysis.parser.js";

import type {
  ExecutionPlanNode,
} from "../analysis/analysis.types.js";

import {
  getTableIndexes,
  getTableColumns,
  hasSupportingIndex,
} from "./indexes.metadata.js";

import {
  extractFilterCandidates,
} from "./indexes.filter.js";

import type {
  IndexMetadata,
  IndexRecommendation,
} from "./indexes.types.js";

const MIN_EXAMINED_ROWS = 10000;

const MIN_FILTER_RATIO = 0.90;

const HIGH_PRIORITY_RATIO = 0.99;

const quoteIdentifier = (
  value: string
): string => {

  return `"${value.replace(/"/g, '""')}"`;
};

interface TableMetadata {
  indexes: IndexMetadata[];
  columns: string[];
}

export const generateIndexRecommendations =
  async (
    root: ExecutionPlanNode
  ): Promise<IndexRecommendation[]> => {

    const nodes = flattenExecutionPlan(root);

    const recommendations =
      new Map<string, IndexRecommendation>();

    const metadataCache =
      new Map<string, TableMetadata>();

    for (const node of nodes) {

      if (node.nodeType !== "Seq Scan") {
        continue;
      }

      if (!node.relationName) {
        continue;
      }

      if (!node.filter) {
        continue;
      }

      if (node.actualLoops <= 0) {
        continue;
      }

      const tableName = node.relationName;

      const examinedRows =
        node.actualRows +
        node.rowsRemovedByFilter;

      if (examinedRows < MIN_EXAMINED_ROWS) {
        continue;
      }

      const filterRatio =
        node.rowsRemovedByFilter /
        examinedRows;

      if (filterRatio < MIN_FILTER_RATIO) {
        continue;
      }

      let metadata =
        metadataCache.get(tableName);

      if (!metadata) {

        const [indexes, columns] =
          await Promise.all([
            getTableIndexes(tableName),
            getTableColumns(tableName),
          ]);

        metadata = {
          indexes,
          columns,
        };

        metadataCache.set(
          tableName,
          metadata
        );
      }

      const candidates =
        extractFilterCandidates(
          node.filter,
          metadata.columns
        );

      for (const candidate of candidates) {

        const column = candidate.column;

        const indexExists =
          hasSupportingIndex(
            metadata.indexes,
            column
          );

        if (indexExists) {
          continue;
        }

        const key = `${tableName}:${column}`;

        const indexName =
          `idx_${tableName}_${column}`;

        const suggestedSql =
          `CREATE INDEX ${quoteIdentifier(indexName)} ` +
          `ON ${quoteIdentifier("public")}.${quoteIdentifier(tableName)} ` +
          `USING btree (${quoteIdentifier(column)});`;

        const recommendation:
          IndexRecommendation = {

          id: key,

          nodeId: node.id,

          tableName,

          columns: [column],

          indexName,

          indexMethod: "btree",

          priority:
            filterRatio >= HIGH_PRIORITY_RATIO
              ? "high"
              : "medium",

          reason:
            `Sequential scan on ${tableName} ` +
            `discarded ${(filterRatio * 100).toFixed(2)}% ` +
            `of examined rows per loop. ` +
            `No suitable leading-column B-tree ` +
            `index was detected for ${column}.`,

          suggestedSql,

          examinedRowsPerLoop: examinedRows,

          returnedRowsPerLoop:
            node.actualRows,

          filteredPercentage:
            Number(
              (filterRatio * 100).toFixed(2)
            ),

          benefits: [
            "May reduce unnecessary row scanning",
            "May improve selective filtering",
            "Supports equality and range conditions",
          ],

          tradeOffs: [
            "Requires additional disk storage",
            "Adds maintenance overhead to writes",
            "Performance improvement is not guaranteed",
          ],

          requiresBenchmark: true,
        };

        const existing =
          recommendations.get(key);

        if (
          !existing ||
          recommendation.filteredPercentage >
            existing.filteredPercentage
        ) {

          recommendations.set(
            key,
            recommendation
          );
        }
      }
    }

    return Array.from(
      recommendations.values()
    ).sort(
      (a, b) =>
        b.filteredPercentage -
        a.filteredPercentage
    );
  };
