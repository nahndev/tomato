import { NavIcon, type SystemNavGroup } from "@/modules/system";

export const EXAM_NAV_ITEMS: readonly SystemNavGroup[] = [
  {
    label: "Tests",
    children: [{ label: "My tests", href: "/exam", icon: NavIcon.CLIPBOARD_PEN }],
  },
  {
    label: "Management",
    children: [
      { label: "Test kits", href: "/exam/test-kits", icon: NavIcon.LIBRARY },
      { label: "Exams", href: "/exam/exams", icon: NavIcon.GRADUATION_CAP },
    ],
  },
];
