import { useContext } from 'react'
import { FeedbackContext } from '../context/feedback-context'

/** { confirm(options) -> Promise<boolean>, toast(message) } */
export function useFeedback() {
  const context = useContext(FeedbackContext)
  if (!context) {
    throw new Error('useFeedback must be used within FeedbackProvider')
  }
  return context
}
