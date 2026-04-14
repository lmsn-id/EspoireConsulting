export interface ButtonData {
  text: string;
  subText: string;
  href: string;
  icon: string;
}

export interface HomeDashboardInformationBase {
  title: string[];
  description: string[];
  layout: "HomeDashboard";
  template: "information";
}

export interface HomeDashboardInformationWithBothButtons extends HomeDashboardInformationBase {
  "button-1": ButtonData;
  "button-2": ButtonData;
}

export interface HomeDashboardInformationWithButton1 extends HomeDashboardInformationBase {
  "button-1": ButtonData;
  "button-2"?: never;
}

export interface HomeDashboardInformationWithButton2 extends HomeDashboardInformationBase {
  "button-1"?: never;
  "button-2": ButtonData;
}

export interface HomeDashboardInformationWithoutButtons extends HomeDashboardInformationBase {
  "button-1"?: never;
  "button-2"?: never;
}

export type HomeDashboardInformation =
  | HomeDashboardInformationWithBothButtons
  | HomeDashboardInformationWithButton1
  | HomeDashboardInformationWithButton2
  | HomeDashboardInformationWithoutButtons;

export interface HomeDashboardPsikolog {
  name: string;
  title: string;
  image: string[];
  layout: "HomeDashboard";
  template: "psikolog";
}

export function hasButton1(cms: HomeDashboardInformation): boolean {
  return "button-1" in cms && cms["button-1"] !== undefined;
}

export function hasButton2(cms: HomeDashboardInformation): boolean {
  return "button-2" in cms && cms["button-2"] !== undefined;
}

// Type assertion helpers untuk penggunaan di komponen
export function getButton1(
  cms: HomeDashboardInformation,
): ButtonData | undefined {
  return hasButton1(cms) ? cms["button-1"] : undefined;
}

export function getButton2(
  cms: HomeDashboardInformation,
): ButtonData | undefined {
  return hasButton2(cms) ? cms["button-2"] : undefined;
}

export function isHomeDashboardInformation(
  cms: any,
): cms is HomeDashboardInformation {
  return cms?.template === "information";
}

export function isHomeDashboardPsikolog(
  cms: any,
): cms is HomeDashboardPsikolog {
  return cms?.template === "psikolog";
}

export type CMSData = HomeDashboardInformation | HomeDashboardPsikolog;

export interface TypeDataHomeDashboard {
  id: string;
  cms: CMSData;
}
