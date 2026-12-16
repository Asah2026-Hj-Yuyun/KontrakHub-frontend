import { Button } from 'primereact/button';

export default function PageHeader({ title, subtitle, onReload }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="text-base text-slate-500">{subtitle}</p>
      </div>
      {onReload && (
        <Button
          label="Muat Ulang"
          icon="pi pi-refresh"
          severity="contrast"
          onClick={onReload}
        />
      )}
    </div>
  );
}