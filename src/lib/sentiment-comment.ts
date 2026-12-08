import { SENTIMENT_CONFIG } from '@/lib/sentiment-config';

/**
 * Preprocess and validate comment text
 */
export function preprocessComment(comment: string): { valid: boolean; error?: string; preprocessed?: string } {
  const preprocessed = comment?.trim() ?? '';
  if (preprocessed.length < SENTIMENT_CONFIG.preprocessing.minCommentLength) {
    return {
      valid: false,
      error: `Comment must be at least ${SENTIMENT_CONFIG.preprocessing.minCommentLength} characters`
    };
  }

  // Check maximum length
  if (preprocessed.length > SENTIMENT_CONFIG.preprocessing.maxCommentLength) {
    return {
      valid: false,
      error: `Comment exceeds maximum length of ${SENTIMENT_CONFIG.preprocessing.maxCommentLength} characters`
    };
  }

  // Check word count
  const wordCount = preprocessed.split(/\s+/).length;
  if (wordCount < SENTIMENT_CONFIG.preprocessing.minWordCount) {
    return {
      valid: false,
      error: `Comment must contain at least ${SENTIMENT_CONFIG.preprocessing.minWordCount} words`
    };
  }

  return {
    valid: true,
    preprocessed
  };
}
