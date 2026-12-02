export type AssistantCard =
  | {
      type: "resource";
      title: string;
      subtitle: string;
      badge: string;
      href: string;
      external: boolean;
      externalHost?: string;
      requiresAuth?: boolean;
    }
  | {
      type: "status";
      isOpen: boolean;
      headline: string;
      detail: string;
      schedule: string[];
      href: string;
      actionLabel: string;
    }
  | {
      type: "snippet";
      kind: "apa7" | "boolean_query" | "research_strategy";
      label: string;
      code: string;
      tryUrl?: string;
      tryLabel?: string;
    };

export type AssistantLiveStatus = {
  isOpen: boolean;
  headline: string;
  detail: string;
  currentTimeManagua: string;
  schedule: string[];
};

export type AssistantChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  cards?: AssistantCard[];
  followUps?: string[];
  errorCode?: string;
  groundedSources?: number;
};

export type AssistantStatusResponse = {
  available: boolean;
  configured: boolean;
  liveStatus: AssistantLiveStatus | null;
};
