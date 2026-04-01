export {};

declare global {
  interface BetSdkWidgetInstance {
    destroy?: () => void;
  }

  interface Window {
    BetSdk?: {
      initTopEventsWidget?: (config: any) => BetSdkWidgetInstance;
      initLiveEventsWidget?: (config: any) => BetSdkWidgetInstance;
      initBetsHistory?: (config: any) => BetSdkWidgetInstance;
    };
  }
}
