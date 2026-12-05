/*
  MoneyInput – a number box for US dollar amounts, with "$" and "USD" shown
  inside the box.

  PLAIN ENGLISH: Makes it clear the cost is in US dollars, not another
  currency that also uses "$".
  LOGIC: The "$" and "USD" are labels drawn on top of the box. Padding on the
  left and right keeps the typed number from running under them.
  WHY WE NEED IT: Shared by the Add, Edit, and Mark as done forms (a reusable
  component), and it removes guesswork for users.
  LEARNING GAP: Screen readers skip the "$" (aria-hidden) but read "US dollars"
  through aria-describedby, so blind users still hear the currency.
*/

type MoneyInputProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
};

export default function MoneyInput({ id, value, onChange }: MoneyInputProps) {
  return (
    <div className="relative mt-1">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 font-semibold text-gray-700"
      >
        $
      </span>
      <input
        id={id}
        type="number"
        min="0"
        step="0.01"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={`${id}-currency`}
        className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-8 pr-14 text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800"
      />
      <span
        id={`${id}-currency`}
        className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-sm font-semibold text-gray-700"
      >
        USD<span className="sr-only"> (US dollars)</span>
      </span>
    </div>
  );
}
