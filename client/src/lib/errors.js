export const errorText = (error, fallback = 'That did not work. Please try again.') => {
  if (!error?.response) return 'The server did not answer. It may be waking up, so please try again in a minute.'
  return error.response.data?.error || error.response.data?.errors?.[0]?.msg || fallback
}
