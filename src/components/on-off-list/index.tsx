import { CrossIcon, TickIcon } from "@/components/icons";
import styles from "./on-off-list.module.css";

export interface OnOffListItem {
  id: string;
  on: boolean;
  label: string;
}

/**
 * What something shares or doesn't (an assistant's scopes, a profile's
 * sections), a line each: a tick or a cross ahead of the wording, so on and
 * off read apart at a glance.
 */
export default function OnOffList({
  items,
  label,
}: {
  items: OnOffListItem[];
  /** Names the list for a screen reader */
  label: string;
}) {
  return (
    <ul className={styles.list} aria-label={label}>
      {items.map(({ id, on, label }) => {
        const Icon = on ? TickIcon : CrossIcon;
        return (
          <li key={id} className={on ? styles.on : styles.off}>
            <Icon size={14} aria-hidden="true" className={styles.icon} />
            <span>
              {label}
              <span className={styles.visuallyHidden}>
                {on ? " (on)" : " (off)"}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
