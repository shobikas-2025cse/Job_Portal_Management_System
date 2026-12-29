const options = {
  employmentType: { full_time: 'Full-time', part_time: 'Part-time', internship: 'Internship', contract: 'Contract' },
  workplaceType: { onsite: 'On-site', remote: 'Remote', hybrid: 'Hybrid' },
  status: { draft: 'Draft', published: 'Published', closed: 'Closed' },
};

export function JobSelect({ name, label, value, optional = false }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <select name={name} required={!optional} defaultValue={value}
        className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus:ring-2 focus:ring-brand-200">
        {optional && <option value="">Any</option>}
        {Object.entries(options[name]).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </label>
  );
}

export function JobMeta({ job }) {
  return (
    <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-700">
      {[options.employmentType[job.employmentType], options.workplaceType[job.workplaceType]].map(text => (
        <span key={text} className="rounded-lg bg-slate-100 px-3 py-1.5">{text}</span>
      ))}
    </div>
  );
}
