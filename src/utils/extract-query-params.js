export function extractQuerysParams(query) {
  return query.subtr(1).split('&').reduce((queryParams, items) => {
    const [key, value] = param.split('=')

    queryParams[key] = value
  }, {})
}