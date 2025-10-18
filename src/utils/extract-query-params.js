export function extractQuerysParams(query) {
  if (!query || query.length <= 1) {
    return {};
  }

  return query
    .substr(1)
    .split("&")
    .reduce((queryParams, item) => {
      const [key, value] = item.split("=");

      queryParams[key] = value;
      return queryParams;
    }, {});
}
