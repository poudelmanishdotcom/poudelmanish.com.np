/** "Free for everyone" / "Premium students only" choice used by videos and mock tests. */
export default function AccessRadio({ free = true }: { free?: boolean }) {
  return (
    <fieldset>
      <legend className="label">Who can use it?</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
          <input type="radio" name="access" value="free" defaultChecked={free} className="mt-1 accent-brand-600" />
          <span><span className="block text-sm font-semibold text-slate-900">Free</span><span className="text-xs text-slate-500">Anyone can use it (tests still need a free account).</span></span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 has-[:checked]:border-accent-500 has-[:checked]:bg-accent-50">
          <input type="radio" name="access" value="premium" defaultChecked={!free} className="mt-1 accent-accent-500" />
          <span><span className="block text-sm font-semibold text-slate-900">Premium only</span><span className="text-xs text-slate-500">Only students with active premium (paid plan).</span></span>
        </label>
      </div>
    </fieldset>
  );
}
