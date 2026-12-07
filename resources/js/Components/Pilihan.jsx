import { Description, Field, Label, Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import { Children, useRef, useState } from 'react';

export default function Pilihan({
    label,
    labelTersembunyi = false,
    value,
    onChange,
    required = false,
    className = '',
    children,
}) {
    const tombol = useRef(null);
    const [validasi, setValidasi] = useState(false);
    const opsi = Children.toArray(children);
    const terpilih = opsi.find((item) => item.props.value === value);
    const perluPilihan = required && (!terpilih || value === '');

    return (
        <Field className={'relative grid min-w-0 gap-1.5 ' + className}>
            <Label className={labelTersembunyi ? 'sr-only' : 'text-xs font-bold text-emerald-950/80'}>
                {label}
            </Label>
            <Listbox value={value} onChange={onChange}>
                <ListboxButton
                    ref={tombol}
                    type="button"
                    aria-invalid={validasi && perluPilihan || undefined}
                    className="group flex min-h-11 w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-emerald-950/20 bg-white px-3.5 py-2.5 text-left text-sm font-semibold text-emerald-950 transition-colors hover:border-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 data-[open]:border-emerald-700 data-[open]:bg-emerald-700/5"
                >
                    <span className="min-w-0 truncate">{terpilih?.props.children ?? 'Pilih opsi'}</span>
                    <span aria-hidden="true" className="mr-0.5 size-2 shrink-0 -translate-y-0.5 rotate-45 border-b-2 border-r-2 border-emerald-700 transition-transform group-data-[open]:translate-y-0.5 group-data-[open]:rotate-[225deg]" />
                </ListboxButton>
                <ListboxOptions
                    anchor={{ to: 'bottom start', gap: 6, padding: 8 }}
                    aria-required={required || undefined}
                    className="z-[90] max-h-64 w-[var(--button-width)] max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-2xl border border-emerald-700/25 bg-white p-1.5 text-emerald-950 shadow-lg shadow-emerald-950/15 outline-none"
                >
                    {opsi.map((item) => (
                        <ListboxOption
                            key={item.key}
                            value={item.props.value}
                            className="group grid min-h-11 cursor-pointer select-none grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium data-[focus]:bg-emerald-700/10 data-[selected]:bg-emerald-700/10 data-[selected]:font-bold"
                        >
                            <span className="break-words">{item.props.children}</span>
                            <span aria-hidden="true" className="invisible grid size-6 place-items-center rounded-full bg-emerald-700 text-xs font-bold text-white group-data-[selected]:visible">✓</span>
                        </ListboxOption>
                    ))}
                </ListboxOptions>
            </Listbox>
            {perluPilihan && (
                <input
                    aria-hidden="true"
                    className="sr-only"
                    tabIndex={-1}
                    required
                    onInvalid={(event) => {
                        event.preventDefault();
                        setValidasi(true);
                        tombol.current?.focus();
                    }}
                />
            )}
            {validasi && perluPilihan && <Description role="alert" className="text-xs font-semibold text-emerald-950">Pilih salah satu opsi.</Description>}
        </Field>
    );
}
