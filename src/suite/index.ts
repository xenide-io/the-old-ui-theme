export { TodayPageFrame } from "./components/today-page-frame";
export {
  SuiteCompanion,
  SuiteCompanionAvatar,
  type CompanionCatalogue,
  type CompanionCharacter,
  type CompanionPalette,
} from "./components/companion";
export { SuiteFloatingAssistant } from "./components/floating-assistant";
export { SuiteSidebarTree, SuiteSidebarSection, SuiteSidebarTreeBranch, type SuiteSidebarTreeNode } from "./components/sidebar-tree";
export { SuiteSidebarLinks } from "./components/sidebar-links";
export { SuiteNotificationInbox } from "./components/notification-inbox";
export { SuiteEmptyArt } from "./components/suite-empty-art";
export { SuiteCalendarTimeGrid } from "./components/calendar-time-grid";
export {
  SuiteCalendarToolbar,
  SuiteCalendarRecord,
  SuiteCalendarAgenda,
  calendarRecordColour,
} from "./components/calendar-ui";
export * from "./components/today-ui";
export {
  AppSwitcher,
  AppSwitcherChevron,
  AppSwitcherMark,
  appSwitcherMarkClass,
  appSwitcherMenuItemClass,
  appSwitcherTriggerClass,
  type SuiteAppEntry,
  type SuiteAppSelectOptions,
} from "./components/app-switcher";
export {
  SuiteSessionExpiredModal,
  type SuiteSessionExpiredModalProps,
} from "./components/suite-session-expired-modal";
export {
  SuiteNotificationBell,
  SuiteNotificationBellStatus,
  SuiteNotificationPopover,
} from "./components/suite-notification-bell";
export {
  SuiteNotificationSettings,
  type SuiteEmailNotificationPreference,
  type SuiteWebPushController,
  type SuiteWebPushState,
  type SuiteNotificationSettingsProps,
} from "./components/suite-notification-settings";
export {
  APP_TRANSITION_COLOURS,
  SUITE_COMPANION_PALETTES,
  SUITE_HANDOFF_LINK_DOT,
  SUITE_HANDOFF_LINK_PATH,
  suiteTransitionBackground,
  suiteTransitionPalette,
  suiteTransitionSurface,
  startSuiteAppTransition,
  type SuiteAppTransitionHandle,
  type SuiteTransitionSlug,
} from "./lib/app-transition";
export {
  clearSuiteHandoffCover,
  playSuiteHandoffEnter,
} from "./lib/suite-handoff";
export { useSuiteHandoffEnter } from "./lib/use-suite-handoff";
export {
  SuiteNotificationsProvider,
  useSuiteNotifications,
  SUITE_NOTIFICATIONS_POLL_MS,
  type SuiteNotification,
  type SuiteNotificationsResponse,
  type SuiteNotificationsContextValue,
} from "./lib/suite-notifications";
export { CommandPaletteHost } from "./components/command-palette-host";
export { DeferredChrome } from "./components/deferred-chrome";
export { SuiteMobileDrawer } from "./components/suite-mobile-drawer";
export { SuiteMobileHeader } from "./components/suite-mobile-header";
export {
  SuiteSettingsLayout,
  type SuiteSettingsLayoutProps,
} from "./components/suite-settings-layout";
export { SuiteSettingsHeader } from "./components/suite-settings-header";
export {
  SuiteSettingsShell,
  type SuiteSettingsTabDef,
  type SuiteSettingsSection,
  type SuiteSettingsShellProps,
} from "./components/suite-settings-shell";
export {
  SuiteUserMenu,
  type SuiteUserMenuProps,
} from "./components/suite-user-menu";
export {
  SuitePerson,
  SuitePersonAvatar,
  type SuitePersonAvatarProps,
  type SuitePersonProps,
} from "./components/suite-person-avatar";
export {
  SUITE_TEAM_APPS,
  SuiteTeamList,
  SuiteTeamSheet,
  weekdaySummary,
  type SuiteTeam,
  type SuiteTeamApp,
  type SuiteTeamListProps,
  type SuiteTeamMember,
  type SuiteTeamPatch,
  type SuiteTeamRole,
  type SuiteTeamSheetProps,
} from "./components/suite-team";
export {
  SuiteBottomNav,
  type SuiteBottomNavItem,
} from "./components/suite-bottom-nav";
export {
  SUITE_APPS,
  SUITE_APP_MAP,
  suiteAppBaseUrl,
  setSuiteAppBaseUrls,
  resolveSuiteNotificationHref,
  classifySuiteHref,
  type SuiteAppDefinition,
  type SuiteAppSlug,
  type SuiteHrefTarget,
} from "./lib/apps";
export { TodayCalibrating } from "./components/today-calibrating";
export {
  SuiteThemeProvider,
  useSuiteTheme,
  SUITE_THEME_COOKIE,
  type SuiteResolvedTheme,
  type SuiteTheme,
  type SuiteThemeConfig,
  type SuiteThemeContextValue,
} from "./components/theme-provider";
export {
  suiteThemeBootScript,
  type SuiteThemeBootOptions,
} from "./lib/theme-boot";
export {
  SuiteAiPanel,
  openSuiteAskAi,
  consumePendingAskAiPrompt,
  persistSuiteAskAiOpen,
  readSuiteAskAiOpen,
  pathWithSuiteAskAiOpen,
  consumeSuiteAskAiOpenFromLocation,
  SUITE_OPEN_ASK_AI_EVENT,
  SUITE_ASK_AI_OPEN_KEY,
  SUITE_ASK_AI_OPEN_QUERY,
  SUITE_MUTATED_EVENT,
  TURTLETIME_TIMER_MUTATED_EVENT,
  SUITE_GUIDE_PRESET,
  type SuiteAiAction,
  type SuiteAiActionStatus,
  type SuiteAiPreset,
  type SuiteAiChatMessage,
  type SuiteAskAiOpenDetail,
} from "./components/ai-panel";
export {
  SuiteAiDraftEditor,
  suiteAiDraftFields,
} from "./components/ai-draft-editor";
export {
  SuiteWorkspaceSwitcher,
  type SuiteWorkspaceEntry,
  type SuiteWorkspaceGroup,
} from "./components/workspace-switcher";
export {
  APP_ACCENTS,
  APP_GLYPHS,
  SUITE_GLYPHS,
  SUITE_ICON_NAMES,
  SuiteAppIcon,
  SuiteIcon,
  type SuiteAccentSlug,
  type SuiteAppAccent,
  type SuiteAppIconProps,
  type SuiteGlyph,
  type SuiteGlyphElement,
  type SuiteIconName,
  type SuiteIconProps,
} from "./icons";
export type {
  SuiteCommandItem,
  SuiteCommandPaletteComponent,
  SuiteDropdownItemComponent,
  SuiteDropdownMenuComponent,
  SuiteDropdownMenuProps,
  SuiteSpinnerComponent,
} from "./lib/injected";
export { useIdleMount } from "./lib/use-idle-mount";
export {
  SIDEBAR_COLLAPSE_THRESHOLD,
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_EXPANDED_WIDTH,
  SIDEBAR_RAIL_WIDTH,
  SUITE_SIDEBAR_WIDTH_COOKIE,
  SUITE_SIDEBAR_WIDTH_KEY,
  persistSidebarWidth,
  readSidebarWidth,
  resetSuiteSidebarWidth,
  sidebarColumnWidth,
  useSidebarWidth,
} from "./lib/use-sidebar-width";
export { cn } from "./lib/cn";
export {
  DEFAULT_DATE_LOCALE,
  date,
  dayjs,
  formatClock,
  formatDate,
  formatDateTime,
  formatLoggedTime,
  formatLongDate,
  formatShortDate,
  getDateLocale,
  initSuiteDates,
  resolveBrowserLocale,
  setDateLocale,
  timeAgo,
  toDateLocaleKey,
  toISODate,
  type DateInput,
} from "./lib/dates";
export {
  SuitePage,
  SuitePageHeader,
  SuiteBreadcrumbs,
  SuiteToolbar,
  SuiteTabList,
  SuiteSectionHeader,
  type SuitePageWidth,
  type SuiteBreadcrumbsProps,
} from "./components/suite-layout";
export {
  SuiteErrorPage,
  SuiteNotFoundPage,
  type SuiteErrorPageProps,
} from "./components/suite-error-page";
export {
  SuiteSkeleton,
  SuiteSkeletonCard,
  SuiteSkeletonList,
  SuiteEmptyState,
} from "./components/suite-skeleton";
export {
  SuiteSettingsMobileNav,
  type SuiteSettingsNavItem,
} from "./components/suite-settings-mobile-nav";
export {
  SuiteSidebar,
  type SuiteSidebarNavItem,
} from "./components/suite-sidebar";
export {
  SuiteAppLayout,
  type SuiteAppLayoutProps,
} from "./components/suite-app-layout";
export {
  SuiteIntegrationPicker,
  type SuiteIntegrationPickerItem,
  type SuiteIntegrationPickerProps,
} from "./components/suite-integration-picker";
export {
  SuiteIntegrationConnection,
  type SuiteIntegrationConnectionProps,
} from "./components/suite-integration-connection";
export {
  SuiteIntegrationRules,
  type SuiteIntegrationEvent,
  type SuiteIntegrationRule,
  type SuiteIntegrationRuleInput,
  type SuiteIntegrationRuleProject,
  type SuiteIntegrationRuleActionType,
  type SuiteIntegrationRulesProps,
} from "./components/suite-integration-rules";
export {
  SuiteClientsProjectsDirectory,
  type SuiteClientsProjectsDirectoryProps,
  type SuiteDirectoryClient,
  type SuiteDirectoryFields,
  type SuiteDirectoryProject,
  type SuiteDirectoryProjectFields,
} from "./components/suite-clients-projects-directory";
export { SuiteEntityIcon } from "./components/suite-entity-icon";
export { SuiteIconImage } from "./components/suite-icon-image";
export { DIRECTORY_COLOURS } from "./components/suite-clients-projects-directory";
export {
  SuitePaletteLibrary,
  type SuitePalettePick,
} from "./components/suite-palette-library";
export {
  fetchPaletteLibrary,
  fetchPaletteIcons,
  fetchPaletteEmojis,
  fetchPaletteCollection,
  findPaletteIcons,
  setPaletteUrl,
  PALETTE_EMOJI_GROUPS,
  type PaletteCollection,
  type PaletteCollectionDetail,
  type PaletteHit,
  type PaletteIcon,
  type PaletteEmoji,
  type PaletteLibrary,
} from "./lib/palette-api";
export { usePaletteEmojiSearch } from "./lib/use-palette-emoji-search";
export {
  SUITE_ANALYTICS_EVENT,
  subscribeSuiteAnalytics,
  trackSuiteEvent,
  type SuiteAnalyticsEventDetail,
  type SuiteAnalyticsProperties,
} from "../lib/suite-analytics";
export {
  SuiteNavigationProvider,
  useSuiteNavigation,
  type SuiteNavigation,
  type SuiteLinkProps,
  type SuiteImageProps,
  type SuiteRouter,
} from "./lib/navigation";
export {
  BridgeScreen,
  type BridgeObject,
  type BridgeChoice,
  type BridgeField,
  type BridgeProperty,
  type BridgePair,
  type BridgeDefinition,
  type BridgeConnection,
  type BridgeBindingRow,
  type BridgeProjectOption,
  type BridgeRecord,
  type BridgeConflict,
  type BridgeConflictField,
} from "./components/suite-bridge-screen";
export { ShellyWalking } from "./components/shelly-walking";
export {
  SIMULATED_ROLES,
  SIMULATED_ROLE_LABELS,
  getSimulatedRole,
  setSimulatedRole,
  subscribeSimulatedRole,
  useSimulatedRole,
  resolveSimulatedRole,
  type SimulatedRole,
} from "./lib/role-simulation";
export {
  SuiteRoleSimulator,
  SuiteRoleSimulatorMenuItem,
} from "./components/suite-role-simulator";
export * from "./components/companion-provider";
export * from "./components/companion-settings";
