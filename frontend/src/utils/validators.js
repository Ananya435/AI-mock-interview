export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const passwordMinLength = 6
export const required = (value) => (value ? undefined : 'This field is required')

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const validateEmail = (value) =>
  value && emailPattern.test(value) ? undefined : 'Enter a valid email address'

export const minLength = (length) => (value) =>
  value?.length >= length ? undefined : `Must be at least ${length} characters`
