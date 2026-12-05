// Properties page (issue #15): /properties
// This server page is only the frame (heading and layout).
// The working part (list, add form, delete) is the PropertyManager client component.
// The page background now comes from globals.css (sky to cream with rooftops).

import type { Metadata } from "next";
import PropertyManager from "./PropertyManager";

// Short title only (issue #19): the root layout template adds " | HomeBase".
export const metadata: Metadata = {
  title: "My Properties",
  description: "Add, edit, and remove the properties you take care of.",
};

export default function PropertiesPage() {
  return (
    <main className="flex-1 px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="text-3xl font-bold text-blue-900">
          My Properties
        </h1>
        <p className="mt-1 text-gray-700">
          Add, edit, or remove the homes you take care of.
        </p>

        <div className="mt-6">
          <PropertyManager />
        </div>
      </div>
    </main>
  );
}
