"use client";

import React from "react";
import { X } from "lucide-react";
import styles from "./LibrarySubFilterTabs.module.css";

export interface SubFilterTabOption<Id extends string = string> {
  id: Id;
  label: string;
  shortLabel?: string;
  count?: number;
  icon?: React.ReactNode;
}

interface LibrarySubFilterTabsProps<Id extends string> {
  tabs: readonly SubFilterTabOption<Id>[];
  activeTab: Id;
  onTabChange: (id: Id) => void;
  className?: string;
  ariaLabel?: string;
  controls?: string;
  defaultTab?: Id;
  allowDeselect?: boolean;
  eyebrow?: string;
}

export default function LibrarySubFilterTabs<Id extends string>({
  tabs,
  activeTab,
  onTabChange,
  className = "",
  ariaLabel = "Filter category tabs",
  controls,
  defaultTab,
  allowDeselect = true,
  eyebrow,
}: LibrarySubFilterTabsProps<Id>) {
  const resolvedDefaultTab =
    defaultTab !== undefined
      ? defaultTab
      : tabs.find((t) => t.id === "all")?.id || tabs[0]?.id;

  const handleTabClick = (tabId: Id) => {
    if (activeTab === tabId) {
      if (allowDeselect && resolvedDefaultTab !== undefined && tabId !== resolvedDefaultTab) {
        onTabChange(resolvedDefaultTab);
      }
    } else {
      onTabChange(tabId);
    }
  };

  return (
    <div className={`${styles.subFilterOuter} ${className}`}>
      {eyebrow && <span className={styles.eyebrowLabel}>{eyebrow}</span>}
      <div
        className={styles.subFilterContainer}
        role="group"
        aria-label={ariaLabel}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const isDefault = tab.id === resolvedDefaultTab;
          const showClear = isActive && !isDefault && allowDeselect;

          return (
            <button
              key={tab.id}
              type="button"
              className={`${styles.chip} ${isActive ? styles.chipActive : ""}`}
              aria-pressed={isActive}
              aria-controls={controls}
              title={
                showClear
                  ? `Remove ${tab.label} filter`
                  : tab.label
              }
              onClick={() => handleTabClick(tab.id)}
            >
              {tab.icon && <span className={styles.tabIcon}>{tab.icon}</span>}
              <span className={styles.tabLabel}>
                {tab.shortLabel ? (
                  <>
                    <span className={styles.tabLabelFull}>{tab.label}</span>
                    <span className={styles.tabLabelShort}>{tab.shortLabel}</span>
                  </>
                ) : (
                  tab.label
                )}
              </span>
              {typeof tab.count === "number" && (
                <span className={styles.tabCount}>{tab.count}</span>
              )}
              {showClear && (
                <span className={styles.selectionClear} aria-hidden>
                  <X size={13} strokeWidth={2.2} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
