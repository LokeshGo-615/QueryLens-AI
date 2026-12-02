
import type {
  FilterCandidate,
  FilterOperator,
} from "./indexes.types.js";

export const extractFilterCandidates = (
  filter: string | null,
  validColumns: string[]
): FilterCandidate[] => {

  if (!filter) {
    return [];
  }

  const expression = filter.trim();

  const pattern =
    /^\(*\s*([a-z_][a-z0-9_]*)\s*(>=|<=|=|>|<)\s*(-?\d+(?:\.\d+)?)\s*\)*$/i;

  const match = expression.match(pattern);

  if (!match) {
    return [];
  }

  const column = match[1];

  const operator =
    match[2] as FilterOperator;

  if (!validColumns.includes(column)) {
    return [];
  }

  return [
    {
      column,
      operator,
    },
  ];
};
