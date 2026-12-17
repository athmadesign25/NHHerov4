"use client";

import { useImperativeHandle, useRef, type ReactNode, type Ref } from "react";
import ProfileSectionPicker, { type ProfileSectionNavigation } from "./ProfileSectionPicker";
import styles from "./ProfilePage.module.css";

interface Props {
  sections: string[][];
  label: string;
  navigationLabel?: string;
  showIndex?: boolean;
  indexAccessory?: ReactNode;
  ref?: Ref<ProfileSectionNavigation>;
  children: ReactNode;
}

export default function ProfileContent({ sections, label, navigationLabel, showIndex = true, indexAccessory, ref, children }: Props) {
  const desktopRef = useRef<ProfileSectionNavigation>(null);
  const mobileRef = useRef<ProfileSectionNavigation>(null);
  useImperativeHandle(ref, () => ({
    navigate(section, keyboard) {
      const picker = showIndex && window.matchMedia("(max-width: 960px)").matches ? mobileRef : desktopRef;
      picker.current?.navigate(section, keyboard);
    },
  }), [showIndex]);
  return <div className={`${styles.canvas} ${showIndex && sections.length ? styles.indexLayout : ""}`}>
    {!!sections.length && (showIndex ? <>
      <ProfileSectionPicker className={styles.design3DesktopNavigator} indexView indexAccessory={indexAccessory} ref={desktopRef} sections={sections} />
      <ProfileSectionPicker className={styles.design3MobileNavigator} ref={mobileRef} sections={sections} label={navigationLabel} />
    </> : <ProfileSectionPicker ref={desktopRef} sections={sections} label={navigationLabel} />)}
    <article className={styles.body} aria-label={label}>{children}</article>
  </div>;
}
