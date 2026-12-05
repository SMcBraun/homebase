/*
  Card (shared component, issue #5)

  PLAIN ENGLISH: A white box with a light border that holds a section of a
  page, with an optional heading at the top.

  LOGIC: Whatever is placed between <Card> and </Card> (children) shows
  inside the box. The heading uses the "section heading" size from the type
  scale in globals.css.

  WHY WE NEED IT: Every section looks the same on every page, and the rubric
  counts it as a reusable component.

  LEARNING GAP: "children" is a special prop. It means "whatever you put
  inside the tags," so one Card can hold a list, a form, or a message.
*/

import type { ReactNode } from "react";

interface CardProps {
  title?: string;
  children: ReactNode;
}

export default function Card({ title, children }: CardProps) {
  return (
    <section className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm">
      {title && (
        <h2 className="mb-4 text-xl font-semibold text-gray-800">{title}</h2>
      )}
      {children}
    </section>
  );
}
