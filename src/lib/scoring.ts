import { zxcvbn, zxcvbnOptions } from '@zxcvbn-ts/core';
import { dictionary as commonDictionary, adjacencyGraphs } from '@zxcvbn-ts/language-common';
import { dictionary as enDictionary, translations } from '@zxcvbn-ts/language-en';

const options = {
  translations,
  graphs: adjacencyGraphs,
  dictionary: {
    ...commonDictionary,
    ...enDictionary,
  },
};

zxcvbnOptions.setOptions(options);

export interface ScoringResult {
  score: number; // 0-4
  feedback: {
    warning: string;
    suggestions: string[];
  };
  crackTimes: {
    onlineThrottled: string;
    onlineNoThrottling: string;
    offlineSlowHashing: string;
    offlineFastHashing: string;
  };
  metrics: {
    length: number;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
    entropy: number;
  };
}

export function analyzePassword(password: string): ScoringResult {
  const result = zxcvbn(password);
  
  return {
    score: result.score,
    feedback: {
      warning: result.feedback.warning || '',
      suggestions: result.feedback.suggestions || [],
    },
    crackTimes: {
      onlineThrottled: result.crackTimesDisplay.onlineNoThrottling10PerSecond,
      onlineNoThrottling: result.crackTimesDisplay.onlineNoThrottling10PerSecond,
      offlineSlowHashing: result.crackTimesDisplay.offlineSlowHashing1e4PerSecond,
      offlineFastHashing: result.crackTimesDisplay.offlineFastHashing1e10PerSecond,
    },
    metrics: {
      length: password.length,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSymbol: /[^A-Za-z0-9]/.test(password),
      entropy: result.guessesLog10,
    },
  };
}
