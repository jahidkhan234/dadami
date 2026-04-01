interface SportsbookInstance {
  update(options: Record<string, unknown>): void;
  destroy(): void;
  setRoute(route: string): void;
  setIsOpenSearch(isOpen: boolean): void;
  setIsOpenMyBets(isOpen: boolean): void;
  setIsOpenBetslip(isOpen: boolean): void;
}

interface SportsbookGlobal {
  init(options: Record<string, unknown>): Promise<SportsbookInstance>;
}

declare global {
  interface Window {
    Sportsbook?: SportsbookGlobal;
  }
}

export {};
