import { parse } from 'yaml';

export function parseModel(value) {
  return parse(value);
}