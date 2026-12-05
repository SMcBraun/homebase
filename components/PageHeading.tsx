/*
  PageHeading (shared component, issue #5)

  PLAIN ENGLISH: The big blue title at the top of a page, with an optional
  short sentence under it.

  LOGIC: The page passes in the words (props). The look (size, color) lives
  here once, so every page title matches the type scale in globals.css.

  WHY WE NEED IT: The rubric wants at least five reusable components used
  across pages, and a consistent design.

  LEARNING GAP: Each page should have exactly one <h1> for accessibility and
  SEO. Using this component on every page keeps that rule automatic.
*/

interface PageHeadingProps {
  title: string;
  description?: string;
}

export default function PageHeading({ title, description }: PageHeadingProps) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold text-blue-800">{title}</h1>
      {description && (
        <p className="mt-2 text-base text-gray-600">{description}</p>
      )}
    </div>
  );
}
