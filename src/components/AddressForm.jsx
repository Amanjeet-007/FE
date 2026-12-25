/* eslint-disable react/prop-types */
const FIELDS = [
  { name: "fullName", label: "Full name", autoComplete: "name" },
  { name: "phone", label: "Mobile number", autoComplete: "tel-national", type: "tel", inputMode: "numeric", pattern: "[6-9][0-9]{9}", title: "10-digit Indian mobile number", maxLength: 10 },
  { name: "line1", label: "House no., street, area", autoComplete: "street-address", wide: true },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "state", label: "State", autoComplete: "address-level1" },
  { name: "pincode", label: "PIN code", autoComplete: "postal-code", inputMode: "numeric", pattern: "[1-9][0-9]{5}", title: "6-digit PIN code", maxLength: 6 },
];

export default function AddressForm({ id, value, onChange, onSubmit, bare = false, children }) {
  return (
    <form id={id} onSubmit={onSubmit} className={bare ? "" : "p-5 rounded-3xl bg-white dark:bg-[#181B20] border border-slate-200/80 dark:border-white/10 shadow-sm"}>
      <h2 className="text-base font-bold mb-3">Delivery address</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {FIELDS.map(({ name, label, wide, ...input }) => (
          <label key={name} className={`text-[11px] font-bold text-slate-500 dark:text-slate-400 ${wide ? "sm:col-span-2" : ""}`}>
            {label}
            <input
              {...input}
              name={name}
              required
              value={value[name]}
              onChange={(e) => onChange({ ...value, [name]: e.target.value })}
              className="mt-1 w-full px-3 py-2 text-base sm:text-xs font-medium rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:border-[#D9532F] focus:outline-none user-invalid:border-rose-500"
            />
          </label>
        ))}
      </div>
      {children}
    </form>
  );
}
